// ====== COBRO CON MERCADO PAGO · Matt Fragstore ======
// Cloudflare Worker (gratis). Recibe el carrito de la página, CALCULA EL PRECIO REAL con datos.json
// (nadie puede cambiar el monto), crea el cobro en Mercado Pago y guarda el pedido.
//
// Configuración en Cloudflare (Settings → Variables):
//   MP_TOKEN   (secreto)  Access Token de PRODUCCIÓN de Mercado Pago (APP_USR-...)
//   ADMIN_KEY  (secreto)  Una contraseña tuya para ver los pedidos desde inventario.html
//   SITE_URL   (texto)    https://mattfragstore.com/   (con / al final)
//   PEDIDOS    (KV)       Un "KV namespace" para guardar los pedidos
//
// Rutas: POST /checkout · POST /webhook · GET /estado?pedido=MF-... · GET /pedidos · POST /enviado

const MP = "https://api.mercadopago.com";
const json = (data, status = 200, extra = {}) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", ...extra } });
const money = (n) => "$" + Number(n).toLocaleString("es-MX");

// ---------- mismos cálculos que pedido.js ----------
function precioKit(D, items) {
  const full = items.reduce((n, [id, s]) => n + D.perfumes[id].decant[s], 0);
  return Math.floor((full * (1 - (D.descuentoKit || 0))) / 10) * 10;
}
function precioLinea(D, i) {
  if (i.k === "k") return precioKit(D, i.items);
  const p = D.perfumes[i.id];
  if (i.k === "d") return (p.decant && p.decant[i.size]) || 0;
  return p.precio || 0;
}
function premio(D, lineas, dia) {
  const pr = D.adviento.premios[dia];
  if (!pr) return null;
  const sueltos = lineas.filter((i) => i.k === "d");
  const base = lineas.filter((i) => i.k === "d" || i.k === "k").reduce((n, i) => n + precioLinea(D, i) * i.qty, 0);
  const r = { pr, desc: 0, nota: "", falta: "" };
  if (!base) { r.falta = "sin decants"; return r; }
  if (pr.minimo && base < pr.minimo) { r.falta = "no llega al mínimo"; return r; }
  if (pr.tipo === "pct") r.desc = Math.floor(base * pr.valor);
  else if (pr.tipo === "monto") r.desc = Math.min(pr.valor, base);
  else if (pr.tipo === "perfume") {
    const s = sueltos.filter((i) => i.id === pr.perfume).reduce((n, i) => n + precioLinea(D, i) * i.qty, 0);
    if (!s) r.falta = "falta el perfume";
    r.desc = Math.floor(s * pr.valor);
  } else if (pr.tipo === "regalo") r.nota = `De regalo: ${pr.regalo}`;
  else if (pr.tipo === "combo") { r.desc = Math.floor(base * pr.valor); r.nota = `De regalo: ${pr.regalo}`; }
  else if (pr.tipo === "envio") r.envioGratis = true;
  else if (pr.tipo === "upgrade") {
    const c = sueltos.find((i) => i.size === "3" && precioLinea(D, i) <= pr.max3);
    if (c) r.nota = `Sube gratis a 5 ml: ${D.perfumes[c.id].marca} ${D.perfumes[c.id].nombre}`;
    else r.falta = "sin decant de 3 ml";
  }
  return r;
}
function envio(D, entregaId, productos, envioGratis) {
  if (envioGratis) return 0;
  const en = (D.entrega || []).find((x) => x.id === entregaId);
  if (!en || !en.cobraEnvio || !D.envio) return 0;
  if (D.envio.gratisDesde && productos >= D.envio.gratisDesde) return 0;
  return D.envio.costo || 0;
}
function firma(lineas, dia, total) {
  const txt = lineas.map((i) => `${i.k}|${i.k === "k" ? i.items.map(([id, s]) => id + "/" + s).join(",") : i.id}|${i.size || ""}|${i.qty}`).join(";") + `|p${dia || 0}|t${total}`;
  let h = 0x811c9dc5;
  const s = "matt-fragstore|" + txt;
  for (let k = 0; k < s.length; k++) { h ^= s.charCodeAt(k); h = Math.imul(h, 0x01000193) >>> 0; }
  return "MF-" + h.toString(36).toUpperCase().padStart(7, "0").slice(-6);
}
function describir(D, i) {
  const P = D.perfumes;
  if (i.k === "k") return `${i.name || "Kit"} (${i.items.map(([id, s]) => `${P[id].nombre} ${s} ml`).join(" + ")})`;
  const p = P[i.id];
  return i.k === "d" ? `Decant ${p.marca} ${p.nombre} ${i.size} ml` : `Botella ${p.marca} ${p.nombre} ${p.ml} ml`;
}
// Hoy en México (para saber qué casillas del calendario ya se abrieron)
function hoyMexico() {
  const f = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  return f; // AAAA-MM-DD
}

// ---------- validar el carrito y calcular todo ----------
function armar(D, body) {
  const cart = Array.isArray(body.cart) ? body.cart.slice(0, 40) : [];
  if (!cart.length) throw new Error("Tu pedido está vacío.");
  const lineas = cart.map((i) => {
    const qty = Math.max(1, Math.min(20, parseInt(i.qty, 10) || 1));
    if (i.k === "d") {
      const p = D.perfumes[i.id];
      if (!p || !p.decant || !p.decant[i.size]) throw new Error("Hay un decant que ya no está disponible.");
      return { k: "d", id: i.id, size: String(i.size), qty };
    }
    if (i.k === "k") {
      const items = (Array.isArray(i.items) ? i.items : []).map(([id, s]) => [String(id), String(s)]);
      if (items.length < 3 || items.length > 6 || !items.every(([id, s]) => D.perfumes[id] && D.perfumes[id].decant && D.perfumes[id].decant[s])) throw new Error("Hay un kit que no es válido.");
      return { k: "k", items, qty, name: String(i.name || "Kit").slice(0, 60) };
    }
    if (i.k === "c") {
      const p = D.perfumes[i.id];
      if (!p) throw new Error("Hay una botella que ya no está disponible.");
      if (!p.precio) throw new Error("Las botellas sin precio se cotizan por WhatsApp.");
      return { k: "c", id: i.id, qty };
    }
    throw new Error("Hay un producto que no reconozco.");
  });
  const subtotal = lineas.reduce((n, i) => n + precioLinea(D, i) * i.qty, 0);
  // Premio del calendario: solo si ese día ya llegó y no han vencido
  let dia = parseInt(body.premio, 10) || 0, desc = 0, nota = "", codigo = "", envioGratis = false;
  if (dia) {
    const A = D.adviento, hoy = hoyMexico();
    const abierto = A.anio && hoy >= `${A.anio}-12-${String(dia).padStart(2, "0")}` && (!A.vigencia || hoy <= A.vigencia);
    const r = abierto ? premio(D, lineas, dia) : null;
    if (r && !r.falta) { desc = r.desc; nota = r.nota; codigo = r.pr.codigo; envioGratis = !!r.envioGratis; } else dia = 0;
  }
  const productos = subtotal - desc;
  const entrega = String(body.entrega || "envio");
  const costoEnvio = envio(D, entrega, productos, envioGratis);
  const total = productos + costoEnvio;
  const folio = firma(lineas, dia, total);
  // Datos del cliente
  const c = body.cliente || {};
  const t = (v, n = 80) => String(v || "").trim().slice(0, n);
  const cliente = { nombre: t(c.nombre), telefono: t(c.telefono, 20).replace(/\D/g, ""), calle: t(c.calle, 120), colonia: t(c.colonia), cp: t(c.cp, 5), ciudad: t(c.ciudad), ref: t(c.ref, 160) };
  if (!cliente.nombre) throw new Error("Falta tu nombre.");
  if (cliente.telefono.length < 10) throw new Error("Falta tu número de WhatsApp (10 dígitos).");
  if (!(cliente.calle && cliente.colonia && /^\d{5}$/.test(cliente.cp) && cliente.ciudad)) throw new Error("Completa tu dirección de envío.");
  return { lineas, subtotal, dia, codigo, desc, nota, costoEnvio, total, folio, cliente, entrega };
}

function cors(env, req) {
  const origin = req.headers.get("origin") || "";
  let permitido = "*";
  try { permitido = new URL(env.SITE_URL).origin; } catch {}
  return {
    "access-control-allow-origin": origin === permitido ? origin : permitido,
    "access-control-allow-methods": "GET,POST,OPTIONS",
    "access-control-allow-headers": "content-type,x-admin-key",
    "vary": "origin",
  };
}

async function datos(env) {
  const r = await fetch(new URL("datos.json", env.SITE_URL).toString(), { cf: { cacheTtl: 60 } });
  if (!r.ok) throw new Error("No pude leer los precios de la tienda.");
  return r.json();
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const H = cors(env, req);
    if (req.method === "OPTIONS") return new Response(null, { headers: H });
    try {
      // ---- Crear el cobro ----
      if (req.method === "POST" && url.pathname === "/checkout") {
        if (!env.MP_TOKEN) return json({ error: "La tienda aún no tiene conectado Mercado Pago." }, 503, H);
        const D = await datos(env);
        const o = armar(D, await req.json());
        const resumen = o.lineas.map((i) => `${i.qty} × ${describir(D, i)} — ${money(precioLinea(D, i) * i.qty)}`);
        const sitio = env.SITE_URL;
        const pref = {
          items: [{ id: o.folio, title: `Pedido ${o.folio} · Matt Fragstore`, description: resumen.join(" | ").slice(0, 250), quantity: 1, unit_price: o.total, currency_id: "MXN", category_id: "health_and_beauty" }],
          payer: { name: o.cliente.nombre, phone: { area_code: "52", number: o.cliente.telefono.slice(-10) }, address: { zip_code: o.cliente.cp, street_name: o.cliente.calle } },
          external_reference: o.folio,
          statement_descriptor: "MATTFRAGSTORE",
          notification_url: `${url.origin}/webhook`,
          back_urls: { success: `${sitio}?pago=ok&pedido=${o.folio}`, pending: `${sitio}?pago=pendiente&pedido=${o.folio}`, failure: `${sitio}?pago=error&pedido=${o.folio}` },
          auto_return: "approved",
          metadata: { pedido: o.folio },
        };
        const r = await fetch(`${MP}/checkout/preferences`, { method: "POST", headers: { authorization: `Bearer ${env.MP_TOKEN}`, "content-type": "application/json" }, body: JSON.stringify(pref) });
        const p = await r.json();
        if (!r.ok || !p.init_point) return json({ error: "Mercado Pago no respondió. Intenta otra vez en un momento." , detalle: p.message || "" }, 502, H);
        if (env.PEDIDOS) {
          const pedido = {
            folio: o.folio, creado: new Date().toISOString(), estado: "esperando pago", total: o.total,
            productos: resumen, premio: o.codigo ? `${o.codigo}${o.desc ? ` (−${money(o.desc)})` : ""}${o.nota ? ` · ${o.nota}` : ""}${envioGratis ? " · envío gratis" : ""}` : "",
            envio: o.costoEnvio, cliente: o.cliente,
          };
          await env.PEDIDOS.put(`pedido:${o.folio}`, JSON.stringify(pedido), { expirationTtl: 60 * 60 * 24 * 120 });
        }
        return json({ url: p.init_point, pedido: o.folio, total: o.total }, 200, H);
      }

      // ---- Aviso de Mercado Pago cuando cambia un pago ----
      if (req.method === "POST" && url.pathname === "/webhook") {
        let id = url.searchParams.get("data.id") || url.searchParams.get("id");
        let tipo = url.searchParams.get("type") || url.searchParams.get("topic");
        try { const b = await req.json(); id = id || (b.data && b.data.id); tipo = tipo || b.type || b.topic; } catch {}
        if (tipo === "payment" && id && env.MP_TOKEN && env.PEDIDOS) {
          // Se consulta el pago directo a Mercado Pago: así nadie puede fingir un pago.
          const r = await fetch(`${MP}/v1/payments/${encodeURIComponent(id)}`, { headers: { authorization: `Bearer ${env.MP_TOKEN}` } });
          if (r.ok) {
            const pago = await r.json();
            const key = `pedido:${pago.external_reference}`;
            const actual = JSON.parse((await env.PEDIDOS.get(key)) || "null");
            if (actual) {
              const estados = { approved: "PAGADO ✅", pending: "pago pendiente (OXXO)", in_process: "pago en revisión", rejected: "pago rechazado", cancelled: "cancelado", refunded: "reembolsado", charged_back: "contracargo" };
              actual.estado = estados[pago.status] || pago.status;
              actual.pago = { id: pago.id, status: pago.status, monto: pago.transaction_amount, metodo: pago.payment_method_id, fecha: pago.date_approved || pago.date_created, email: pago.payer && pago.payer.email };
              if (pago.status === "approved" && Number(pago.transaction_amount) !== Number(actual.total)) actual.alerta = `El pago fue de ${money(pago.transaction_amount)} y el pedido era de ${money(actual.total)}.`;
              await env.PEDIDOS.put(key, JSON.stringify(actual), { expirationTtl: 60 * 60 * 24 * 120 });
            }
          }
        }
        return new Response("ok");
      }

      // ---- Estado de un pedido (sin datos personales) ----
      if (req.method === "GET" && url.pathname === "/estado") {
        const f = url.searchParams.get("pedido") || "";
        const p = env.PEDIDOS && JSON.parse((await env.PEDIDOS.get(`pedido:${f}`)) || "null");
        return json({ pedido: f, estado: p ? p.estado : "desconocido" }, 200, H);
      }

      // ---- Tus pedidos (solo con tu contraseña) ----
      if (url.pathname === "/pedidos" || url.pathname === "/enviado") {
        if (!env.ADMIN_KEY || req.headers.get("x-admin-key") !== env.ADMIN_KEY) return json({ error: "Contraseña incorrecta." }, 401, H);
        if (!env.PEDIDOS) return json({ pedidos: [] }, 200, H);
        if (url.pathname === "/enviado" && req.method === "POST") {
          const { pedido, guia } = await req.json();
          const key = `pedido:${pedido}`;
          const p = JSON.parse((await env.PEDIDOS.get(key)) || "null");
          if (!p) return json({ error: "No encontré ese pedido." }, 404, H);
          p.enviado = { fecha: new Date().toISOString(), guia: String(guia || "").slice(0, 60) };
          await env.PEDIDOS.put(key, JSON.stringify(p), { expirationTtl: 60 * 60 * 24 * 120 });
          return json({ ok: true }, 200, H);
        }
        const lista = await env.PEDIDOS.list({ prefix: "pedido:", limit: 200 });
        const pedidos = (await Promise.all(lista.keys.map((k) => env.PEDIDOS.get(k.name)))).filter(Boolean).map((x) => JSON.parse(x));
        pedidos.sort((a, b) => (b.creado || "").localeCompare(a.creado || ""));
        return json({ pedidos }, 200, H);
      }
      return json({ ok: true, tienda: "Matt Fragstore" }, 200, H);
    } catch (err) {
      return json({ error: err.message || "Algo salió mal." }, 400, H);
    }
  },
};
