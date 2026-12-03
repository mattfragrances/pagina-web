// Cálculos del pedido compartidos por la tienda (app.js) y tu panel (inventario.html):
// precios reales, kits, premios del calendario y el folio que va en el mensaje de WhatsApp.
// Así la tienda y el verificador siempre calculan exactamente igual.
(function () {
  const ALL = window.PERFUMES || [];
  const PROMOS = window.PROMOS || {};
  const byId = Object.fromEntries(ALL.map((p) => [p.id, p]));
  const KIT_DESC = PROMOS.descuentoKit || 0;
  const CFG = window.CONFIG || {};
  const money = (n) => "$" + Number(n).toLocaleString("es-MX");

  // Kit: suma de sus decants con el descuento de kits, redondeado hacia abajo a $10
  function precioKit(items) {
    const full = items.reduce((n, [id, s]) => n + byId[id].decant[s], 0);
    return { full, price: Math.floor((full * (1 - KIT_DESC)) / 10) * 10 };
  }

  // Precio real de una línea del pedido. Línea: { k: "d"|"k"|"c", id, size, items, qty }
  function precioLinea(i) {
    if (i.k === "k") return precioKit(i.items).price;
    const p = byId[i.id];
    if (!p) return 0;
    if (i.k === "d") return (p.decant && p.decant[i.size]) || 0;
    return p.precio || 0; // botella completa: 0 = por cotizar
  }

  // Premio del calendario aplicado a un pedido: { pr, desc, nota, falta }
  function premio(lineas, dia) {
    const pr = dia && PROMOS.adviento && PROMOS.adviento.dias && PROMOS.adviento.dias[dia - 1] && PROMOS.adviento.dias[dia - 1].premio;
    if (!pr) return null;
    const sueltos = lineas.filter((i) => i.k === "d");
    const base = lineas.filter((i) => i.k === "d" || i.k === "k").reduce((n, i) => n + precioLinea(i) * i.qty, 0);
    const r = { pr, desc: 0, nota: "", falta: "" };
    if (!base) { r.falta = "Agrega decants o un kit para usarlo."; return r; }
    if (pr.minimo && base < pr.minimo) { r.falta = `Te faltan ${money(pr.minimo - base)} en decants para usarlo.`; return r; }
    if (pr.tipo === "pct") r.desc = Math.floor(base * pr.valor);
    else if (pr.tipo === "monto") r.desc = Math.min(pr.valor, base);
    else if (pr.tipo === "perfume") {
      const s = sueltos.filter((i) => i.id === pr.perfume).reduce((n, i) => n + precioLinea(i) * i.qty, 0);
      if (!s) r.falta = `Agrega un decant de ${byId[pr.perfume] ? byId[pr.perfume].nombre : "ese perfume"} para usarlo.`;
      r.desc = Math.floor(s * pr.valor);
    } else if (pr.tipo === "regalo") r.nota = `De regalo: ${pr.regalo}`;
    else if (pr.tipo === "combo") { r.desc = Math.floor(base * pr.valor); r.nota = `De regalo: ${pr.regalo}`; }
    else if (pr.tipo === "envio") r.envioGratis = true;
    else if (pr.tipo === "upgrade") {
      const c = sueltos.find((i) => i.size === "3" && precioLinea(i) <= pr.max3);
      if (c) r.nota = `Sube gratis a 5 ml: ${byId[c.id].marca} ${byId[c.id].nombre}`;
      else r.falta = `Agrega un decant de 3 ml de hasta ${money(pr.max3)} para usarlo.`;
    }
    return r;
  }

  // Envío: costo fijo si la forma de entrega lo cobra; gratis desde cierto monto en productos
  function envio(entregaId, productos, envioGratis) {
    if (envioGratis) return 0;
    const en = (CFG.entrega || []).find((x) => x.id === entregaId);
    if (!en || !en.cobraEnvio || !CFG.envio) return 0;
    if (CFG.envio.gratisDesde && productos >= CFG.envio.gratisDesde) return 0;
    return CFG.envio.costo || 0;
  }
  // Huella de un código (para el código de amigos, sin guardar el código en la página)
  function huella(txt) {
    let h = 0x811c9dc5;
    const s = "mf-amigos|" + String(txt || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    for (let k = 0; k < s.length; k++) { h ^= s.charCodeAt(k); h = Math.imul(h, 0x01000193) >>> 0; }
    return "MF-" + h.toString(36).toUpperCase().padStart(7, "0").slice(-6);
  }

  // Folio: huella del pedido (qué, cuánto, premio y total). Si alguien edita el mensaje, ya no coincide.
  function firma(lineas, dia, total) {
    const txt = lineas.map((i) => `${i.k}|${i.k === "k" ? i.items.map(([id, s]) => id + "/" + s).join(",") : i.id}|${i.size || ""}|${i.qty}`).join(";") + `|p${dia || 0}|t${total}`;
    let h = 0x811c9dc5;
    const s = "matt-fragstore|" + txt;
    for (let k = 0; k < s.length; k++) { h ^= s.charCodeAt(k); h = Math.imul(h, 0x01000193) >>> 0; }
    return "MF-" + h.toString(36).toUpperCase().padStart(7, "0").slice(-6);
  }

  // ---------- Leer un mensaje de pedido (el nuevo formato y el anterior) ----------
  const norm = (s) => (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const NOMBRES = ALL.map((p) => ({ p, n: norm(p.marca + " " + p.nombre), s: norm(p.nombre) })).sort((a, b) => b.n.length - a.n.length);
  function buscar(txt, soloDecant) {
    const t = " " + norm(txt) + " ";
    const ok = (x) => !soloDecant || x.p.decant;
    const hit = NOMBRES.find((x) => ok(x) && t.includes(" " + x.n + " ")) || NOMBRES.find((x) => ok(x) && t.includes(" " + x.s + " "));
    return hit && hit.p;
  }
  const num = (s) => +String(s).replace(/[^\d]/g, "");
  function leer(txt) {
    const r = { lineas: [], noReconocidas: [], codigo: "", dia: 0, totalEscrito: null, folio: "", entrega: "", envioEscrito: null };
    (txt || "").split("\n").map((l) => l.trim()).filter(Boolean).forEach((l) => {
      const mf = l.match(/(?:folio:|pedido\s*#)\s*(MF-[A-Z0-9]+)/i);
      if (mf) { r.folio = mf[1].toUpperCase(); return; }
      const me = l.match(/entrega:\s*(.+)$/i);
      if (me) { const t = me[1].trim().toLowerCase(); const en = (CFG.entrega || []).find((x) => x.titulo.toLowerCase() === t); r.entrega = en ? en.id : t; return; }
      const mv = l.match(/^[^\wÀ-ÿ]*env[ií]o\b[^:]*:\s*(gratis|\$?\s*[\d,]+)/i);
      if (mv) { r.envioEscrito = /gratis/i.test(mv[1]) ? 0 : num(mv[1]); return; }
      const mt = l.match(/^[^\wÀ-ÿ]*total[^:\n]*:\s*\$?\s*([\d,.]+)/i);
      if (mt) { r.totalEscrito = num(mt[1]); return; }
      const mo = l.match(/premio del calendario\s*\(d[ií]a\s*(\d+)\)\s*:\s*([A-Z0-9-]+)/i);
      if (mo) { r.dia = +mo[1]; r.codigo = mo[2].toUpperCase(); return; }
      const mc = l.match(/descuento del calendario\s+([A-Z0-9-]+)/i) || l.match(/premio del calendario\s+([A-Z0-9-]+)/i);
      if (mc) { r.codigo = mc[1].toUpperCase(); return; }
      if (!/^[•\-*]?\s*\d+\s*[×x]\s/i.test(l)) return;
      const qty = +((l.match(/(\d+)\s*[×x]/) || [])[1] || 1);
      const precios = [...l.matchAll(/\$\s?([\d,]+)/g)];
      const escrito = precios.length ? num(precios[precios.length - 1][1]) : null;
      const cuerpo = l.replace(/^[•\-*]?\s*\d+\s*[×x]\s*/i, "");
      let item = null;
      if (/^kit\b/i.test(cuerpo) && cuerpo.includes("+")) {
        const dentro = (cuerpo.match(/\(([^)]*\+[^)]*)\)/) || [])[1] || cuerpo.split(/\s[–—-]\s/).slice(1).join(" - ");
        const items = [];
        let bien = true;
        dentro.replace(/\$\s?[\d,]+/g, "").split("+").forEach((pz) => {
          const m = pz.match(/(\d+)\s*ml/i), p = buscar(pz.replace(/\d+\s*ml/i, ""), true);
          if (p && m && p.decant[m[1]]) items.push([p.id, m[1]]); else bien = false;
        });
        if (bien && items.length) item = { k: "k", items, qty, nombre: cuerpo.split(/[(:–—]/)[0].trim() };
      } else if (/decant/i.test(cuerpo)) {
        const m = cuerpo.replace(/\$\s?[\d,]+/g, "").match(/(\d+)\s*ml/i), p = buscar(cuerpo, true);
        if (p && m && p.decant[m[1]]) item = { k: "d", id: p.id, size: m[1], qty };
      } else if (/botella/i.test(cuerpo)) {
        const p = buscar(cuerpo);
        if (p) item = { k: "c", id: p.id, qty };
      }
      if (item) { item.escrito = escrito; item.raw = l; r.lineas.push(item); } else r.noReconocidas.push(l);
    });
    // el código del premio dice de qué día es
    const dias = (PROMOS.adviento && PROMOS.adviento.dias) || [];
    if (r.codigo && !r.dia) r.dia = dias.findIndex((d) => d.premio && d.premio.codigo.toUpperCase() === r.codigo) + 1;
    return r;
  }

  window.PEDIDO = { precioKit, precioLinea, premio, firma, money, leer, buscar, envio, huella };
})();
