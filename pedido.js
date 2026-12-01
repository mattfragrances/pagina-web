// Cálculos del pedido compartidos por la tienda (app.js) y tu panel (inventario.html):
// precios reales, kits, premios del calendario y el folio que va en el mensaje de WhatsApp.
// Así la tienda y el verificador siempre calculan exactamente igual.
(function () {
  const ALL = window.PERFUMES || [];
  const PROMOS = window.PROMOS || {};
  const byId = Object.fromEntries(ALL.map((p) => [p.id, p]));
  const KIT_DESC = PROMOS.descuentoKit || 0;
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
    else if (pr.tipo === "upgrade") {
      const c = sueltos.find((i) => i.size === "3" && precioLinea(i) <= pr.max3);
      if (c) r.nota = `Sube gratis a 5 ml: ${byId[c.id].marca} ${byId[c.id].nombre}`;
      else r.falta = `Agrega un decant de 3 ml de hasta ${money(pr.max3)} para usarlo.`;
    }
    return r;
  }

  // Folio: huella del pedido (qué, cuánto, premio y total). Si alguien edita el mensaje, ya no coincide.
  function firma(lineas, dia, total) {
    const txt = lineas.map((i) => `${i.k}|${i.k === "k" ? i.items.map(([id, s]) => id + "/" + s).join(",") : i.id}|${i.size || ""}|${i.qty}`).join(";") + `|p${dia || 0}|t${total}`;
    let h = 0x811c9dc5;
    const s = "matt-fragstore|" + txt;
    for (let k = 0; k < s.length; k++) { h ^= s.charCodeAt(k); h = Math.imul(h, 0x01000193) >>> 0; }
    return "MF-" + h.toString(36).toUpperCase().padStart(7, "0").slice(-6);
  }

  window.PEDIDO = { precioKit, precioLinea, premio, firma, money };
})();
