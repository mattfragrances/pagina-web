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
//        GET /push/clave · POST /push/suscribir · POST /push/prueba  (avisos al celular de Matt)
//        GET /visitas?dias=7  (visitas de Cloudflare Web Analytics para el panel)
//
// Para ver las visitas en el panel (opcional):
//   CF_API_TOKEN   (secreto)  Token de Cloudflare con permiso "Account Analytics: Read"
//   CF_ACCOUNT_ID  (texto)    El Account ID de tu cuenta de Cloudflare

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
  return { lineas, subtotal, dia, codigo, desc, nota, envioGratis, costoEnvio, total, folio, cliente, entrega };
}

// ---------- Avisos al celular (Web Push) ----------
// Las llaves se crean solas la primera vez y se guardan en el KV. No hay que configurar nada.
const enc = new TextEncoder();
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const deB64u = (s) => Uint8Array.from(atob(String(s).replace(/-/g, "+").replace(/_/g, "/") + "===".slice((String(s).length + 3) % 4)), (c) => c.charCodeAt(0));
const unir = (...partes) => { const out = new Uint8Array(partes.reduce((n, p) => n + p.length, 0)); let k = 0; for (const p of partes) { out.set(p, k); k += p.length; } return out; };
async function hkdf(salt, ikm, info, bytes) {
  const key = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, key, bytes * 8));
}
async function llavesVapid(env) {
  const guardadas = await env.PEDIDOS.get("push:vapid", "json");
  if (guardadas) return guardadas;
  const par = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const nuevas = { publica: b64u(await crypto.subtle.exportKey("raw", par.publicKey)), privada: await crypto.subtle.exportKey("jwk", par.privateKey) };
  await env.PEDIDOS.put("push:vapid", JSON.stringify(nuevas));
  return nuevas;
}
// Cifra el mensaje como pide el estándar (RFC 8291, aes128gcm)
async function cifrar(sub, texto) {
  const uaPub = deB64u(sub.keys.p256dh), auth = deB64u(sub.keys.auth);
  const efimera = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asPub = new Uint8Array(await crypto.subtle.exportKey("raw", efimera.publicKey));
  const uaKey = await crypto.subtle.importKey("raw", uaPub, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const secreto = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, efimera.privateKey, 256));
  const ikm = await hkdf(auth, secreto, unir(enc.encode("WebPush: info\0"), uaPub, asPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(salt, ikm, enc.encode("Content-Encoding: nonce\0"), 12);
  const aes = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const cifrado = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, aes, unir(enc.encode(texto), new Uint8Array([2]))));
  return unir(salt, new Uint8Array([0, 0, 16, 0]), new Uint8Array([asPub.length]), asPub, cifrado);
}
async function firmaVapid(env, endpoint, V) {
  const priv = await crypto.subtle.importKey("jwk", V.privada, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  let sub = "https://mattfragstore.com";
  try { sub = new URL(env.SITE_URL).origin; } catch {}
  const cab = b64u(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const cuerpo = b64u(enc.encode(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub })));
  const f = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, priv, enc.encode(`${cab}.${cuerpo}`));
  return `vapid t=${cab}.${cuerpo}.${b64u(f)}, k=${V.publica}`;
}
// Manda el aviso a todos los celulares registrados. Regresa cuántos lo recibieron.
async function avisar(env, aviso) {
  if (!env.PEDIDOS) return 0;
  const V = await llavesVapid(env);
  const lista = await env.PEDIDOS.list({ prefix: "push:sub:" });
  let ok = 0;
  await Promise.all(lista.keys.map(async (k) => {
    const sub = await env.PEDIDOS.get(k.name, "json");
    if (!sub || !sub.endpoint) return;
    try {
      const r = await fetch(sub.endpoint, {
        method: "POST",
        headers: { authorization: await firmaVapid(env, sub.endpoint, V), "content-encoding": "aes128gcm", "content-type": "application/octet-stream", ttl: "86400", urgency: "high" },
        body: await cifrar(sub, JSON.stringify(aviso)),
      });
      if (r.status === 404 || r.status === 410) await env.PEDIDOS.delete(k.name); // ese celular ya no acepta avisos
      else if (r.ok) ok++;
    } catch {}
  }));
  return ok;
}
async function idSub(endpoint) {
  return b64u(await crypto.subtle.digest("SHA-256", enc.encode(endpoint))).slice(0, 24);
}

// ---------- Visitas (Cloudflare Web Analytics, vía GraphQL) ----------
async function visitas(env, dias) {
  if (!env.CF_API_TOKEN || !env.CF_ACCOUNT_ID) return { error: "sin-config" };
  let host = "mattfragstore.com";
  try { host = new URL(env.SITE_URL).hostname; } catch {}
  const ahora = new Date();
  const desde = new Date(ahora.getTime() - dias * 864e5).toISOString();
  const desde14 = new Date(ahora.getTime() - 14 * 864e5).toISOString();
  const consulta = (sinBots) => {
    const f = (d) => `{ AND: [{ datetime_geq: "${d}", datetime_leq: "${ahora.toISOString()}" }, { requestHost: "${host}" }${sinBots ? ", { bot: 0 }" : ""}] }`;
    const grupo = (alias, lim, filtro, extra) => `${alias}: rumPageloadEventsAdaptiveGroups(limit: ${lim}, filter: ${filtro}${extra})`;
    return `{ viewer { accounts(filter: { accountTag: "${env.CF_ACCOUNT_ID}" }) {
      ${grupo("total", 1, f(desde), "")} { count sum { visits } }
      ${grupo("dias", 20, f(desde14), ", orderBy: [date_ASC]")} { count sum { visits } dimensions { date } }
      ${grupo("origen", 8, f(desde), ", orderBy: [sum_visits_DESC]")} { sum { visits } dimensions { refererHost } }
      ${grupo("disp", 4, f(desde), ", orderBy: [sum_visits_DESC]")} { sum { visits } dimensions { deviceType } }
      ${grupo("pais", 5, f(desde), ", orderBy: [sum_visits_DESC]")} { sum { visits } dimensions { countryName } }
    } } }`;
  };
  const pedir = async (q) => {
    const r = await fetch("https://api.cloudflare.com/client/v4/graphql", { method: "POST", headers: { authorization: `Bearer ${env.CF_API_TOKEN}`, "content-type": "application/json" }, body: JSON.stringify({ query: q }) });
    return r.json().catch(() => ({ errors: [{ message: `HTTP ${r.status}` }] }));
  };
  let d = await pedir(consulta(true));
  if (d.errors && d.errors.length) d = await pedir(consulta(false)); // por si el filtro de bots no existe
  if (d.errors && d.errors.length) return { error: d.errors[0].message || "Cloudflare no respondió." };
  const a = (((d.data || {}).viewer || {}).accounts || [])[0];
  if (!a) return { error: "No encontré tu cuenta de Cloudflare (revisa CF_ACCOUNT_ID)." };
  const v = (g) => (g.sum && g.sum.visits) || 0;
  const t = a.total[0] || { count: 0, sum: { visits: 0 } };
  return {
    visitas: v(t), vistas: t.count || 0,
    dias: a.dias.map((g) => ({ fecha: g.dimensions.date, visitas: v(g), vistas: g.count })),
    origen: a.origen.map((g) => ({ nombre: g.dimensions.refererHost || "", visitas: v(g) })),
    dispositivo: a.disp.map((g) => ({ nombre: g.dimensions.deviceType || "", visitas: v(g) })),
    pais: a.pais.map((g) => ({ nombre: g.dimensions.countryName || "", visitas: v(g) })),
  };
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
            productos: resumen, premio: o.codigo ? `${o.codigo}${o.desc ? ` (−${money(o.desc)})` : ""}${o.nota ? ` · ${o.nota}` : ""}${o.envioGratis ? " · envío gratis" : ""}` : "",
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
              const antes = actual.pago && actual.pago.status;
              actual.pago = { id: pago.id, status: pago.status, monto: pago.transaction_amount, metodo: pago.payment_method_id, fecha: pago.date_approved || pago.date_created, email: pago.payer && pago.payer.email };
              if (pago.status === "approved" && Number(pago.transaction_amount) !== Number(actual.total)) actual.alerta = `El pago fue de ${money(pago.transaction_amount)} y el pedido era de ${money(actual.total)}.`;
              const yaEstabaPagado = antes === "approved";
              actual.estado = estados[pago.status] || pago.status;
              await env.PEDIDOS.put(key, JSON.stringify(actual), { expirationTtl: 60 * 60 * 24 * 120 });
              if (pago.status === "approved" && !yaEstabaPagado) {
                const c = actual.cliente || {}, n = (actual.productos || []).length;
                ctx.waitUntil(avisar(env, {
                  titulo: "💸 ¡Nuevo pedido pagado!",
                  texto: `#${actual.folio} · ${money(pago.transaction_amount)} · ${(c.nombre || "").split(" ")[0]} · ${n} producto${n === 1 ? "" : "s"}`,
                  folio: actual.folio,
                }));
              }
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

      // ---- Avisos al celular ----
      if (url.pathname === "/push/clave") {
        if (!env.PEDIDOS) return json({ error: "Falta el KV PEDIDOS." }, 503, H);
        return json({ clave: (await llavesVapid(env)).publica }, 200, H);
      }
      if (url.pathname.startsWith("/push/")) {
        if (!env.ADMIN_KEY || req.headers.get("x-admin-key") !== env.ADMIN_KEY) return json({ error: "Contraseña incorrecta." }, 401, H);
        if (!env.PEDIDOS) return json({ error: "Falta el KV PEDIDOS." }, 503, H);
        if (req.method === "POST" && url.pathname === "/push/suscribir") {
          const s = await req.json();
          if (!s || !/^https:\/\//.test(s.endpoint || "") || !s.keys || !s.keys.p256dh || !s.keys.auth) return json({ error: "Suscripción no válida." }, 400, H);
          await env.PEDIDOS.put(`push:sub:${await idSub(s.endpoint)}`, JSON.stringify({ endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth }, alta: new Date().toISOString() }));
          return json({ ok: true }, 200, H);
        }
        if (req.method === "POST" && url.pathname === "/push/prueba") {
          const n = await avisar(env, { titulo: "🔔 Avisos activados", texto: "Así te va a llegar cada pedido pagado. ¡A vender!", folio: "" });
          return json({ ok: n > 0, enviados: n }, 200, H);
        }
      }

      // ---- Tus pedidos (solo con tu contraseña) ----
      if (url.pathname === "/pedidos" || url.pathname === "/enviado" || url.pathname === "/visitas") {
        if (!env.ADMIN_KEY || req.headers.get("x-admin-key") !== env.ADMIN_KEY) return json({ error: "Contraseña incorrecta." }, 401, H);
        if (url.pathname === "/visitas") {
          const dias = Math.max(1, Math.min(30, parseInt(url.searchParams.get("dias"), 10) || 7));
          return json(await visitas(env, dias), 200, H);
        }
        if (!env.PEDIDOS) return json({ pedidos: [] }, 200, H);
        if (url.pathname === "/enviado" && req.method === "POST") {
          const { pedido, guia, deshacer } = await req.json();
          const key = `pedido:${pedido}`;
          const p = JSON.parse((await env.PEDIDOS.get(key)) || "null");
          if (!p) return json({ error: "No encontré ese pedido." }, 404, H);
          if (deshacer) delete p.enviado; // me equivoqué: regresa a "por enviar"
          else p.enviado = { fecha: (p.enviado && p.enviado.fecha) || new Date().toISOString(), guia: String(guia || "").slice(0, 60) };
          await env.PEDIDOS.put(key, JSON.stringify(p), { expirationTtl: 60 * 60 * 24 * 120 });
          return json({ ok: true, deshecho: !!deshacer }, 200, H);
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
