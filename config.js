// ====== DATOS DE CONTACTO, ENVÍO Y PAGO (cámbialos aquí) ======
window.CONFIG = {
  // Número de WhatsApp con código de país, solo dígitos. Ej: México = 52 + 10 dígitos → "5255XXXXXXXX"
  whatsapp: "527226899306",
  // Usuario de Instagram sin @ (déjalo vacío si no tienes)
  instagram: "",
  // Texto corto de entrega que sale abajo de la página
  entregas: "Envíos a todo México",

  // Costo de envío fijo a todo México y monto (en productos) desde el que el envío es gratis.
  envio: { costo: 99, gratisDesde: 499 },

  // Tiempos de envío que se muestran en la página (carrito, preguntas y "Cómo pedir").
  tiempos: { prepara: "1 a 2 días hábiles", paqueteria: "2 a 5 días hábiles" },

  // ===== INTERRUPTOR DE LA TIENDA =====
  // modo: "normal"  → todo funciona como siempre.
  //       "aviso"   → se puede comprar, pero arriba y en el carrito sale tu mensaje.
  //                   Ej: "Los pedidos de esta semana se envían a partir del lunes 22 de diciembre."
  //       "pausa"   → la página se ve, pero NO deja hacer pedidos y muestra tu mensaje.
  //                   Ej: "Estoy de viaje. Vuelvo a tomar pedidos el 2 de enero."
  tienda: { modo: "normal", mensaje: "" },

  // Formas de entrega. cobraEnvio: se suma el costo de envío. pideDireccion: pide su dirección.
  entrega: [
    { id: "envio", titulo: "Envío a domicilio", detalle: "A todo México por paquetería, con número de rastreo.", pideDireccion: true, cobraEnvio: true },
  ],

  // Dirección del cobro con Mercado Pago (tu Cloudflare Worker). Vacío = los pedidos se mandan por WhatsApp.
  // Ejemplo: "https://mattfragstore-pagos.TU-USUARIO.workers.dev"
  checkout: "https://mattfragstore-pagos.mattvfragrance.workers.dev",

  // Visitas (Cloudflare Web Analytics, gratis y sin cookies). Pega aquí tu "token" de Cloudflare.
  // Vacío = no se cuentan visitas.
  analytics: "",

  // Datos para pagar por transferencia: se muestran al cliente al final de su pedido.
  pago: { clabe: "127441021303906940", banco: "Banco Azteca", titular: "Ignacio" },

  // Formas de pago. soloEn: solo aparece con esa forma de entrega.
  pagos: [
    { id: "transferencia", titulo: "Transferencia (SPEI)", detalle: "Pagas aquí mismo desde la app de tu banco y me mandas tu comprobante. Sin comisiones." },
    { id: "mercadopago", titulo: "Tarjeta u OXXO", detalle: "Te mando un link de Mercado Pago con el total exacto: pagas con tarjeta o en efectivo en OXXO." },
  ],
};
