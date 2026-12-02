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
  // soloAmigos: solo aparece si el cliente escribe tu código de amigos en el pedido.
  entrega: [
    { id: "envio", titulo: "Envío a domicilio", detalle: "A todo México por paquetería, con número de rastreo.", pideDireccion: true, cobraEnvio: true },
    { id: "escuela", titulo: "Te lo doy en persona", detalle: "Para amigos: te lo entrego en la escuela, sin costo de envío.", soloAmigos: true },
  ],

  // Código de amigos: guarda aquí su "huella", no el código (así nadie lo puede leer en la página).
  // Para cambiarlo, pídeselo a Claude.
  codigoAmigos: "MF-AZW105",

  // Formas de pago. soloEn: solo aparece con esa forma de entrega.
  pagos: [
    { id: "transferencia", titulo: "Transferencia (SPEI)", detalle: "Te paso mi CLABE al confirmar tu pedido. Sin comisiones." },
    { id: "mercadopago", titulo: "Tarjeta u OXXO", detalle: "Te mando un link de Mercado Pago con el total exacto: pagas con tarjeta o en efectivo en OXXO." },
    { id: "efectivo", titulo: "Efectivo en persona", detalle: "Me pagas cuando te lo entrego.", soloEn: "escuela" },
  ],
};
