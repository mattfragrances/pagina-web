// ====== DATOS DE CONTACTO, ENTREGA Y PAGO (cámbialos aquí) ======
window.CONFIG = {
  // Número de WhatsApp con código de país, solo dígitos. Ej: México = 52 + 10 dígitos → "5255XXXXXXXX"
  whatsapp: "527226899306",
  // Usuario de Instagram sin @ (déjalo vacío si no tienes)
  instagram: "",
  // Texto corto de entrega, ej: "Entregas en CDMX y envíos a todo México"
  entregas: "",

  // Formas de entrega que el cliente elige en su pedido.
  // pideDireccion: true = le pide su dirección (puede elegir mandarla después por chat).
  entrega: [
    { id: "envio", titulo: "Envío a domicilio", detalle: "A todo México. El costo de envío te lo confirmo por WhatsApp.", pideDireccion: true },
    { id: "persona", titulo: "Entrega en persona", detalle: "Quedamos en un punto y hora que te queden bien.", pideDireccion: false },
  ],

  // Formas de pago que el cliente elige. soloEn: solo aparece con esa forma de entrega.
  pagos: [
    { id: "transferencia", titulo: "Transferencia o depósito", detalle: "Te mando los datos de la cuenta al confirmar tu pedido." },
    { id: "tarjeta", titulo: "Tarjeta (link de pago)", detalle: "Te mando un link seguro de pago con el total exacto." },
    { id: "efectivo", titulo: "Efectivo al entregar", detalle: "Pagas cuando recibes tu pedido.", soloEn: "persona" },
  ],
};
