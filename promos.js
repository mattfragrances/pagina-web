// ====== PROMOCIONES, KITS Y NOVEDADES (cámbialos aquí) ======
// OJO: los valores de abajo son de EJEMPLO. Confírmalos antes de publicar.
window.PROMOS = {
  // Barra delgada arriba de toda la página ("" para ocultarla)
  barra: "Envíos a todo México 🇲🇽 · Decants desde $60 · Envío gratis desde $499 esta semana",
  // Versión corta de la barra para celular (si está vacía, usa la de arriba)
  barraCorta: "🇲🇽 Envíos a todo México · Gratis desde $499",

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
  // tipo: "premio", "perfume", "tip", "dato" o "juego". link: a dónde lleva el botón (opcional).
  // Para verlo completo antes de tiempo, abre la página con ?adviento=prueba al final del link
  // (en modo prueba los premios no se guardan).
  //
  // PREMIOS ("premio"): el cliente lo guarda en "Tus premios" y lo aplica a su pedido.
  //   Reglas: 1 premio por pedido, no se juntan entre ellos, cada uno se usa una sola vez,
  //   aplican a decants sueltos y kits (no a botellas completas) y valen hasta la "vigencia".
  //   tipo "pct": % de descuento (valor 0.15 = 15 %)     tipo "monto": $ de descuento desde un mínimo
  //   tipo "perfume": % solo en ese perfume              tipo "regalo": decant de 3 ml de regalo desde un mínimo
  //   tipo "upgrade": un decant de 3 ml sube gratis a 5 ml (solo en decants de 3 ml de hasta "max3")
  //   tipo "combo": % de descuento + regalo desde un mínimo
  //   Todos están calculados para que sigas ganando aunque alguien los use todos (uno por pedido).
  adviento: {
    activo: true,
    anio: 2026,
    vigencia: "2027-01-06",
    dias: [
      { tipo: "premio", titulo: "Regalo de bienvenida", texto: "Para que empieces diciembre oliendo increíble.",
        premio: { tipo: "pct", valor: 0.15, codigo: "HOLA15", titulo: "15% en tu pedido de decants", detalle: "Sin mínimo de compra." } },
      { tipo: "perfume", titulo: "Perfume del día", perfume: "lattafa-khamrah", texto: "Huele a canela, dátiles y vainilla. Navidad en una botella.",
        premio: { tipo: "perfume", valor: 0.2, perfume: "lattafa-khamrah", codigo: "KHAMRAH20", titulo: "20% en Lattafa Khamrah", detalle: "En cualquier tamaño de decant." } },
      { tipo: "tip", titulo: "Regalo sin fallar", texto: "Si no conoces su gusto, regala 3 decants distintos: uno fresco, uno dulce y uno amaderado.", link: "#kits", boton: "Armar un kit" },
      { tipo: "premio", titulo: "Decant de regalo", texto: "Uno extra para descubrir algo nuevo.",
        premio: { tipo: "regalo", minimo: 400, regalo: "decant de 3 ml de Khamrah, Asad o 9PM (tú eliges)", codigo: "REGALO3ML", titulo: "Decant de 3 ml de regalo", detalle: "Khamrah, Asad o 9PM, tú eliges. En pedidos desde $400." } },
      { tipo: "perfume", titulo: "Perfume del día", perfume: "dior-sauvage-eau-de-parfum", texto: "Fresco, especiado y elegante. El que nunca falla.",
        premio: { tipo: "perfume", valor: 0.2, perfume: "dior-sauvage-eau-de-parfum", codigo: "SAUVAGE20", titulo: "20% en Dior Sauvage EDP", detalle: "En cualquier tamaño de decant." } },
      { tipo: "dato", titulo: "¿Sabías que…?", texto: "Las notas de salida duran 15 a 30 minutos; las de fondo se quedan horas en tu piel." },
      { tipo: "premio", titulo: "Descuento directo", texto: "Para ese pedido que ya traías en mente.",
        premio: { tipo: "monto", valor: 50, minimo: 350, codigo: "MENOS50", titulo: "$50 de descuento", detalle: "En pedidos de decants desde $350." } },
      { tipo: "perfume", titulo: "Perfume del día", perfume: "rasasi-hawas-atlantis", texto: "Acuático y frutal, para los que extrañan el mar.",
        premio: { tipo: "perfume", valor: 0.2, perfume: "rasasi-hawas-atlantis", codigo: "ATLANTIS20", titulo: "20% en Hawas Atlantis", detalle: "En cualquier tamaño de decant." } },
      { tipo: "juego", titulo: "¿No sabes cuál?", texto: "Toca la nota que te gusta en la rueda y te muestro los perfumes.", link: "#notas", boton: "Ir a la rueda" },
      { tipo: "premio", titulo: "Más perfume, mismo precio", texto: "Pide uno de 3 ml y te lo mandamos de 5 ml.",
        premio: { tipo: "upgrade", max3: 100, codigo: "SUBE5ML", titulo: "De 3 ml a 5 ml gratis", detalle: "En un decant de 3 ml de hasta $100." } },
      { tipo: "tip", titulo: "Cuida tus perfumes", texto: "Guárdalos lejos del sol y del baño: el calor y la humedad los echan a perder." },
      { tipo: "perfume", titulo: "Perfume del día", perfume: "lattafa-asad-bourbon", texto: "Vainilla bourbon y cacao, perfecto para las posadas.",
        premio: { tipo: "perfume", valor: 0.2, perfume: "lattafa-asad-bourbon", codigo: "BOURBON20", titulo: "20% en Asad Bourbon", detalle: "En cualquier tamaño de decant." } },
      { tipo: "premio", titulo: "Para las posadas", texto: "Un descuento para lo que se te antoje.",
        premio: { tipo: "pct", valor: 0.1, codigo: "POSADA10", titulo: "10% en tu pedido de decants", detalle: "Sin mínimo de compra." } },
      { tipo: "perfume", titulo: "Perfume del día", perfume: "jean-paul-gaultier-le-male-elixir", texto: "Miel, tabaco y vainilla. Para la cena de Navidad.",
        premio: { tipo: "perfume", valor: 0.2, perfume: "jean-paul-gaultier-le-male-elixir", codigo: "ELIXIR20", titulo: "20% en Le Male Elixir", detalle: "En cualquier tamaño de decant." } },
      { tipo: "juego", titulo: "Descubre tu perfume", texto: "Responde 5 preguntas y te digo cuál va contigo.", link: "#quiz", boton: "Hacer el test" },
      { tipo: "premio", titulo: "Descuento grande", texto: "Para surtirte (o surtir los regalos).",
        premio: { tipo: "monto", valor: 100, minimo: 600, codigo: "MENOS100", titulo: "$100 de descuento", detalle: "En pedidos de decants desde $600." } },
      { tipo: "perfume", titulo: "Perfume del día", perfume: "french-avenue-royal-blend", texto: "Coñac, canela y ciruela. Huele a brindis.",
        premio: { tipo: "perfume", valor: 0.2, perfume: "french-avenue-royal-blend", codigo: "ROYAL20", titulo: "20% en Royal Blend", detalle: "En cualquier tamaño de decant." } },
      { tipo: "dato", titulo: "¿Sabías que…?", texto: "Un decant de 10 ml rinde unas 150 atomizaciones: más de un mes de uso diario." },
      { tipo: "premio", titulo: "Otro decant de regalo", texto: "Tres árabes que encantan, uno va por nuestra cuenta.",
        premio: { tipo: "regalo", minimo: 400, regalo: "decant de 3 ml de Ramz, Stallion 53 o Fakhar Black (tú eliges)", codigo: "REGALO3ML-2", titulo: "Decant de 3 ml de regalo", detalle: "Ramz, Stallion 53 o Fakhar Black. En pedidos desde $400." } },
      { tipo: "perfume", titulo: "Perfume del día", perfume: "parfums-de-marly-layton", texto: "Manzana, lavanda y vainilla. Elegancia pura.",
        premio: { tipo: "perfume", valor: 0.2, perfume: "parfums-de-marly-layton", codigo: "LAYTON20", titulo: "20% en Layton", detalle: "En cualquier tamaño de decant." } },
      { tipo: "tip", titulo: "Pide con tiempo", texto: "Haz tu pedido ya para que llegue antes del 24.", link: "#decants", boton: "Ver decants" },
      { tipo: "premio", titulo: "Recta final", texto: "Para los regalos de último momento.",
        premio: { tipo: "pct", valor: 0.12, codigo: "NAVIDAD12", titulo: "12% en tu pedido de decants", detalle: "Sin mínimo de compra." } },
      { tipo: "perfume", titulo: "Perfume del día", perfume: "khadlaj-vanilla-dunes", texto: "Vainilla, canela y praliné. Abrazo en una botella.",
        premio: { tipo: "perfume", valor: 0.2, perfume: "khadlaj-vanilla-dunes", codigo: "VAINILLA20", titulo: "20% en Vanilla Dunes", detalle: "En cualquier tamaño de decant." } },
      { tipo: "premio", titulo: "¡Feliz Nochebuena!", texto: "Gracias por estar aquí este diciembre. Que tu Navidad huela increíble.",
        premio: { tipo: "combo", valor: 0.15, minimo: 400, regalo: "decant de 3 ml de Khamrah, Asad o 9PM (tú eliges)", codigo: "NOCHEBUENA", titulo: "15% + decant de 3 ml de regalo", detalle: "En pedidos desde $400. El regalo: Khamrah, Asad o 9PM." } },
    ],
  },

  // ====== MATT ======
  // Tu TikTok y tus favoritos con tu reseña corta (salen con la etiqueta "Favorito de Matt").
  matt: {
    tiktok: "matt_fragrances",
    favoritos: [
      { id: "giorgio-armani-power-of-you", opinion: "Maracuyá con vainilla: dulce pero fresquito. De esos que hacen que te pregunten qué perfume traes." },
      { id: "rasasi-hawas-sapphire", opinion: "Grosella y guayaba súper jugosas. Fresco, juvenil y aguanta bien todo el día de escuela." },
      { id: "maison-margiela-replica-bubble-bath", opinion: "Literal huele a recién bañado: jabón y almizcle limpio. Para cuando solo quieres oler limpio y suavecito." },
      { id: "louis-vuitton-pacific-chill", opinion: "Como limonada con menta y fruta. De mis frescos favoritos, perfecto para el calor." },
      { id: "rayhaan-pacific-aloha", opinion: "Sandía y melón con coco: vacaciones en la playa en un spray. Si te gusta Wavechild, este te va a encantar." },
      { id: "rayhaan-aquatica", opinion: "Lima con leche de coco y un toque de ron, tipo piña colada fresquita. Barato y súper agradable." },
      { id: "armaf-odyssey-limoni", opinion: "Pensé que iba a oler solo a limón y me sorprendió: huele a una naranja súper jugosa y cítrica. Ideal para el calor." },
      { id: "khadlaj-vanilla-dunes", opinion: "Este dura muchísimo, me lo pongo en la mañana y en la noche todavía me huele. Rico, calientito y perfecto para el frío." },
      { id: "french-avenue-aether-extrait", opinion: "Manzana verde que huele a shampoo súper limpio. Facilísimo de gustar: si quieres cumplidos, es este." },
      { id: "gulf-orchid-mango-ice", opinion: "Mango helado con un toque de caramelo. Frutal, divertido y le gusta a casi todos." },
    ],
  },

  // Recién llegados: ids de catalogo.js (salen con la etiqueta "Nuevo")
  nuevos: [
    "rasasi-hawas-atlantis", "jean-paul-gaultier-le-beau-le-parfum", "carolina-herrera-bad-boy-cobalt-elixir",
    "valentino-uomo-born-in-roma-purple-melancholia", "lattafa-asad-elixir", "gulf-orchid-mango-ice",
    "mast-rome-uomo", "rasasi-hawas-verde", "lattafa-opulent-dubai", "azzaro-the-most-wanted-edp-intense",
  ],
};
