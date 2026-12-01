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
      items: [["lattafa-ramz", "3"], ["emper-stallion-53", "3"], ["lattafa-fakhar-black", "3"]] },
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

  // ====== CALENDARIO DE ADVIENTO ======
  // Cada casilla se abre el día que le toca (1 al 24 de diciembre).
  // tipo: "perfume" (muestra ese perfume), "tip", "dato" o "juego". link: a dónde lleva el botón (opcional).
  // Si quieres poner una promo en algún día, cambia el texto (ej. "Hoy: 2x1 en decants de 3 ml").
  // Para verlo completo antes de diciembre, abre la página con ?adviento=prueba al final del link.
  adviento: {
    activo: true,
    anio: 2026,
    dias: [
      { tipo: "tip", titulo: "Empieza probando", texto: "Arma un kit con 3 decants y descubre cuál te enamora.", link: "#kits", boton: "Armar mi kit" },
      { tipo: "perfume", titulo: "Perfume del día", perfume: "lattafa-khamrah", texto: "Huele a canela, dátiles y vainilla. Navidad en una botella." },
      { tipo: "dato", titulo: "¿Sabías que…?", texto: "Las notas de salida duran 15 a 30 minutos; las de fondo se quedan horas en tu piel." },
      { tipo: "perfume", titulo: "Perfume del día", perfume: "dior-sauvage-eau-de-parfum", texto: "Fresco, especiado y elegante. El que nunca falla." },
      { tipo: "tip", titulo: "Regalo sin fallar", texto: "Si no conoces su gusto, regala 3 decants distintos: uno fresco, uno dulce y uno amaderado." },
      { tipo: "perfume", titulo: "Perfume del día", perfume: "jean-paul-gaultier-le-beau-paradise-garden", texto: "Verde, higo y agua de coco. Un paraíso en invierno." },
      { tipo: "tip", titulo: "Dónde aplicarlo", texto: "En cuello, muñecas y detrás de las orejas. Y sin frotar." },
      { tipo: "perfume", titulo: "Perfume del día", perfume: "rasasi-hawas-atlantis", texto: "Acuático y frutal, para los que extrañan el mar." },
      { tipo: "juego", titulo: "¿No sabes cuál?", texto: "Toca la nota que te gusta en la rueda y te muestro los perfumes.", link: "#notas", boton: "Ir a la rueda" },
      { tipo: "perfume", titulo: "Perfume del día", perfume: "xerjoff-erba-pura", texto: "Frutal y almizclado, de los más pedidos en nicho." },
      { tipo: "dato", titulo: "¿Sabías que…?", texto: "Con el frío, los perfumes dulces y ambarinos lucen más y duran más." },
      { tipo: "perfume", titulo: "Perfume del día", perfume: "lattafa-asad-bourbon", texto: "Vainilla bourbon y cacao, perfecto para las posadas." },
      { tipo: "tip", titulo: "Cuida tus perfumes", texto: "Guárdalos lejos del sol y del baño: el calor y la humedad los echan a perder." },
      { tipo: "perfume", titulo: "Perfume del día", perfume: "jean-paul-gaultier-le-male-elixir", texto: "Miel, tabaco y vainilla. Para la cena de Navidad." },
      { tipo: "juego", titulo: "Descubre tu perfume", texto: "Responde 5 preguntas y te digo cuál va contigo.", link: "#quiz", boton: "Hacer el quiz" },
      { tipo: "perfume", titulo: "Perfume del día", perfume: "french-avenue-royal-blend", texto: "Coñac, canela y ciruela. Huele a brindis." },
      { tipo: "dato", titulo: "¿Sabías que…?", texto: "Un decant de 10 ml rinde unas 150 atomizaciones: más de un mes de uso diario." },
      { tipo: "perfume", titulo: "Perfume del día", perfume: "gulf-orchid-sweet-heaven", texto: "Cacao, avellana y vainilla, como un postre calientito." },
      { tipo: "tip", titulo: "Pide con tiempo", texto: "Haz tu pedido ya para que llegue antes del 24.", link: "#decants", boton: "Ver decants" },
      { tipo: "perfume", titulo: "Perfume del día", perfume: "parfums-de-marly-layton", texto: "Manzana, lavanda y vainilla. Elegancia pura." },
      { tipo: "dato", titulo: "¿Qué es gourmand?", texto: "Son los perfumes que huelen “a postre”: vainilla, caramelo, café o chocolate." },
      { tipo: "perfume", titulo: "Perfume del día", perfume: "khadlaj-vanilla-dunes", texto: "Vainilla, canela y praliné. Abrazo en una botella." },
      { tipo: "tip", titulo: "Regalo de último momento", texto: "Un kit ya armado y listo para regalar.", link: "#kits", boton: "Ver kits" },
      { tipo: "dato", titulo: "¡Feliz Nochebuena!", texto: "Gracias por estar aquí este diciembre. Que tu Navidad huela increíble." },
    ],
  },

  // Recién llegados: ids de catalogo.js (salen con la etiqueta "Nuevo")
  nuevos: [
    "rasasi-hawas-atlantis", "jean-paul-gaultier-le-beau-le-parfum", "carolina-herrera-bad-boy-cobalt-elixir",
    "valentino-uomo-born-in-roma-purple-melancholia", "lattafa-asad-elixir", "gulf-orchid-mango-ice",
    "mast-rome-uomo", "rasasi-hawas-verde", "lattafa-opulent-dubai", "azzaro-the-most-wanted-edp-intense",
  ],
};
