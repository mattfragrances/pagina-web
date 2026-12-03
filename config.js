// ====== DATOS DE CONTACTO, ENVÍO Y PAGO (cámbialos aquí) ======
window.CONFIG = {
  // Número de WhatsApp con código de país, solo dígitos. Ej: México = 52 + 10 dígitos → "5255XXXXXXXX"
  whatsapp: "527226899306",
  // Usuario de Instagram sin @ (déjalo vacío si no tienes)
  instagram: "",
  // Texto corto de entrega que sale abajo de la página
  entregas: "Envíos a todo México",

  // Costo de envío fijo a todo México y monto (en productos) desde el que el envío es gratis.
  envio: { costo: 99, gratisDesde: 799 },

  // Formas de entrega. cobraEnvio: se suma el costo de envío. pideDireccion: pide su dirección.
  entrega: [
    { id: "envio", titulo: "Envío a domicilio", detalle: "A todo México por paquetería, con número de rastreo.", pideDireccion: true, cobraEnvio: true },
  ],

  // Dirección del cobro con Mercado Pago (tu Cloudflare Worker). Vacío = los pedidos se mandan por WhatsApp.
  // Ejemplo: "https://mattfragstore-pagos.TU-USUARIO.workers.dev"
  checkout: "",

  // Datos para pagar por transferencia: se muestran al cliente al final de su pedido.
  pago: { clabe: "127441021303906940", banco: "Banco Azteca", titular: "Ignacio" },

  // Formas de pago. soloEn: solo aparece con esa forma de entrega.
  pagos: [
    { id: "transferencia", titulo: "Transferencia (SPEI)", detalle: "Pagas aquí mismo desde la app de tu banco y me mandas tu comprobante. Sin comisiones." },
    { id: "mercadopago", titulo: "Tarjeta u OXXO", detalle: "Te mando un link de Mercado Pago con el total exacto: pagas con tarjeta o en efectivo en OXXO." },
  ],
};
