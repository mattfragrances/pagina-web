// Cálculo de disponibilidad de cada decant a partir de los ml que quedan (stock.js).
// Se usa en la tienda (app.js) y en el panel de inventario (inventario.html).
(function () {
  const MERMA = 0.05; // 5 % que se pierde al llenar (igual que en tu Excel)
  const mlPara = (size) => Number(size) * (1 + MERMA);

  function estado(ml, botellaMl) {
    if (ml === null || ml === undefined || ml === "" || isNaN(ml)) return null;
    ml = Math.max(0, Number(ml));
    const de5 = Math.floor(ml / mlPara(5));
    let nivel, etiqueta;
    if (ml < mlPara(3)) { nivel = "agotado"; etiqueta = "Agotado"; }
    else if (de5 <= 2) { nivel = "ultimos"; etiqueta = "Últimos decants"; }
    else if (ml < Math.max(30, botellaMl * 0.25)) { nivel = "pocos"; etiqueta = "Quedan pocos"; }
    else { nivel = "ok"; etiqueta = "Disponible"; }
    return {
      ml,
      pct: botellaMl ? Math.min(100, Math.round((ml / botellaMl) * 100)) : null,
      nivel,
      etiqueta,
      alcanza: { 3: Math.floor(ml / mlPara(3)), 5: de5, 10: Math.floor(ml / mlPara(10)) },
      // Recomendación de refill: cuando queda menos de 25 % de la botella o menos de 30 ml
      refill: ml < Math.max(30, botellaMl * 0.25),
    };
  }
  window.ESTADO = { estado, mlPara, MERMA };
})();
