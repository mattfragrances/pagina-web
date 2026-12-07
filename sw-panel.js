// Avisos de pedidos pagados para el panel de Matt Fragstore (solo maneja notificaciones).
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { texto: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.titulo || "💸 ¡Nuevo pedido pagado!", {
    body: d.texto || "Toca para verlo en tu panel.",
    icon: "img/logo/panel-192.png",
    badge: "img/logo/panel-badge.png",
    tag: d.folio || "mf-aviso",
    data: { url: "inventario.html#boxPagados" },
  }));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "inventario.html", self.registration.scope).href;
  e.waitUntil((async () => {
    const ws = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const w of ws) if (w.url.includes("inventario.html")) { await w.focus(); w.postMessage("mf-recargar"); return; }
    await self.clients.openWindow(url);
  })());
});
