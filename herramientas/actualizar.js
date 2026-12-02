// Corre esto después de cambiar precios, promos o config:   node herramientas/actualizar.js
// 1) Genera datos.json (precios oficiales que usa el cobro con Mercado Pago).
// 2) Pone una versión nueva en los enlaces de index.html e inventario.html para que los celulares no usen archivos viejos.
const fs = require("fs");
const path = require("path");
const raiz = path.join(__dirname, "..");
global.window = {};
for (const f of ["config.js", "catalogo.js", "promos.js"]) require(path.join(raiz, f));
const P = window.PERFUMES, PR = window.PROMOS, C = window.CONFIG;
const premios = {};
((PR.adviento && PR.adviento.dias) || []).forEach((d, k) => { if (d.premio) premios[k + 1] = d.premio; });
const datos = {
  generado: new Date().toISOString(),
  perfumes: Object.fromEntries(P.map((p) => [p.id, { marca: p.marca, nombre: p.nombre, ml: p.ml, decant: p.decant || null, precio: p.precio || null }])),
  descuentoKit: PR.descuentoKit || 0,
  envio: C.envio || null,
  entrega: (C.entrega || []).map((e) => ({ id: e.id, titulo: e.titulo, cobraEnvio: !!e.cobraEnvio })),
  adviento: { anio: (PR.adviento && PR.adviento.anio) || null, vigencia: (PR.adviento && PR.adviento.vigencia) || null, premios },
};
fs.writeFileSync(path.join(raiz, "datos.json"), JSON.stringify(datos));
const v = Date.now().toString(36);
for (const f of ["index.html", "inventario.html"]) {
  const p = path.join(raiz, f);
  let h = fs.readFileSync(p, "utf8");
  h = h.replace(/(<(?:script|link)[^>]+(?:src|href)=")([a-z]+\.(?:js|css))(?:\?v=[\w]+)?(")/g, `$1$2?v=${v}$3`);
  fs.writeFileSync(p, h);
}
console.log(`datos.json listo (${Object.keys(datos.perfumes).length} perfumes, ${Object.keys(premios).length} premios) · versión ${v}`);
