// ====== PROMOCIONES, KITS Y NOVEDADES (cámbialos aquí) ======
// OJO: los valores de abajo son de EJEMPLO. Confírmalos antes de publicar.
window.PROMOS = {
  // Barra delgada arriba de toda la página ("" para ocultarla)
  barra: "Navidad: kits de decants con 10% de descuento hasta el 24 de diciembre",

  // Sección navideña con cuenta regresiva
  navidad: {
    activa: true,
    fecha: "2026-12-24T00:00:00-06:00",
    titulo: "Regala perfume <em>esta Navidad</em>",
    texto: "Kits de decants para regalar y botellas completas bajo pedido. Pide con tiempo para que llegue antes del 24.",
  },

  // Descuento de los kits: 0.10 = 10 %. El precio se calcula solo y se redondea hacia abajo a $10.
  descuentoKit: 0.10,

  // Kits ya armados: [id del perfume, tamaño en ml]
  kits: [
    { nombre: "Kit Fresco", etiqueta: "Para el día", descripcion: "Tres frescos para la oficina y el calor.",
      items: [["dior-sauvage-eau-de-parfum", "5"], ["afnan-9am-dive", "5"], ["jean-paul-gaultier-le-beau-paradise-garden", "5"]] },
    { nombre: "Kit Noche", etiqueta: "Para salir", descripcion: "Dulces y envolventes, para fiestas y citas.",
      items: [["jean-paul-gaultier-le-male-elixir", "5"], ["lattafa-khamrah", "5"], ["afnan-9pm", "5"]] },
    { nombre: "Kit Árabes favoritos", etiqueta: "Los más pedidos", descripcion: "Los árabes que todos quieren probar.",
      items: [["lattafa-khamrah", "5"], ["lattafa-asad", "5"], ["armaf-club-de-nuit-intense-man", "5"]] },
    { nombre: "Kit Nicho", etiqueta: "Lujo", descripcion: "Prueba perfumes de nicho sin pagar la botella.",
      items: [["parfums-de-marly-layton", "3"], ["xerjoff-erba-pura", "3"], ["louis-vuitton-pacific-chill", "3"]] },
    { nombre: "Kit Para empezar", etiqueta: "Económico", descripcion: "Tu primer acercamiento a los perfumes árabes.",
      items: [["lattafa-ramz", "3"], ["emper-stallion-53", "3"], ["assala-saphir", "3"]] },
  ],

  // Perfumes del carrusel de la portada (distintos a los más vendidos)
  portada: [
    "parfums-de-marly-layton", "armaf-odyssey-mandarin-sky", "afnan-9am-dive",
    "khadlaj-island-dreams", "french-avenue-liquid-brun", "jean-paul-gaultier-le-beau-paradise-garden",
  ],

  // Más vendidos, en orden (#1, #2, ...)
  masVendidos: [
    "lattafa-khamrah", "dior-sauvage-eau-de-parfum", "jean-paul-gaultier-le-male-elixir", "versace-eros-edt",
    "armaf-club-de-nuit-intense-man", "afnan-9pm", "lattafa-asad", "rabanne-invictus-elixir",
  ],

  // Recién llegados: ids de catalogo.js (salen con la etiqueta "Nuevo")
  nuevos: [
    "rasasi-hawas-atlantis", "jean-paul-gaultier-le-beau-le-parfum", "carolina-herrera-bad-boy-cobalt-elixir",
    "valentino-uomo-born-in-roma-purple-melancholia", "lattafa-asad-elixir", "gulf-orchid-mango-ice",
    "mast-rome-uomo", "rasasi-hawas-verde", "lattafa-opulent-dubai", "azzaro-the-most-wanted-edp-intense",
  ],
};
