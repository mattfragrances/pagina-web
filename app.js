(() => {
  const ALL = window.PERFUMES || [];
  const CFG = window.CONFIG || {};
  const TIENDA = CFG.tienda || { modo: "normal", mensaje: "" };
  const SIZES = ["3", "5", "10"];
  const STOCKML = (window.STOCK && window.STOCK.ml) || {};
  const EST = window.ESTADO;
  const stockOf = (p) => (p && p.decant && EST ? EST.estado(STOCKML[p.id], p.ml) : null);
  const sizeOk = (p, s) => { const st = stockOf(p); return !st || st.ml >= EST.mlPara(s); };
  const agotado = (p) => { const st = stockOf(p); return !!st && st.nivel === "agotado"; };
  const stockPill = (p) => { const st = stockOf(p); return st && st.nivel !== "ok" ? `<span class="stock-pill s-${st.nivel}">${st.etiqueta}</span>` : ""; };
  const PAGE = 12;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const money = (n) => "$" + n.toLocaleString("es-MX");
  const byId = Object.fromEntries(ALL.map((p) => [p.id, p]));
  const DECANTS = ALL.filter((p) => p.decant);
  // Botellas completas: por ahora solo las que ya tienen foto real (las demás se agregan cuando llegue su foto)
  const COMPLETOS = ALL.filter((p) => (window.FOTOS || []).includes(p.id));
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const smooth = reduceMotion ? "auto" : "smooth";
  const FAMILIAS = { fresco: "Fresco", dulce: "Dulce", amaderado: "Amaderado", especiado: "Especiado", floral: "Floral" };
  const GENEROS = { H: "Hombre", M: "Mujer", U: "Unisex" };
  const TIPOS = { disenador: "Diseñador", arabe: "Árabe", nicho: "Nicho" };
  // Rangos de precio del filtro (precio del decant de 5 ml)
  const PRECIOS = [["", "Todos"], ["0-100", "Hasta $100"], ["101-150", "$110 a $150"], ["151-250", "$160 a $250"], ["251-99999", "Más de $250"]];
  const TIPO_ORDEN = { disenador: 0, arabe: 1, nicho: 2 };
  const PROMOS = window.PROMOS || {};
  const NEW = new Set(PROMOS.nuevos || []);
  const BEST = (PROMOS.masVendidos || []).filter((id) => byId[id]);
  const bestRank = Object.fromEntries(BEST.map((id, k) => [id, k + 1]));
  const badge = (p) => bestRank[p.id] ? `<span class="sticker top">#${bestRank[p.id]}<small>Top</small></span>`
    : NEW.has(p.id) ? '<span class="sticker">Nuevo</span>' : `<span class="gender">${GENEROS[p.genero]}</span>`;
  const KIT_DESC = PROMOS.descuentoKit || 0;
  // Favoritos y reseñas de Matt
  const MATT = PROMOS.matt || {};
  const MATT_OP = Object.fromEntries((MATT.favoritos || []).filter((f) => byId[f.id]).map((f) => [f.id, f.opinion]));
  const TT_URL = MATT.tiktok ? `https://www.tiktok.com/@${MATT.tiktok.replace(/^@/, "")}` : "";
  const mattTag = (p) => (MATT_OP[p.id] ? '<span class="matt-tag"><img src="img/matt/avatar.webp" alt="" width="18" height="18">Favorito de Matt</span>' : "");
  function opinionMatt(p) {
    const txt = MATT_OP[p.id] || (window.OPINIONES || {})[p.id];
    if (!txt) return "";
    return `<div class="pm-matt">
      <img src="img/matt/avatar.webp" alt="Matt" width="44" height="44">
      <div><b>La opinión de Matt</b><p>“${txt}”</p>${TT_URL ? `<a href="${TT_URL}" target="_blank" rel="noopener">Más reseñas en mi TikTok →</a>` : ""}</div>
    </div>`;
  }
  let advRoute = null; // abre/cierra la página del calendario (se define en la sección del calendario)

  /* ================= Premios del calendario de adviento ================= */
  // Reglas: 1 premio por pedido, no se juntan, cada uno se usa una vez, solo en decants y kits, hasta la vigencia.
  const ADV = PROMOS.adviento || {};
  const PRUEBA_ADV = new URLSearchParams(location.search).get("adviento") === "prueba";
  const VIGENCIA = ADV.vigencia ? new Date(ADV.vigencia + "T23:59:59") : null;
  const cupVigente = () => !VIGENCIA || new Date() <= VIGENCIA;
  const fechaVig = VIGENCIA ? VIGENCIA.toLocaleDateString("es-MX", { day: "numeric", month: "long" }) : "";
  const REGLAS = `1 premio por pedido · no se juntan entre ellos · cada uno se usa una vez${fechaVig ? ` · válidos hasta el ${fechaVig}` : ""}`;
  const premioDe = (d) => (ADV.dias && ADV.dias[d - 1] && ADV.dias[d - 1].premio) || null;
  let CUP = { ganados: [], usados: [], activo: null };
  try { if (!PRUEBA_ADV) CUP = { ...CUP, ...JSON.parse(localStorage.getItem("mf-cupones") || "{}") }; } catch {}
  const saveCup = () => { if (PRUEBA_ADV) return; try { localStorage.setItem("mf-cupones", JSON.stringify(CUP)); } catch {} };
  const disponiblesCup = () => (ADV.activo && cupVigente() ? CUP.ganados.filter((d) => !CUP.usados.includes(d)) : []);
  function ganarPremio(d) {
    if (!premioDe(d) || CUP.ganados.includes(d)) return;
    CUP.ganados.push(d);
    CUP.ganados.sort((x, y) => x - y);
    saveCup();
    renderWallet();
  }
  function usarPremio(d) {
    if (CUP.usados.includes(d)) return toast("Ese premio ya lo usaste");
    if (!cupVigente()) return toast("Los premios ya vencieron");
    const antes = CUP.activo;
    CUP.activo = d;
    saveCup();
    renderCart();
    renderWallet();
    toast(antes && antes !== d ? "Cambiaste de premio: solo se usa 1 por pedido" : "Premio aplicado a tu pedido");
  }
  function quitarPremio() {
    CUP.activo = null;
    saveCup();
    renderCart();
    renderWallet();
  }
  // Calcula el premio activo sobre el pedido: { d, pr, desc, nota, falta }
  function calcPremio(rows) {
    if (!ADV.activo || !CUP.activo || !cupVigente()) return null;
    const d = CUP.activo;
    if (!premioDe(d) || CUP.usados.includes(d)) return null;
    const r = window.PEDIDO.premio(rows.map(({ i }) => i), d);
    return r ? { d, ...r } : null;
  }
  // "Tus premios": el cuadro que llena el espacio de abajo del calendario
  function renderWallet() {
    const boxes = $$(".adv-wallet");
    if (!boxes.length) return;
    const total = (ADV.dias || []).filter((x) => x.premio).length;
    const items = CUP.ganados.map((d) => {
      const pr = premioDe(d);
      if (!pr) return "";
      const estado = CUP.usados.includes(d) ? "usado" : CUP.activo === d ? "activo" : cupVigente() ? "libre" : "vencido";
      const accion = { usado: "<em>Usado</em>", activo: '<em class="on">En tu pedido ✓</em>', vencido: "<em>Vencido</em>", libre: `<button type="button" data-aw-use="${d}">Usar</button>` }[estado];
      return `<li class="aw-item is-${estado}"><span class="aw-day">${d}</span><span class="aw-t"><b>${pr.titulo}</b><small>${pr.codigo}</small></span>${accion}</li>`;
    }).join("");
    const html = `
      <div class="aw-head"><span class="aw-gift"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="9" width="18" height="12" rx="2"/><path d="M3 13h18M12 9v12M12 9c-2-5-7-5-6-1 1 2 6 1 6 1Zm0 0c2-5 7-5 6-1-1 2-6 1-6 1Z"/></svg></span><div><b>Tus premios</b><small>${CUP.ganados.length} de ${total} descubiertos${PRUEBA_ADV ? " · modo prueba" : ""}</small></div></div>
      ${items ? `<ul class="aw-list">${items}</ul>` : `<p class="aw-empty">Abre tus casillas: hay <b>descuentos</b>, <b>decants de regalo</b> y sorpresas. Se guardan aquí para usarlos en tus pedidos.</p>`}
      <p class="aw-rules">${REGLAS}</p>
      <span class="aw-snow" aria-hidden="true">✦ ❄ ✦</span>`;
    boxes.forEach((b) => (b.innerHTML = html));
  }
  document.addEventListener("click", (e) => {
    const u = e.target.closest("[data-aw-use]");
    if (u) return usarPremio(+u.dataset.awUse);
    if (e.target.closest("[data-aw-quit]")) return quitarPremio();
    const s = e.target.closest("[data-aw-pick]");
    if (s) { const box = $("#cuponList"); if (box) box.hidden = !box.hidden; }
  });

  /* ================= Modo claro / oscuro ================= */
  const root = document.documentElement;
  const isDark = () => (root.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")) === "dark";
  function syncThemeBtn() {
    $("#themeBtn").setAttribute("aria-label", isDark() ? "Cambiar a modo claro" : "Cambiar a modo oscuro");
  }
  $("#themeBtn").addEventListener("click", () => {
    const next = isDark() ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("mf-theme", next); } catch {}
    syncThemeBtn();
  });
  syncThemeBtn();

  /* ================= Ilustraciones ================= */
  function shade(hex, amt) {
    let h = hex.replace("#", "");
    if (h.length === 3) h = h.split("").map((c) => c + c).join("");
    const n = parseInt(h, 16);
    const f = (v) => Math.max(0, Math.min(255, Math.round(v + amt * 255)));
    return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
  }


  // Fotos reales: si el perfume está en fotos.js se usa su foto; si no, una etiqueta con sus iniciales (nunca un dibujo).
  const FOTOS = new Set(window.FOTOS || []);
  const fotoSrc = (p, big) => `img/botellas/${big ? "" : "sm/"}${p.id}.webp`;
  const escX = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  function iniciales(m) {
    const w = m.replace(/[^\p{L}\d\s]/gu, " ").split(/\s+/).filter((x) => x && !/^(de|of|the|la|le|el)$/i.test(x));
    return (w.length > 1 ? w[0][0] + w[1][0] : (w[0] || "?").slice(0, 2)).toUpperCase();
  }
  function bottleSVG(p, cls = "bottle", big = false, eager = false) {
    if (FOTOS.has(p.id)) return `<img class="${cls} photo" src="${fotoSrc(p, big)}" alt="${escX(p.marca + " " + p.nombre)}" decoding="async" draggable="false"${big || eager ? "" : ' loading="lazy"'}>`;
    const marca = escX(p.marca.toUpperCase()), largo = p.marca.length > 13;
    return `<svg class="${cls} ph" viewBox="0 0 120 210" role="img" aria-label="${escX(p.marca + " " + p.nombre)} (foto próximamente)">
      <rect class="ph-card" x="8" y="22" width="104" height="176" rx="18"/>
      <rect class="ph-line" x="18" y="32" width="84" height="156" rx="12"/>
      <text class="ph-mono" x="60" y="112" text-anchor="middle">${iniciales(p.marca)}</text>
      <text class="ph-brand" x="60" y="146" text-anchor="middle"${largo ? ' textLength="80" lengthAdjust="spacingAndGlyphs"' : ""}>${marca}</text>
      <text class="ph-note" x="60" y="174" text-anchor="middle">foto próximamente</text>
    </svg>`;
  }
  // Decant real (foto) con el líquido pintado del color de cada perfume.
  // VIAL: proporción de altura de cada tamaño y zona del líquido (en % de la foto).
  const VIAL = {"3": {"r": 0.518, "l": 10.58, "t": 51.0, "w": 78.85, "h": 45.27}, "5": {"r": 0.6572, "l": 12.26, "t": 39.41, "w": 77.36, "h": 57.65}, "10": {"r": 1.0, "l": 10.58, "t": 26.42, "w": 76.92, "h": 71.91}};
  // Color del perfume dentro del decant. Los frescos/cítricos son casi transparentes (como en la realidad);
  // los demás van de amarillo pálido a ámbar según su familia, con un toque del color de su botella.
  // Para un color exacto, agrega "jugo": "#xxxxxx" (y opcional "jugoOp": 0.5) al perfume en catalogo.js.
  const JUGO_FAMILIA = {
    fresco: ["#f7f2df", 0.38], floral: ["#f6e4d6", 0.5], amaderado: ["#e2bd84", 0.72],
    dulce: ["#dba35a", 0.8], especiado: ["#d6904a", 0.8],
  };
  function hexToRgb(hex) {
    let h = hex.replace("#", "");
    if (h.length === 3) h = h.split("").map((c) => c + c).join("");
    const n = parseInt(h, 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
  }
  function juice(p) {
    const [base, op] = JUGO_FAMILIA[p.familia] || JUGO_FAMILIA.fresco;
    if (p.jugo) return [p.jugo, p.jugoOp ?? 0.85];
    if (p.familia === "fresco" || p.familia === "floral") return [base, op];
    const [r, g, b] = hexToRgb(p.liquido), [br, bg, bb] = hexToRgb(base);
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    const k = lum < 70 ? 0 : 0.22; // botellas oscuras: solo el color de la familia
    return [`rgb(${Math.round(r * k + br * (1 - k))},${Math.round(g * k + bg * (1 - k))},${Math.round(b * k + bb * (1 - k))})`, op];
  }
  function decantSVG(p, size) {
    const g = VIAL[size] || VIAL["5"];
    const top = g.t + g.h * 0.05, h = g.h * 0.95;
    return `<span class="decant" data-size="${size}" role="img" aria-label="Decant de ${size} ml">
      <span class="vial" style="height:${(g.r * 100).toFixed(2)}%">
        <span class="liq" style="--juice:${juice(p)[0]};--liq-op:${juice(p)[1]};left:${g.l}%;top:${top.toFixed(2)}%;width:${g.w}%;height:${h.toFixed(2)}%"></span>
        <img src="img/decants/${size}ml.webp" alt="" draggable="false">
        <span class="shine"></span>
      </span>
    </span>`;
  }


  /* ================= Tarjetas ================= */
  const selected = {}; // id -> tamaño de decant elegido
  const famTag = (p) => `<span class="fam fam-${p.familia}">${FAMILIAS[p.familia]}</span>`;

  const RELOJ = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
  const duraTxt = (p) => p.duracion ? `${p.duracion[0]}–${p.duracion[1]} h` : "";
  const duraHTML = (p) => p.duracion ? `<p class="dura" title="Duración aproximada según usuarios">${RELOJ}<span>${duraTxt(p)}</span><i class="estela e-${p.estela}">estela ${p.estela}</i></p>` : "";
  function duraBar(p) {
    if (!p.duracion) return "";
    const [mn, mx] = p.duracion, MAX = 12;
    const lvl = { suave: 1, moderada: 2, fuerte: 3 }[p.estela] || 2;
    return `<div class="pm-dura">
      <div class="pm-dura-top"><b>Duración aprox.</b><span>${mn}–${mx} horas</span></div>
      <div class="dbar" style="--a:${(mn / MAX) * 100}%;--b:${(mx / MAX) * 100}%"><i></i><span>0 h</span><span>6 h</span><span>12 h</span></div>
      <div class="pm-dura-top"><b>Estela</b><span class="dots l${lvl}"><i></i><i></i><i></i></span><em>${p.estela}</em></div>
      <p class="pm-dura-note">Aproximado según experiencias de usuarios. Cambia con tu piel, el clima y cuánto te pongas.</p>
    </div>`;
  }
  function notesHTML(p) {
    if (!p.acorde && !p.notas) return "";
    const parts = (p.notas || "").split(";").map((s) => s.trim()).filter(Boolean);
    const labels = parts.length === 3 ? ["Salida", "Corazón", "Fondo"] : parts.length === 2 ? ["Salida", "Fondo"] : [""];
    const rows = parts.map((t, k) => `<li>${labels[k] ? `<b>${labels[k]}</b>` : ""}${t}</li>`).join("");
    return `${p.acorde ? `<p class="acorde">${p.acorde}</p>` : ""}${duraHTML(p)}${rows ? `<div class="notas"><ul>${rows}</ul><button class="notas-more" type="button">Ver notas</button></div>` : ""}`;
  }
  let FAVS = new Set();
  try { FAVS = new Set(JSON.parse(localStorage.getItem("mf-favs") || "[]")); } catch {}
  const saveFavs = () => { try { localStorage.setItem("mf-favs", JSON.stringify([...FAVS])); } catch {} };
  const favBtn = (p) => `<button class="fav${FAVS.has(p.id) ? " on" : ""}" data-fav="${p.id}" aria-pressed="${FAVS.has(p.id)}" aria-label="Guardar ${p.nombre} en favoritos"><svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 7.9 3.6 4.5 7 4.5c2.1 0 3.5 1.2 5 3 1.5-1.8 2.9-3 5-3 3.4 0 5.6 3.4 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2Z"/></svg></button>`;
  let CMP = [];
  const cmpBtn = (p) => p.decant ? `<button class="cmp${CMP.includes(p.id) ? " on" : ""}" data-cmp="${p.id}" aria-pressed="${CMP.includes(p.id)}" aria-label="Comparar ${p.nombre}" title="Comparar"><svg viewBox="0 0 24 24"><path d="M7 4v16M17 4v16M3 8h8M13 16h8"/></svg></button>` : "";
  const tilt = (id) => { let h = 0; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) | 0; return ((Math.abs(h) % 9) - 4) * 0.8; };
  function rowHTML(p, i = 0) {
    return `<article class="card card-row reveal" style="--d:${(i % 6) * 40}ms;--tint:${p.liquido}" data-id="${p.id}" data-mode="completo">
      <div class="row-thumb">${bottleSVG(p)}</div>
      <div class="row-main">
        <span class="brand">${p.marca}</span>
        <h3 class="name">${p.nombre}</h3>
        <p class="row-sub">${p.acorde ? `${p.acorde} · ` : ""}${GENEROS[p.genero]} · ${p.ml} ml</p>
      </div>
      <div class="row-act">
        ${p.precio ? `<b class="row-price">${money(p.precio)}</b>` : ""}
        <button class="btn ${p.precio ? "" : "btn-line"} add" data-add>${p.precio ? "Agregar" : "Preguntar precio"}</button>
        ${p.decant ? `<button class="link" data-try>o pruébalo desde ${money(p.decant["3"])}</button>` : ""}
      </div>
      ${favBtn(p)}
    </article>`;
  }
  // Tarjeta compacta (página "Todos los decants", 3 columnas en celular)
  function miniHTML(p, i = 0, mode = "decant") {
    if (mode === "completo") {
      return `<article class="card card-mini card-mini-full reveal" style="--d:${(i % 6) * 40}ms;--tint:${p.liquido}" data-id="${p.id}" data-mode="completo">
      <div class="visual">${favBtn(p)}${bottleSVG(p)}</div>
      <div class="mini-body">
        <span class="brand">${p.marca}</span>
        <h3 class="name">${p.nombre}</h3>
        <p class="mini-price">${p.precio ? `<b>${money(p.precio)}</b>` : `Botella ${p.ml} ml`}</p>
        <button class="btn ${p.precio ? "" : "btn-line "}mini-add" data-add>${p.precio ? "Agregar" : "Preguntar precio"}</button>
      </div>
    </article>`;
    }
    const sold = agotado(p);
    return `<article class="card card-mini reveal${sold ? " is-sold" : ""}" style="--d:${(i % 6) * 40}ms;--tint:${p.liquido}" data-id="${p.id}" data-mode="decant">
      <div class="visual">${favBtn(p)}${badge(p)}${bottleSVG(p)}${decantSVG(p, "5")}</div>
      <div class="mini-body">
        <span class="brand">${p.marca}</span>
        <h3 class="name">${p.nombre}</h3>
        <p class="mini-price">desde <b>${money(p.decant["3"])}</b></p>
        ${sold ? `<button class="btn btn-line mini-add" data-notify>Avísame</button>` : `<button class="btn mini-add" data-open>Ver tamaños</button>`}
      </div>
    </article>`;
  }
  function cardHTML(p, mode, i = 0) {
    const head = `<div class="meta"><span class="brand">${p.marca}</span>${famTag(p)}</div><h3 class="name">${p.nombre}</h3>${p.acorde ? `<p class="acorde">${p.acorde}</p>` : ""}${duraHTML(p)}`;
    const style = `--d:${(i % 4) * 70}ms;--tint:${p.liquido}`;
    if (mode === "decant") {
      let size = selected[p.id] || "5";
      if (!sizeOk(p, size)) size = SIZES.find((s) => sizeOk(p, s)) || size;
      const sold = agotado(p);
      return `<article class="card card-decant reveal${sold ? " is-sold" : ""}" style="${style};--tilt:${tilt(p.id)}deg" data-id="${p.id}" data-mode="decant">
        <div class="visual">
          <span class="kind">Decant</span>${mattTag(p)}
          ${favBtn(p)}${cmpBtn(p)}<span class="glare"></span>
          ${badge(p)}
          ${bottleSVG(p)}
          ${decantSVG(p, size)}
        </div>
        <div class="body">
          <div>${head}${stockPill(p)}</div>
          <div class="sizes" role="group" aria-label="Tamaño del decant">
            ${SIZES.map((s) => `<button class="size${s === size ? " active" : ""}" data-size="${s}"${sizeOk(p, s) ? "" : " disabled title=\"Ya no alcanza para este tamaño\""}><small>${s} ml</small><b>${money(p.decant[s])}</b></button>`).join("")}
          </div>
          ${sold ? `<button class="btn btn-line add" data-notify>Agotado · Avísame</button>` : `<button class="btn add" data-add>Agregar · ${money(p.decant[size])}</button>`}
        </div>
      </article>`;
    }
    const tryDecant = p.decant
      ? `<button class="link" data-try>¿Primero probarlo? Decant desde ${money(p.decant["3"])}</button>`
      : "";
    return `<article class="card card-full reveal" style="${style}" data-id="${p.id}" data-mode="completo">
      <div class="visual">
        <span class="kind">Botella ${p.ml} ml</span>
        ${favBtn(p)}${cmpBtn(p)}<span class="glare"></span>
        ${badge(p)}
        ${bottleSVG(p)}
      </div>
      <div class="body">
        <div>${head}<p class="sub">${TIPOS[p.tipo]} · Bajo pedido</p></div>
        <div class="full-foot">
          ${p.precio ? `<div class="price">${money(p.precio)}</div>` : ""}
          <button class="btn add ${p.precio ? "" : "btn-line"}" data-add>${p.precio ? "Agregar" : "Preguntar precio"}</button>
          ${tryDecant}
        </div>
      </div>
    </article>`;
  }

  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      }), { rootMargin: "0px 0px -40px 0px" })
    : null;
  function observe(scope = document) {
    $$(".reveal:not(.in)", scope).forEach((el) => (io && !reduceMotion ? io.observe(el) : el.classList.add("in")));
  }

  /* ================= Catálogos (uno por sección) ================= */
  const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

  function makeCatalog(el) {
    const mode = el.dataset.mode;
    const full = "full" in el.dataset, preview = "preview" in el.dataset;
    const pool = mode === "decant" ? DECANTS : COMPLETOS;
    const movil = matchMedia("(max-width: 760px)").matches;
    const PG = full ? Infinity : preview ? (mode === "completo" ? (movil ? 6 : 8) : (movil ? 5 : 7)) : mode === "completo" ? (movil ? 8 : 16) : (movil ? 8 : PAGE);
    const st = { q: "", brand: "", fam: "", g: "", sort: "recomendados", limit: PG, fav: false, precio: "", tipo: "", dura: false };
    const priceOf = (p) => (mode === "decant" ? p.decant["5"] : p.precio ?? Infinity);
    const brands = [...new Set(pool.map((p) => p.marca))].sort((a, b) => a.localeCompare(b, "es"));
    // "Recomendados": mezcla marcas para que no salgan seguidas
    const rank = {}, seen = {};
    pool.forEach((p) => { rank[p.id] = seen[p.marca] = (seen[p.marca] ?? -1) + 1; });
    const NUEVOS = PROMOS.nuevos || [];
    const grupo = (p) => (NEW.has(p.id) ? 0 : bestRank[p.id] ? 1 : 2);
    const subOrden = (p) => (NEW.has(p.id) ? NUEVOS.indexOf(p.id) : bestRank[p.id] || 0);

    el.innerHTML = `
      ${mode === "decant" ? `<button class="surprise-big" data-surprise type="button">
        <span class="sb-ico"><svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="3" width="26" height="26" rx="7"/><circle cx="10" cy="10" r="2.3"/><circle cx="22" cy="10" r="2.3"/><circle cx="16" cy="16" r="2.3"/><circle cx="10" cy="22" r="2.3"/><circle cx="22" cy="22" r="2.3"/></svg></span>
        <span class="sb-txt"><b>Sorpréndeme</b><small>¿No sabes cuál? Te elijo un decant al azar</small></span>
        <span class="sb-go" aria-hidden="true">→</span>
      </button>` : ""}
      <div class="controls">
        <label class="search">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m20 20-4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
          <input type="search" data-f="q" placeholder="${mode === "decant" ? "Buscar decant o marca" : "Buscar botella o marca"}" aria-label="Buscar">
        </label>
        <select data-f="brand" aria-label="Marca"><option value="">Todas las marcas</option>${brands.map((b) => `<option>${b}</option>`).join("")}</select>
        <select data-f="sort" aria-label="Ordenar">
          <option value="recomendados">Recomendados</option>
          ${mode === "decant" ? '<option value="precio-asc">Menor precio</option><option value="precio-desc">Mayor precio</option>' : ""}
          ${mode === "decant" ? '<option value="duracion">Más duración</option>' : ""}
          <option value="nombre">A – Z</option>
        </select>
      </div>
      <div class="chip-rows">
        ${mode === "decant" ? "" : '<button class="chip chip-surprise" data-surprise>✦ Sorpréndeme</button>'}
        <button class="chip chip-fav" data-favfilter aria-pressed="false"><svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 7.9 3.6 4.5 7 4.5c2.1 0 3.5 1.2 5 3 1.5-1.8 2.9-3 5-3 3.4 0 5.6 3.4 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2Z"/></svg>Mis favoritos <span class="fav-n"></span></button>
        <div class="chips" data-f="g" role="group" aria-label="Para quién">
          ${[["", "Todos"], ["H", "Hombre"], ["M", "Mujer"], ["U", "Unisex"]].map(([v, t]) => `<button class="chip${v ? "" : " active"}" data-v="${v}">${t}</button>`).join("")}
        </div>
        <div class="chips" data-f="fam" role="group" aria-label="Aroma">
          <button class="chip active" data-v="">Todos los aromas</button>
          ${Object.entries(FAMILIAS).map(([v, t]) => `<button class="chip" data-v="${v}"><i class="dot fam-${v}"></i>${t}</button>`).join("")}
        </div>
        <button class="chip chip-more" data-morefilters type="button" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>Más filtros <span class="mf-n"></span></button>
        <div class="more-filters" hidden>
          ${mode === "decant" ? `<div class="mf-group"><span class="mf-label">Precio <small>(5 ml)</small></span>
            <div class="chips" data-f="precio" role="group" aria-label="Precio del decant de 5 ml">
              ${PRECIOS.map(([v, t]) => `<button class="chip${v ? "" : " active"}" data-v="${v}">${t}</button>`).join("")}
            </div></div>` : ""}
          <div class="mf-group"><span class="mf-label">Tipo</span>
            <div class="chips" data-f="tipo" role="group" aria-label="Tipo de perfume">
              <button class="chip active" data-v="">Todos</button>${Object.entries(TIPOS).filter(([v]) => pool.some((p) => p.tipo === v)).map(([v, t]) => `<button class="chip" data-v="${v}">${t}</button>`).join("")}
            </div></div>
          ${mode === "decant" ? `<div class="mf-group"><span class="mf-label">Duración</span>
            <div class="chips"><button class="chip" data-dura type="button" aria-pressed="false">⏱ Duran 8 h o más</button></div></div>` : ""}
          <button class="mf-clear" data-clearfilters type="button" hidden>Quitar todos los filtros</button>
        </div>
      </div>
      <p class="count small"></p>
      <div class="grid${full ? " mini" : mode === "completo" ? " list" : ""}"></div>
      <p class="empty" hidden>No encontramos ese perfume. Escríbenos y te lo buscamos.</p>
      <div class="more-wrap"><button class="btn ${preview ? "more-all" : "btn-line"} more" hidden></button></div>`;

    const grid = $(".grid", el), more = $(".more", el);

    function filtered() {
      const q = norm(st.q.trim());
      const list = pool.filter((p) =>
        (!q || norm(p.marca + " " + p.nombre).includes(q)) &&
        (!st.brand || p.marca === st.brand) &&
        (!st.fam || p.familia === st.fam) &&
        (!st.g || p.genero === st.g) &&
        (!st.fav || FAVS.has(p.id)) &&
        (!st.tipo || p.tipo === st.tipo) &&
        (!st.dura || (p.duracion && p.duracion[1] >= 8)) &&
        (!st.precio || (() => { const [mn, mx] = st.precio.split("-").map(Number), v = priceOf(p); return v >= mn && v <= mx; })())
      );
      const sorters = {
        // Primero lo nuevo, luego los más vendidos y después el resto (mezclando marcas para que no salga todo igual)
        recomendados: (a, b) => grupo(a) - grupo(b) || subOrden(a) - subOrden(b) || rank[a.id] - rank[b.id] || TIPO_ORDEN[a.tipo] - TIPO_ORDEN[b.tipo],
        "precio-asc": (a, b) => priceOf(a) - priceOf(b),
        "precio-desc": (a, b) => priceOf(b) - priceOf(a),
        nombre: (a, b) => (a.marca + a.nombre).localeCompare(b.marca + b.nombre, "es"),
        duracion: (a, b) => ((b.duracion || [0, 0])[1] - (a.duracion || [0, 0])[1]) || ((b.duracion || [0, 0])[0] - (a.duracion || [0, 0])[0]),
      };
      return list.sort(sorters[st.sort]);
    }

    function render(keep) {
      if (!keep) st.limit = PG;
      const list = filtered();
      const shown = list.slice(0, st.limit);
      const from = keep ? $$(".card", grid).length : 0;
      let html = shown.slice(from).map((p, i) => (full ? miniHTML(p, i, mode) : mode === "completo" ? rowHTML(p, i) : cardHTML(p, mode, i))).join("");
      const sinFiltros = !st.q && !st.brand && !st.fam && !st.g && !st.precio && !st.tipo && !st.dura && st.sort === "recomendados";
      syncMore();
      // Post-its al final del catálogo (no en medio, para que no parezcan anuncio)
      if (!keep && sinFiltros && mode === "decant") {
        html += full ? `<div class="tips-end">${TIPS.map(([, tip]) => tip).join("")}</div>` : TIPS[0][1];
      }
      if (keep) grid.insertAdjacentHTML("beforeend", html);
      else grid.innerHTML = html;
      $(".empty", el).hidden = list.length > 0;
      $(".count", el).textContent = `${list.length} perfume${list.length === 1 ? "" : "s"}${list.length > shown.length ? ` · mostrando ${shown.length}` : ""}`;
      more.hidden = list.length <= shown.length;
      more.textContent = preview ? `Ver todos ${mode === "completo" ? "los perfumes completos" : "los decants"} (${list.length}) →` : `Ver más (${list.length - shown.length})`;
      observe(grid);
    }

    $("[data-f=q]", el).addEventListener("input", (e) => { st.q = e.target.value; render(); });
    $("[data-f=brand]", el).addEventListener("change", (e) => { st.brand = e.target.value; render(); });
    $("[data-f=sort]", el).addEventListener("change", (e) => { st.sort = e.target.value; render(); });
    $$(".chips", el).forEach((group) => group.addEventListener("click", (e) => {
      const b = e.target.closest(".chip");
      if (!b) return;
      $$(".chip", group).forEach((c) => c.classList.toggle("active", c === b));
      st[group.dataset.f] = b.dataset.v;
      render();
    }));
    more.addEventListener("click", () => { if (preview) openAll({ ...st }, false, mode === "completo" ? "c" : "d"); else { st.limit += PG; render(true); } });
    $("[data-surprise]", el).addEventListener("click", () => {
      const list = filtered().filter((p) => p.decant && !agotado(p));
      const desc = [st.g && GENEROS[st.g].toLowerCase(), st.fam && FAMILIAS[st.fam].toLowerCase(), st.tipo && TIPOS[st.tipo].toLowerCase(), st.precio && (PRECIOS.find(([v]) => v === st.precio) || [])[1], st.dura && "de larga duración", st.brand, st.fav && "de tus favoritos"].filter(Boolean).join(" · ");
      surprise(list.length ? list : DECANTS.filter((p) => !agotado(p)), desc);
    });
    const favChip = $("[data-favfilter]", el);
    favChip.addEventListener("click", () => {
      st.fav = !st.fav;
      favChip.classList.toggle("active", st.fav);
      favChip.setAttribute("aria-pressed", String(st.fav));
      render();
    });

    // "Más filtros": precio, tipo y duración
    const moreBtn = $("[data-morefilters]", el), moreBox = $(".more-filters", el), duraChip = $("[data-dura]", el);
    function syncMore() {
      const n = (st.precio ? 1 : 0) + (st.tipo ? 1 : 0) + (st.dura ? 1 : 0);
      $(".mf-n", moreBtn).textContent = n ? `(${n})` : "";
      moreBtn.classList.toggle("active", n > 0);
      $("[data-clearfilters]", el).hidden = !(n || st.fam || st.g || st.brand || st.q || st.fav);
      if (duraChip) { duraChip.classList.toggle("active", st.dura); duraChip.setAttribute("aria-pressed", String(st.dura)); }
      $$(".chips", el).forEach((g) => g.dataset.f && $$(".chip", g).forEach((c) => c.classList.toggle("active", c.dataset.v === st[g.dataset.f])));
    }
    moreBtn.addEventListener("click", () => {
      moreBox.hidden = !moreBox.hidden;
      moreBtn.setAttribute("aria-expanded", String(!moreBox.hidden));
    });
    if (duraChip) duraChip.addEventListener("click", () => { st.dura = !st.dura; render(); });
    $("[data-clearfilters]", el).addEventListener("click", () => {
      Object.assign(st, { q: "", brand: "", fam: "", g: "", precio: "", tipo: "", dura: false, fav: false });
      $("[data-f=q]", el).value = ""; $("[data-f=brand]", el).value = "";
      favChip.classList.remove("active"); favChip.setAttribute("aria-pressed", "false");
      render();
    });

    render();
    return {
      refresh() { if (st.fav) render(); },
      search(q) { st.q = q; $("[data-f=q]", el).value = q; render(); },
      brand(b) { st.brand = b; $("[data-f=brand]", el).value = b; render(); },
      state: () => ({ ...st }),
      // Copia los filtros de la vista previa a la página completa
      apply(s) {
        ["q", "brand", "sort", "g", "fam", "fav", "precio", "tipo", "dura"].forEach((k) => (st[k] = s[k]));
        if (st.precio || st.tipo || st.dura) { moreBox.hidden = false; moreBtn.setAttribute("aria-expanded", "true"); }
        $("[data-f=q]", el).value = st.q;
        $("[data-f=brand]", el).value = st.brand;
        $("[data-f=sort]", el).value = st.sort;
        $$(".chips", el).forEach((g) => $$(".chip", g).forEach((c) => c.classList.toggle("active", c.dataset.v === st[g.dataset.f])));
        favChip.classList.toggle("active", st.fav);
        favChip.setAttribute("aria-pressed", String(st.fav));
        render();
      },
    };
  }

  // Notitas "a mano" que rompen la cuadrícula (posición, contenido)
  const TIPS = [
    [3, `<a class="tip tip-quiz" href="#quiz"><span class="tip-star" aria-hidden="true">✦</span><p class="hand">¿no sabes cuál elegir?</p><p>Haz el <b>test de 30 segundos</b> y te digo qué perfume va contigo.</p><span class="tip-cta">Hacer el test →</span><span class="tip-pin"></span></a>`],
    [9, `<aside class="tip tip-a" aria-label="Consejo"><p class="hand">¿primera vez?</p><p>Pide <b>3 ml</b> de varios y descubre cuál te enamora antes de comprar más.</p><span class="tip-pin"></span></aside>`],
    [16, `<aside class="tip tip-b" aria-label="Consejo"><p class="hand">tip</p><p>Rocíalo en cuello y muñecas y <b>no lo frotes</b>: así el olor dura más.</p><span class="tip-pin"></span></aside>`],
  ];
  const catalogs = {};
  $$(".catalog").forEach((el) => (catalogs[el.dataset.key || el.dataset.mode] = makeCatalog(el)));

  // "Ver todos los decants" abre su propia página (con su dirección #todos; el botón atrás regresa)
  const allView = $("#todos");
  let allScroll = 0, allPushed = false;
  const ALLV = {
    d: { hash: "#todos", key: "todos", t: "Todos los decants", l: "Toca uno para ver sus tamaños, notas y duración." },
    c: { hash: "#todos-completos", key: "todosc", t: "Perfumes completos", l: "Botellas completas bajo pedido. Toca una para ver sus notas o pedir precio." },
  };
  let allKind = "d";
  function openAll(state, fromHash, kind = "d") {
    if (!allView) return;
    const v = ALLV[kind];
    const cambio = kind !== allKind;
    allKind = kind;
    $("#allTitle").textContent = v.t;
    $("#allLead").textContent = v.l;
    $$(".catalog", allView).forEach((c) => (c.hidden = c.dataset.key !== v.key));
    const yaAbierta = document.body.classList.contains("view-all") && !cambio;
    if (advRoute) advRoute(false, true, true);
    if (!yaAbierta) {
      allScroll = scrollY;
      document.body.classList.add("view-all");
      allView.hidden = false;
      scrollTo(0, 0);
    }
    const cat = catalogs[v.key];
    if (cat && (state || !yaAbierta)) cat.apply(state || cat.state());
    if (!fromHash && location.hash !== v.hash) { history.pushState(null, "", v.hash); allPushed = true; }
  }
  function closeAll(fromHash, sinScroll) {
    if (!document.body.classList.contains("view-all")) return;
    document.body.classList.remove("view-all");
    allView.hidden = true;
    if (!fromHash) {
      if (allPushed && !sinScroll) history.back();
      else history.replaceState(null, "", location.pathname + location.search);
    }
    allPushed = false;
    if (!sinScroll) requestAnimationFrame(() => scrollTo(0, allScroll));
  }
  $$("[data-allclose]").forEach((b) => b.addEventListener("click", () => closeAll()));
  // Un enlace a otra sección (menú, post-it del test...) cierra la página y te lleva ahí
  document.addEventListener("click", (e) => {
    const l = e.target.closest('a[href^="#"]');
    if (l && document.body.classList.contains("view-all") && !/^#todos/.test(l.getAttribute("href"))) closeAll(false, true);
  }, true);
  const goDecant = (name) => { catalogs.decant.search(name); $("#decants").scrollIntoView({ behavior: smooth }); };

  // Clics dentro de cualquier tarjeta (catálogos o quiz)
  document.addEventListener("click", (e) => {
    const card = e.target.closest(".card");
    if (!card) return;
    const p = byId[card.dataset.id];
    if (e.target.closest(".visual, .name, .row-thumb") && !e.target.closest("button")) {
      openProduct(p.id, card.dataset.mode === "decant" ? selected[p.id] || "5" : null);
      return;
    }
    const fv = e.target.closest("[data-fav]");
    if (fv) { toggleFav(fv.dataset.fav, fv); return; }
    const more = e.target.closest(".notas-more");
    if (more) {
      const box = more.closest(".notas");
      box.classList.toggle("open");
      more.textContent = box.classList.contains("open") ? "Ver menos" : "Ver notas";
      return;
    }
    if (e.target.closest("[data-notify]")) { avisame(p); return; }
    const sizeBtn = e.target.closest(".size");
    if (sizeBtn && sizeBtn.disabled) return;
    if (sizeBtn) {
      const size = sizeBtn.dataset.size;
      selected[p.id] = size;
      $$(".size", card).forEach((b) => b.classList.toggle("active", b === sizeBtn));
      $(".decant", card).outerHTML = decantSVG(p, size);
      const addB = $("[data-add]", card);
      addB.textContent = `Agregar · ${money(p.decant[size])}`;
      if (!reduceMotion) addB.animate([{ transform: "scale(1)" }, { transform: "scale(1.04)" }, { transform: "scale(1)" }], { duration: 260 });
      return;
    }
    if (e.target.closest("[data-try]")) return goDecant(p.nombre);
    if (e.target.closest("[data-open]")) return openProduct(p.id, card.dataset.mode === "decant" ? selected[p.id] || "5" : null);
    if (e.target.closest("[data-add]")) {
      if (card.dataset.mode === "decant") {
        addToCart({ k: "d", id: p.id, size: selected[p.id] || "5" });
        spray($(".decant", card), p.liquido);
      } else {
        addToCart({ k: "c", id: p.id });
        pop($(".bottle", card));
      }
    }
  });

  /* ================= Animaciones ================= */
  // Bruma del atomizador al agregar un decant
  function flyToCart(el) {
    const cartBtn = $("#cartOpen");
    if (!el || !cartBtn || reduceMotion) return;
    const r = el.getBoundingClientRect(), c = cartBtn.getBoundingClientRect();
    if (!r.width) return;
    const ghost = el.cloneNode(true);
    ghost.classList.add("fly-ghost");
    Object.assign(ghost.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
    document.body.appendChild(ghost);
    const dx = c.left + c.width / 2 - (r.left + r.width / 2), dy = c.top + c.height / 2 - (r.top + r.height / 2);
    ghost.animate([
      { transform: "translate(0,0) scale(1) rotate(0)", opacity: 1 },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 90}px) scale(.6) rotate(-12deg)`, opacity: 1, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(.12) rotate(-30deg)`, opacity: 0.2 },
    ], { duration: 780, easing: "cubic-bezier(.45,.05,.4,1)" }).onfinish = () => {
      ghost.remove();
      cartBtn.animate([{ transform: "rotate(0)" }, { transform: "rotate(-8deg) scale(1.08)" }, { transform: "rotate(6deg)" }, { transform: "rotate(0)" }], { duration: 420 });
    };
  }
  function spray(el, color) {
    flyToCart(el);
    if (!el || reduceMotion) return;
    const r = el.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height * 0.04;
    for (let i = 0; i < 16; i++) {
      const d = document.createElement("span");
      d.className = "mist";
      const size = 5 + Math.random() * 9;
      Object.assign(d.style, { left: x + "px", top: y + "px", width: size + "px", height: size + "px", background: shade(color, 0.25) });
      document.body.appendChild(d);
      const ang = (-90 + (Math.random() - 0.5) * 110) * (Math.PI / 180);
      const dist = 30 + Math.random() * 60;
      d.animate(
        [
          { transform: "translate(-50%,-50%) scale(.4)", opacity: 0.9 },
          { transform: `translate(calc(-50% + ${Math.cos(ang) * dist}px), calc(-50% + ${Math.sin(ang) * dist}px)) scale(1.6)`, opacity: 0 },
        ],
        { duration: 700 + Math.random() * 400, easing: "cubic-bezier(.2,.7,.3,1)" }
      ).onfinish = () => d.remove();
    }
  }
  function pop(el) {
    flyToCart(el);
    if (!el || reduceMotion) return;
    el.animate([{ transform: "scale(1)" }, { transform: "scale(1.06) rotate(-2deg)" }, { transform: "scale(1)" }], { duration: 380, easing: "ease-out" });
  }

  function countUp() {
    $$("[data-count]").forEach((el) => {
      const end = +el.dataset.count;
      if (reduceMotion) { el.textContent = end; return; }
      const t0 = performance.now(), dur = 1400;
      const step = (t) => {
        const k = Math.min(1, (t - t0) / dur);
        el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  // Carrusel de la portada: los más vendidos (se puede deslizar)
  // Portada: lista "portada" de promos.js; si no hay, decants que NO están en más vendidos
  let FEATURED = (PROMOS.portada || []).map((id) => byId[id]).filter((p) => p && p.decant);
  if (!FEATURED.length) FEATURED = DECANTS.filter((p) => !bestRank[p.id]).slice(0, 6);
  FEATURED.forEach((p) => { if (FOTOS.has(p.id)) { const im = new Image(); im.decoding = "async"; im.src = fotoSrc(p, true); } });
  let heroIdx = 0, heroTimer;
  function showHero(i, dir = 1) {
    heroIdx = (i + FEATURED.length) % FEATURED.length;
    const p = FEATURED[heroIdx];
    $("#heroSlide").innerHTML = `<div class="slide ${dir < 0 ? "from-left" : ""}"><div class="float f1">${bottleSVG(p, "bottle", true)}</div><div class="float f2">${decantSVG(p, "10")}</div></div>`;
    $("#heroGlow").style.setProperty("--tint", p.liquido);
    $("#heroCaption").innerHTML = `<span class="cap-brand">${p.marca}</span><span class="cap-name">${p.nombre}</span><span class="cap-price">Decant desde <b>${money(p.decant["3"])}</b> · Ver →</span>`;
    $$("#heroDots button").forEach((b, k) => b.classList.toggle("active", k === heroIdx));
  }
  function startHero() {
    clearInterval(heroTimer);
    if (!reduceMotion) heroTimer = setInterval(() => showHero(heroIdx + 1), 4500);
  }
  $("#heroDots").innerHTML = FEATURED.map((p, k) => `<button role="tab" aria-label="${p.nombre}" data-k="${k}"></button>`).join("");
  $("#heroDots").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) { const k = +b.dataset.k; showHero(k, k < heroIdx ? -1 : 1); startHero(); }
  });
  $$(".hero-nav").forEach((b) => b.addEventListener("click", (e) => {
    e.stopPropagation();
    const d = +b.dataset.dir;
    showHero(heroIdx + d, d);
    startHero();
  }));
  $("#heroCaption").addEventListener("click", () => goDecant(FEATURED[heroIdx].nombre));

  const stage = $("#heroStage"), slideEl = $("#heroSlide");
  const finePointer = matchMedia("(pointer: fine)").matches;
  let drag = null;
  stage.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".hero-nav")) return;
    drag = { x: e.clientX, id: e.pointerId };
    clearInterval(heroTimer);
  });
  stage.addEventListener("pointermove", (e) => {
    if (drag) {
      const dx = e.clientX - drag.x;
      if (Math.abs(dx) > 4) {
        try { stage.setPointerCapture(drag.id); } catch {}
        stage.classList.add("dragging");
        slideEl.style.transform = `translateX(${dx}px) rotate(${dx / 40}deg)`;
        slideEl.style.opacity = String(1 - Math.min(0.6, Math.abs(dx) / 360));
      }
      return;
    }
    if (finePointer && !reduceMotion) {
      const r = stage.getBoundingClientRect();
      const mx = (e.clientX - r.left) / r.width - 0.5, my = (e.clientY - r.top) / r.height - 0.5;
      slideEl.style.transform = `rotateY(${mx * 14}deg) rotateX(${-my * 10}deg) translate(${mx * 10}px, ${my * 8}px)`;
    }
  });
  const endDrag = (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    drag = null;
    stage.classList.toggle("dragging", false);
    slideEl.style.transform = "";
    slideEl.style.opacity = "";
    if (Math.abs(dx) > 45) showHero(heroIdx + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    startHero();
  };
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);
  stage.addEventListener("pointerleave", (e) => { if (drag) endDrag(e); else slideEl.style.transform = ""; });
  stage.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") { const d = e.key === "ArrowRight" ? 1 : -1; showHero(heroIdx + d, d); startHero(); }
  });

  // Ilustraciones de las tarjetas "¿Qué buscas?"
  const pick = (ids) => ids.map((id) => byId[id]).filter(Boolean);
  $("#artDecants").innerHTML = pick(["afnan-9am-dive", "lattafa-khamrah", "armaf-odyssey-mandarin-sky"])
    .map((p, i) => decantSVG(p, SIZES[i])).join("");
  const BOW = '<svg class="bow" viewBox="0 0 60 40" aria-hidden="true"><path d="M30 20C20 4 4 6 6 18c2 10 16 6 24 2Zm0 0c10-16 26-14 24-2-2 10-16 6-24 2Z"/><path d="M30 20l-8 18M30 20l8 18"/><circle cx="30" cy="20" r="4"/></svg>';
  $("#artKits").innerHTML = pick(["jean-paul-gaultier-le-male-elixir", "lattafa-khamrah", "afnan-9pm"])
    .map((p) => decantSVG(p, "5")).join("") + BOW;
  $("#quizArt").innerHTML = pick(["afnan-9am-dive", "giorgio-armani-power-of-you", "lattafa-khamrah", "dior-sauvage-eau-de-parfum", "rabanne-invictus-elixir"])
    .map((p) => bottleSVG(p)).join("");
  $("#artFull").innerHTML = pick(["dior-sauvage-eau-de-parfum", "parfums-de-marly-layton", "jean-paul-gaultier-le-male-elixir"])
    .map((p) => bottleSVG(p)).join("");

  // Marcas en movimiento
  const brandRow = [...new Set(COMPLETOS.map((p) => p.marca))].map((b) => `<span>${b}</span><i>✦</i>`).join("");
  $("#marquee").innerHTML = brandRow + brandRow;
  $("#marquee").addEventListener("click", (e) => {
    const s = e.target.closest("span");
    if (!s) return;
    catalogs.completo.brand(s.textContent);
    $("#completos").scrollIntoView({ behavior: smooth });
  });

  /* ================= Quiz ================= */
  const QUESTIONS = [
    { key: "g", q: "¿Para quién es?", opts: [["H", "Para hombre"], ["M", "Para mujer"], ["*", "Me da igual"]] },
    { key: "o", q: "¿Cuándo lo usarías más?", opts: [["dia", "Diario u oficina"], ["noche", "Noche o fiesta"], ["cita", "Una cita"], ["calor", "Días de calor"]] },
    { key: "f", q: "¿Qué aroma te gusta más?", opts: [["fresco", "Fresco y limpio"], ["dulce", "Dulce, tipo vainilla"], ["amaderado", "Amaderado"], ["especiado", "Especiado"], ["floral", "Floral"]] },
    { key: "n", q: "¿Qué notas te gustan?", opts: [["vainilla", "Vainilla y caramelo"], ["citrico", "Cítricos"], ["frutal", "Frutas"], ["marino", "Mar y agua"], ["especias", "Especias"], ["maderas", "Maderas"], ["tabaco", "Tabaco, cuero e incienso"], ["cafe", "Café, cacao y licores"], ["coco", "Coco y tropical"], ["flores", "Flores"]] },
    { key: "i", q: "¿Qué tan fuerte lo quieres?", opts: [["suave", "Suave, que no moleste"], ["medio", "Que se note"], ["fuerte", "Que deje estela"]] },
  ];
  // Palabras que se buscan en las notas de cada perfume
  const NOTAS_CLAVE = {
    vainilla: ["vainilla", "caramelo", "tonka", "praline", "toffee", "miel", "azucar", "benjui"],
    citrico: ["limon", "bergamota", "mandarina", "toronja", "naranja", "lima", "yuzu", "citric"],
    frutal: ["manzana", "pina", "pera", "mango", "frutos", "grosella", "ciruela", "sandia", "melon", "durazno", "maracuya", "cereza", "fruta", "datiles", "guayaba", "pitahaya"],
    marino: ["marin", "acuatic", "acuos", "sal", "alga", "agua", "ozono", "deriva", "mineral"],
    especias: ["canela", "cardamomo", "pimienta", "nuez moscada", "azafran", "jengibre", "clavo", "especia", "anis"],
    maderas: ["cedro", "sandalo", "vetiver", "oud", "madera", "guayaco", "pachuli", "musgo", "amberwood", "abedul"],
    tabaco: ["tabaco", "cuero", "gamuza", "incienso", "ahumad", "olibano", "mirra"],
    cafe: ["cafe", "cacao", "conac", "ron", "bourbon", "avellana", "licor"],
    coco: ["coco", "tropical", "mango", "pina", "maracuya"],
    flores: ["rosa", "jazmin", "azahar", "iris", "violeta", "magnolia", "flor", "peonia", "gardenia", "tuberosa", "neroli", "lirio"],
  };
  const sinAcento = (s) => (s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  function puntosNotas(p, clave) {
    const t = sinAcento((p.notas || "") + " " + (p.acorde || ""));
    return Math.min(6, (NOTAS_CLAVE[clave] || []).filter((w) => t.includes(w)).length * 2);
  }
  function puntosIntensidad(p, nivel) {
    if (p.estela) {
      const m = { suave: "suave", medio: "moderada", fuerte: "fuerte" }[nivel];
      return p.estela === m ? 2.5 : (nivel === "medio" ? 0.5 : 0);
    }
    const t = sinAcento((p.acorde || "") + " " + p.nombre).replace("eau de parfum", "");
    const fuerte = /elixir|intense|intens|parfum|extrait|oriental|gourmand|tabaco|oud|noche|nocturno/.test(t);
    const suave = /citric|acuatic|almizclado|jabon|te |limpio|fresco/.test(t);
    if (nivel === "fuerte") return fuerte ? 2 : 0;
    if (nivel === "suave") return suave && !fuerte ? 2 : 0;
    return !fuerte && !suave ? 1 : 0.5;
  }
  const OCASION = {
    dia: { fresco: 2, floral: 1, amaderado: 1 },
    noche: { dulce: 2, especiado: 2, amaderado: 1 },
    cita: { dulce: 2, especiado: 1, floral: 1 },
    calor: { fresco: 3, floral: 1 },
  };
  const answers = {};
  let qStep = 0;
  function renderQuiz() {
    const box = $("#quizBox");
    box.classList.remove("q-anim"); void box.offsetWidth; box.classList.add("q-anim");
    if (qStep >= QUESTIONS.length) {
      box.innerHTML = `<div class="q-done"><p class="q-title">Te recomendamos probar estos</p><button class="link" id="quizReset">↺ Volver a empezar</button></div>`;
      $("#quizReset").onclick = () => { qStep = 0; for (const k in answers) delete answers[k]; $("#quizResults").innerHTML = ""; renderQuiz(); };
      showResults();
      return;
    }
    const Q = QUESTIONS[qStep];
    box.innerHTML = `<div class="q-progress">${QUESTIONS.map((_, k) => `<span class="${k <= qStep ? "on" : ""}"></span>`).join("")}</div>
      <p class="q-count">Pregunta ${qStep + 1} de ${QUESTIONS.length}</p>
      <p class="q-title">${Q.q}</p>
      <div class="q-opts">${Q.opts.map(([v, t]) => `<button class="q-opt" data-v="${v}">${Q.key === "f" ? `<i class="dot fam-${v}"></i>` : ""}${t}</button>`).join("")}</div>
      ${qStep ? `<button class="link q-back">← Atrás</button>` : ""}`;
    $$(".q-opt", box).forEach((b) => (b.onclick = () => { answers[Q.key] = b.dataset.v; qStep++; renderQuiz(); }));
    const back = $(".q-back", box);
    if (back) back.onclick = () => { qStep--; renderQuiz(); };
  }
  function showResults() {
    const scored = ALL
      .filter((p) => answers.g === "*" || p.genero === answers.g || p.genero === "U")
      .map((p) => ({ p, s: (p.familia === answers.f ? 5 : 0) + (OCASION[answers.o][p.familia] || 0) + puntosNotas(p, answers.n) + puntosIntensidad(p, answers.i) + (p.decant ? 1.5 : 0) + Math.random() * 0.8 }))
      .sort((a, b) => b.s - a.s)
      .slice(0, 4);
    $("#quizResults").innerHTML = scored.map(({ p }, i) => cardHTML(p, p.decant ? "decant" : "completo", i)).join("");
    observe($("#quizResults"));
    sparkle($("#quizBox"));
  }

  function syncFavUI() {
    $$("[data-fav]").forEach((b) => {
      const on = FAVS.has(b.dataset.fav);
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", String(on));
    });
    $$(".fav-n").forEach((n) => (n.textContent = FAVS.size ? `(${FAVS.size})` : ""));
  }
  function toggleFav(id, btn) {
    const on = !FAVS.has(id);
    if (on) FAVS.add(id); else FAVS.delete(id);
    saveFavs();
    syncFavUI();
    Object.values(catalogs).forEach((c) => c.refresh());
    if (on && btn && !reduceMotion) {
      const r = btn.getBoundingClientRect();
      for (let k = 0; k < 8; k++) {
        const d = document.createElement("span");
        d.className = "heart-pop";
        d.style.left = r.left + r.width / 2 + "px"; d.style.top = r.top + r.height / 2 + "px";
        document.body.appendChild(d);
        const ang = (k / 8) * Math.PI * 2, dist = 22 + Math.random() * 14;
        d.animate([{ transform: "translate(-50%,-50%) scale(.3)", opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(ang) * dist}px), calc(-50% + ${Math.sin(ang) * dist}px)) scale(1)`, opacity: 0 }], { duration: 600, easing: "cubic-bezier(.2,.7,.3,1)" }).onfinish = () => d.remove();
      }
    }
    toast(on ? `Guardado en favoritos` : `Quitado de favoritos`);
  }

  /* ================= Vista grande del perfume ================= */
  const USOS = { 3: 45, 5: 75, 10: 150 };
  const pModal = $("#pModal"), pBody = $("#pBody");
  let pmState = null, pmPushed = false;
  function similares(p, n = 4) {
    const t = sinAcento(p.notas || "");
    return DECANTS.filter((q) => q.id !== p.id)
      .map((q) => {
        const tq = sinAcento(q.notas || "");
        let s = (q.familia === p.familia ? 3 : 0) + (q.tipo === p.tipo ? 1 : 0) + (q.genero === p.genero || q.genero === "U" ? 1 : 0);
        Object.values(NOTAS_CLAVE).forEach((ws) => ws.forEach((w) => { if (t.includes(w) && tq.includes(w)) s += 0.5; }));
        return { q, s };
      })
      .sort((x, y) => y.s - x.s).slice(0, n).map((x) => x.q);
  }
  function stockBlock(p) {
    const st = stockOf(p);
    if (!st) return "";
    const msg = {
      ok: `Hay suficiente para ${st.alcanza[5]} decants de 5 ml.`,
      pocos: `Solo alcanza para unos ${st.alcanza[5]} decants de 5 ml más.`,
      ultimos: st.alcanza[5] ? `Quedan los últimos ${st.alcanza[5] === 1 ? "decant" : st.alcanza[5] + " decants"} de 5 ml.` : `Solo queda para ${st.alcanza[3]} decant${st.alcanza[3] === 1 ? "" : "s"} de 3 ml.`,
      agotado: "Se acabó por ahora. Escríbenos y te avisamos cuando vuelva.",
    }[st.nivel];
    return `<div class="pm-stock s-${st.nivel}">
      <div class="pm-stock-top"><b>Disponibilidad</b><span class="stock-pill s-${st.nivel}">${st.etiqueta}</span></div>
      <div class="sbar"><i style="--v:${st.pct}%"></i></div>
      <p>${msg} <span class="muted">Quedan ~${Math.round(st.ml)} ml de la botella de ${p.ml} ml.</span></p>
    </div>`;
  }
  function piramide(p) {
    const parts = (p.notas || "").split(";").map((s) => s.trim()).filter(Boolean);
    if (!parts.length) return "";
    const labels = parts.length === 3 ? ["Salida", "Corazón", "Fondo"] : parts.length === 2 ? ["Salida", "Fondo"] : ["Notas"];
    const hints = { Salida: "lo primero que hueles", "Corazón": "a los 20–30 min", Fondo: "lo que se queda horas", Notas: "" };
    return `<div class="pm-pyr">${parts.map((t, k) => `<div class="pm-tier t${k}"><p><b>${labels[k]}</b><span class="hand">${hints[labels[k]]}</span></p><div>${t.split(",").map((n) => `<span class="note">${n.trim()}</span>`).join("")}</div></div>`).join("")}</div>`;
  }
  function renderProduct() {
    const { id, size } = pmState;
    const p = byId[id];
    const isDec = !!p.decant && size;
    pBody.innerHTML = `
      <div class="pm-visual" style="--tint:${p.liquido}">
        <span class="pm-kind ${isDec ? "k-dec" : "k-full"}">${isDec ? `Decant ${size} ml` : `Botella ${p.ml} ml`}</span>
        <div class="pm-stage">${bottleSVG(p, "bottle", true)}${isDec ? decantSVG(p, size) : ""}</div>
        ${isDec ? `<span class="hand pm-hand">tu decant de ${size} ml</span>` : ""}
      </div>
      <div class="pm-info">
        <p class="brand">${p.marca}</p>
        <div class="pm-title"><h2 id="pmTitle">${p.nombre}</h2>${favBtn(p)}</div>
        ${p.acorde ? `<p class="acorde pm-acorde">${p.acorde}</p>` : ""}
        <div class="pm-chips">
          <span class="chip-s">${GENEROS[p.genero]}</span>${famTag(p)}<span class="chip-s">${TIPOS[p.tipo]}</span><span class="chip-s">Botella de ${p.ml} ml</span>
        </div>
        ${opinionMatt(p)}
        ${stockBlock(p)}
        ${duraBar(p)}
        ${piramide(p)}
        ${p.decant ? `
          <p class="pm-label">Elige tu decant</p>
          <div class="pm-sizes">${SIZES.map((s) => `<button class="pm-size${s === size ? " active" : ""}" data-pm-size="${s}"${sizeOk(p, s) ? "" : " disabled"}><b>${s} ml</b><strong>${money(p.decant[s])}</strong><small>${sizeOk(p, s) ? `≈ ${USOS[s]} atomizaciones` : "ya no alcanza"}</small></button>`).join("")}</div>
          ${agotado(p) ? `<button class="btn btn-block pm-add" data-pm-notify>Agotado · Avísame cuando haya</button>` : `<button class="btn btn-block pm-add" data-pm-add>${isDec ? `Agregar decant ${size} ml · ${money(p.decant[size])}` : "Elige un tamaño"}</button>`}
          <button class="link pm-full" data-pm-full>¿La quieres completa? Pregunta por la botella de ${p.ml} ml</button>`
        : `
          <p class="pm-label">Botella completa bajo pedido</p>
          <button class="btn btn-block pm-add" data-pm-full>${p.precio ? `Agregar · ${money(p.precio)}` : "Preguntar precio"}</button>`}
        <div class="pm-actions">
          <button class="pm-act" data-pm-share><svg viewBox="0 0 24 24"><path d="M12 15V3m0 0-4 4m4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>Compartir</button>
          <button class="pm-act" data-pm-wa><svg viewBox="0 0 24 24"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7L4 20Z"/></svg>Mandar por WhatsApp</button>
          ${p.decant ? `<button class="pm-act${CMP.includes(p.id) ? " on" : ""}" data-cmp="${p.id}"><svg viewBox="0 0 24 24"><path d="M7 4v16M17 4v16M3 8h8M13 16h8"/></svg><span>${CMP.includes(p.id) ? "En comparación" : "Comparar"}</span></button>` : ""}
        </div>
        <div class="pm-similar">
          <p class="pm-label">Si te gusta, prueba también</p>
          <div class="pm-sim">${similares(p).map((q) => `<button class="pm-sim-item" data-pm-open="${q.id}" style="--tint:${q.liquido}"><span class="pm-sim-img">${bottleSVG(q)}</span><span class="pm-sim-txt"><small>${q.marca}</small><b>${q.nombre}</b><em>desde ${money(q.decant["3"])}</em></span></button>`).join("")}</div>
        </div>
      </div>`;
    $$(".note, .pm-size, .pm-sim-item", pBody).forEach((n, k) => n.style.setProperty("--i", k));
    pegarEtiqueta();
  }
  // "tu decant de X ml" va pegado arriba del frasquito, no flotando en la foto
  function pegarEtiqueta() {
    const vial = $(".pm-stage .vial", pBody);
    if (!vial || !pmState.size) return;
    let hand = $(".pm-hand", pBody);
    if (!hand) { hand = document.createElement("span"); hand.className = "hand pm-hand"; }
    hand.textContent = `tu decant de ${pmState.size} ml`;
    vial.appendChild(hand);
  }
  function openProduct(id, size, fromHash) {
    const p = byId[id];
    if (!p) return;
    if (p.decant && size && !sizeOk(p, size)) size = SIZES.find((s) => sizeOk(p, s)) || size;
    pmState = { id, size: p.decant ? size || "5" : null };
    renderProduct();
    pushRecent(id);
    pModal.hidden = false;
    document.body.classList.add("modal-open");
    requestAnimationFrame(() => pModal.classList.add("open"));
    $(".pm-sheet", pModal).scrollTop = 0;
    if (!fromHash) {
      const h = `#p/${id}`;
      if (location.hash.startsWith("#p/")) history.replaceState(null, "", h);
      else { history.pushState(null, "", h); pmPushed = true; }
    }
  }
  function closeProduct(fromHash) {
    if (pModal.hidden) return;
    pModal.classList.remove("open");
    document.body.classList.remove("modal-open");
    setTimeout(() => { pModal.hidden = true; }, 220);
    if (!fromHash && location.hash.startsWith("#p/")) {
      if (pmPushed) history.back();
      else history.replaceState(null, "", location.pathname + location.search);
    }
    pmPushed = false;
  }
  pModal.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) return closeProduct();
    if (e.target.closest("[data-pm-share], [data-pm-wa]")) {
      const p0 = byId[pmState.id];
      const url = location.href.split("#")[0] + "#p/" + p0.id;
      const text = `Mira este perfume: ${p0.marca} ${p0.nombre}${p0.decant ? ` (decant desde ${money(p0.decant["3"])})` : ""} en Matt Fragstore`;
      if (e.target.closest("[data-pm-share]") && navigator.share) {
        navigator.share({ title: `${p0.marca} ${p0.nombre}`, text, url }).catch(() => {});
      } else if (e.target.closest("[data-pm-share]") && navigator.clipboard) {
        navigator.clipboard.writeText(url).then(() => toast("Link copiado"), () => {});
      } else {
        open(`https://wa.me/?text=${encodeURIComponent(text + " " + url)}`, "_blank", "noopener");
      }
      return;
    }
    const fvm = e.target.closest("[data-fav]");
    if (fvm) return toggleFav(fvm.dataset.fav, fvm);
    const p = byId[pmState.id];
    if (e.target.closest("[data-pm-notify]")) return avisame(p);
    const sz = e.target.closest("[data-pm-size]");
    if (sz && sz.disabled) return;
    if (sz) {
      pmState.size = sz.dataset.pmSize;
      selected[p.id] = pmState.size;
      $$(".pm-size", pBody).forEach((b) => b.classList.toggle("active", b === sz));
      $(".pm-stage .decant", pBody).outerHTML = decantSVG(p, pmState.size);
      pegarEtiqueta();
      $(".pm-kind", pBody).textContent = `Decant ${pmState.size} ml`;
      $(".pm-hand", pBody).textContent = `tu decant de ${pmState.size} ml`;
      $("[data-pm-add]", pBody).textContent = `Agregar decant ${pmState.size} ml · ${money(p.decant[pmState.size])}`;
      return;
    }
    if (e.target.closest("[data-pm-add]")) {
      addToCart({ k: "d", id: p.id, size: pmState.size });
      spray($(".pm-stage .decant", pBody), p.liquido);
      return;
    }
    if (e.target.closest("[data-pm-full]")) {
      addToCart({ k: "c", id: p.id });
      pop($(".pm-stage .bottle", pBody));
      return;
    }
    const o = e.target.closest("[data-pm-open]");
    if (o) openProduct(o.dataset.pmOpen, selected[o.dataset.pmOpen] || "5");
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeProduct(); });
  function syncHash() {
    const m = location.hash.match(/^#p\/(.+)$/);
    if (location.hash === "#todos") openAll(null, true, "d");
    else if (location.hash === "#todos-completos") openAll(null, true, "c");
    else if (!m) closeAll(true);
    if (advRoute) {
      if (location.hash === "#calendario") advRoute(true, true);
      else if (!m) advRoute(false, true);
    }
    if (m && byId[m[1]]) openProduct(m[1], selected[m[1]] || "5", true);
    else closeProduct(true);
  }
  addEventListener("hashchange", syncHash);
  addEventListener("popstate", syncHash);

  /* ================= Foquitos y guirnalda navideña ================= */
  function buildLights() {
    const box = $("#lights");
    if (!box || !(PROMOS.navidad && PROMOS.navidad.activa)) return;
    const w = box.clientWidth || innerWidth;
    const n = Math.max(10, Math.round(w / 46));
    const colors = ["#e0463c", "#f2c14e", "#3fa45b", "#4a8fe0", "#f6efe0"];
    let wire = "", bulbs = "";
    for (let k = 0; k <= n; k++) {
      const x = (k / n) * 100, sag = k % 2 ? 9 : 3;
      wire += `${k ? "L" : "M"}${x.toFixed(2)} ${sag}`;
      if (k < n) {
        const bx = ((k + 0.5) / n) * 100;
        bulbs += `<i style="left:${bx.toFixed(2)}%;top:${k % 2 ? 4 : 8}px;--c:${colors[k % colors.length]};animation-delay:${((k * 0.37) % 2.4).toFixed(2)}s"></i>`;
      }
    }
    box.innerHTML = `<svg viewBox="0 0 100 12" preserveAspectRatio="none"><path d="${wire}"/></svg>${bulbs}`;
  }
  function buildGarland() {
    const g = $("#garlandLeaves");
    if (!g) return;
    let out = "";
    const yAt = (x) => 8 + 40 * Math.sin((x / 300) * Math.PI) ** 2 * 0.95;
    for (let x = 0; x <= 1200; x += 14) {
      const y = yAt(x);
      for (let j = 0; j < 3; j++) {
        const ang = (x * 7 + j * 120) % 360;
        out += `<ellipse cx="${x + (j - 1) * 5}" cy="${y + (j % 2 ? 5 : -2)}" rx="11" ry="4" transform="rotate(${ang} ${x} ${y})" class="leaf${j}"/>`;
      }
    }
    for (let x = 40; x < 1200; x += 75) {
      const y = yAt(x) + 10;
      out += `<circle cx="${x}" cy="${y}" r="5.5" class="berry"/><circle cx="${x + 9}" cy="${y + 3}" r="4.5" class="berry"/>`;
    }
    for (let x = 75; x < 1200; x += 150) {
      const y = yAt(x) + 14;
      out += `<line x1="${x}" y1="${y - 6}" x2="${x}" y2="${y + 18}" class="string"/><circle cx="${x}" cy="${y + 28}" r="10" class="ball b${((x / 150) | 0) % 3}"/>`;
    }
    g.innerHTML = out;
  }
  buildLights();
  buildGarland();
  addEventListener("resize", () => { clearTimeout(buildLights.t); buildLights.t = setTimeout(buildLights, 200); });

  function sparkle(el) {
    if (!el || reduceMotion) return;
    const r = el.getBoundingClientRect();
    for (let k = 0; k < 22; k++) {
      const s = document.createElement("span");
      s.className = "sparkle"; s.textContent = "✦";
      s.style.left = r.left + r.width / 2 + "px"; s.style.top = r.top + 60 + "px";
      s.style.color = ["#e2b866", "#b8612a", "#f6e7d0", "#d98c42"][k % 4];
      document.body.appendChild(s);
      const ang = Math.random() * Math.PI * 2, dist = 80 + Math.random() * 160;
      s.animate([{ transform: "translate(-50%,-50%) scale(.2) rotate(0)", opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(ang) * dist}px), calc(-50% + ${Math.sin(ang) * dist}px)) scale(1) rotate(${Math.random() * 180}deg)`, opacity: 0 }], { duration: 1000 + Math.random() * 500, easing: "cubic-bezier(.2,.7,.3,1)" }).onfinish = () => s.remove();
    }
  }

  /* ================= Movimiento e interacción ================= */
  const fine = matchMedia("(pointer: fine)").matches;
  // Barra de progreso, botón para subir y menú que marca la sección actual
  const prog = $("#scrollProg"), toTop = $("#toTop"), topbar = $(".topbar");
  let lastY = scrollY, vel = 0, ticking = false;
  function onScroll() {
    const h = document.documentElement.scrollHeight - innerHeight;
    const k = h > 0 ? scrollY / h : 0;
    if (prog) prog.style.transform = `scaleX(${k})`;
    if (toTop) {
      toTop.classList.toggle("show", scrollY > innerHeight * 0.9);
      toTop.style.setProperty("--p", (k * 100).toFixed(1));
    }
    vel = scrollY - lastY; lastY = scrollY;
    // Foquitos: visibles arriba; se esconden al bajar y regresan al subir
    if (topbar) {
      if (scrollY < 160) topbar.classList.remove("lights-off");
      else if (vel > 3) topbar.classList.add("lights-off");
      else if (vel < -3) topbar.classList.remove("lights-off");
    }
    ticking = false;
  }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener("click", () => scrollTo({ top: 0, behavior: smooth }));
  const navLinks = $$(".nav a");
  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (!en.isIntersecting) return;
      navLinks.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === "#" + en.target.id));
    }), { rootMargin: "-45% 0px -50% 0px" });
    navLinks.forEach((l) => { const t = document.querySelector(l.getAttribute("href")); if (t) spy.observe(t); });
  }

  // La franja de marcas acelera con el scroll (y cambia de sentido si subes)
  const mq = $("#marquee");
  const mqAnim = mq && mq.getAnimations ? mq.getAnimations()[0] : null;
  if (mqAnim && !reduceMotion) {
    let rate = 1;
    (function loop() {
      const target = 1 + Math.min(6, Math.abs(vel) / 6);
      rate += ((vel < -1 ? -target : target) - rate) * 0.08;
      vel *= 0.9;
      mqAnim.playbackRate = rate;
      requestAnimationFrame(loop);
    })();
  }

  // Títulos que aparecen palabra por palabra
  function splitWords(h) {
    if (h.dataset.split) return;
    h.dataset.split = "1";
    let i = 0;
    const wrap = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((w) => {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
            const s = document.createElement("span"); s.className = "w"; s.style.setProperty("--i", i++); s.textContent = w; frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.classList.contains("hand") && n.tagName !== "svg") {
          if (n.tagName === "EM") { n.classList.add("w"); n.style.setProperty("--i", i++); }
          else wrap(n);
        }
      });
    };
    wrap(h);
    h.classList.add("split");
  }
  const rvObs = "IntersectionObserver" in window ? new IntersectionObserver((ents) => ents.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("in"); rvObs.unobserve(en.target); }
  }), { rootMargin: "0px 0px -60px 0px" }) : null;
  if (!reduceMotion && rvObs) {
    $$("main h2:not(#xmasTitle)").forEach((h) => { splitWords(h); rvObs.observe(h); });
    $$(".choice, .polaroid, .kit, .faq details, .sec-head .facts li, .builder, .countdown, .hm-head, .quiz, .quiz-intro, .steps li, .tip").forEach((el2, k) => {
      el2.classList.add("rv"); el2.style.setProperty("--d", `${(k % 4) * 90}ms`); rvObs.observe(el2);
    });
  }

  // Tarjetas en 3D con brillo que sigue al mouse
  if (fine && !reduceMotion) {
    document.addEventListener("pointermove", (e) => {
      const v = e.target.closest && e.target.closest(".card .visual, .kit-art");
      $$(".tilting").forEach((t) => { if (t !== v) { t.classList.remove("tilting"); t.style.removeProperty("--rx"); t.style.removeProperty("--ry"); } });
      if (!v) return;
      const r = v.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      v.classList.add("tilting");
      v.style.setProperty("--rx", `${(0.5 - y) * 8}deg`);
      v.style.setProperty("--ry", `${(x - 0.5) * 10}deg`);
      v.style.setProperty("--gx", `${x * 100}%`);
      v.style.setProperty("--gy", `${y * 100}%`);
    }, { passive: true });
    // Botones "magnéticos"
    document.addEventListener("pointermove", (e) => {
      const b = e.target.closest && e.target.closest(".btn, .cart-btn, .quiz-fab, .arrow, .hero-nav");
      $$(".magnet").forEach((m) => { if (m !== b) { m.classList.remove("magnet"); m.style.translate = ""; } });
      if (!b || b.closest(".pm-sheet .pm-sizes")) return;
      const r = b.getBoundingClientRect();
      b.classList.add("magnet");
      b.style.translate = `${((e.clientX - r.left) / r.width - 0.5) * 8}px ${((e.clientY - r.top) / r.height - 0.5) * 6}px`;
    }, { passive: true });
  }

  // Ondita al tocar botones
  document.addEventListener("pointerdown", (e) => {
    const b = e.target.closest(".btn, .q-opt, .chip, .size, .pm-size, .b-sizes button");
    if (!b || reduceMotion) return;
    const r = b.getBoundingClientRect();
    const rip = document.createElement("span");
    rip.className = "ripple";
    const s = Math.max(r.width, r.height) * 1.4;
    Object.assign(rip.style, { width: s + "px", height: s + "px", left: e.clientX - r.left - s / 2 + "px", top: e.clientY - r.top - s / 2 + "px" });
    b.appendChild(rip);
    rip.animate([{ transform: "scale(0)", opacity: 0.35 }, { transform: "scale(1)", opacity: 0 }], { duration: 550, easing: "ease-out" }).onfinish = () => rip.remove();
  });

  /* ================= Vistos recientemente ================= */
  let RECENT = [];
  try { RECENT = JSON.parse(localStorage.getItem("mf-recent") || "[]").filter((id) => byId[id]); } catch {}
  function renderRecent() {
    const tab = $("#tabRecent");
    if (!tab) return;
    tab.hidden = !RECENT.length;
    if (typeof moveFtabInk === "function") moveFtabInk();
    if (typeof featTab !== "undefined" && featTab === "recent") renderTab(RECENT.length ? "recent" : "best", true);
  }
  function pushRecent(id) {
    RECENT = [id, ...RECENT.filter((x) => x !== id)].slice(0, 10);
    try { localStorage.setItem("mf-recent", JSON.stringify(RECENT)); } catch {}
    clearTimeout(pushRecent.t);
    pushRecent.t = setTimeout(renderRecent, 300);
  }
  $("#recentClear") && $("#recentClear").addEventListener("click", () => {
    RECENT = [];
    try { localStorage.removeItem("mf-recent"); } catch {}
    renderRecent();
    renderTab("best", true);
  });
  renderRecent();

  /* ================= Sorpréndeme (ruleta) ================= */
  const sModal = $("#sModal");
  let sList = [], sPick = null, sDesc = "";
  function openModalEl(m) { m.hidden = false; document.body.classList.add("modal-open"); requestAnimationFrame(() => m.classList.add("open")); }
  function closeModalEl(m) {
    if (m.hidden) return;
    m.classList.remove("open");
    setTimeout(() => { m.hidden = true; if ($$(".pmodal").every((x) => x.hidden)) document.body.classList.remove("modal-open"); }, 220);
  }
  function surprise(list, desc) {
    sList = list; sDesc = desc || "";
    openModalEl(sModal);
    spin();
  }
  // Precarga las fotos de la ruleta para que no se vean vacías mientras gira
  function precargar(ps, maxMs = 1500) {
    const carga = ps.filter((p) => FOTOS.has(p.id)).map((p) => new Promise((ok) => {
      const im = new Image();
      im.onload = im.onerror = ok;
      im.src = fotoSrc(p, false);
      if (im.complete) ok();
    }));
    return Promise.race([Promise.all(carga), new Promise((ok) => setTimeout(ok, maxMs))]);
  }
  const barajar = (arr) => {
    const r = arr.slice();
    for (let k = r.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [r[k], r[j]] = [r[j], r[k]]; }
    return r;
  };
  let spinId = 0;
  async function spin() {
    const id = ++spinId;
    const track = $("#reelTrack"), res = $("#sResult");
    res.innerHTML = ""; res.classList.remove("show");
    $("#sSub").textContent = sDesc ? `Entre ${sList.length} perfumes · ${sDesc}` : `Entre ${sList.length} perfumes`;
    // Sin repetidos: cada perfume sale una sola vez en la ruleta, y no gana el mismo de la vez pasada
    const items = barajar(sList).slice(0, Math.min(46, sList.length));
    const target = Math.max(0, items.length - (items.length > 8 ? 4 : 1));
    if (sPick && items.length > 1 && items[target].id === sPick.id) [items[0], items[target]] = [items[target], items[0]];
    sPick = items[target];
    track.getAnimations().forEach((an) => an.cancel());
    track.style.transform = "translateX(0)";
    track.classList.add("loading");
    track.innerHTML = items.map((p) => `<div class="reel-item" style="--tint:${p.liquido}">${bottleSVG(p, "bottle", false, true)}</div>`).join("");
    await precargar(items);
    if (id !== spinId) return; // ya se giró otra vez
    track.classList.remove("loading");
    const itemW = ($(".reel-item", track) || {}).offsetWidth || 132;
    const box = track.parentElement.clientWidth;
    const centerX = -(target * itemW) + box / 2 - itemW / 2; // el ganador justo en el centro del recuadro
    const endX = centerX + (Math.random() * 40 - 20); // se pasa o se queda un poquito, y luego se acomoda
    const startX = items.length > 8 ? 0 : box; // con pocos perfumes entran desde la derecha para que también gire
    const dur = reduceMotion ? 10 : Math.min(6500, 3800 + items.length * 60);
    const an = track.animate([{ transform: `translateX(${startX}px)` }, { transform: `translateX(${endX}px)` }], { duration: dur, easing: "cubic-bezier(.1,.62,.1,1)", fill: "forwards" });
    await an.finished.catch(() => {});
    if (id !== spinId) return;
    const settle = track.animate([{ transform: `translateX(${endX}px)` }, { transform: `translateX(${centerX}px)` }], { duration: reduceMotion ? 10 : 450, easing: "cubic-bezier(.3,1.4,.5,1)", fill: "forwards" });
    settle.onfinish = () => {
      if (id !== spinId) return;
      $$(".reel-item", track)[target].classList.add("win");
      const p = sPick;
      res.innerHTML = `
        <p class="brand">${p.marca}</p>
        <h3>${p.nombre}</h3>
        ${p.acorde ? `<p class="acorde">${p.acorde}</p>` : ""}
        <p class="s-price">decant desde <b>${money(p.decant["3"])}</b></p>
        <div class="s-btns">
          <button class="btn" data-s-view>Ver perfume</button>
          <button class="btn btn-line" data-s-add>Agregar 5 ml · ${money(p.decant["5"])}</button>
          <button class="link" data-s-again>↻ Girar otra vez</button>
        </div>`;
      res.classList.add("show");
      sparkle($(".reel", sModal));
    };
  }
  sModal.addEventListener("click", (e) => {
    if (e.target.closest("[data-sclose]")) return closeModalEl(sModal);
    if (e.target.closest("[data-s-again]")) return spin();
    if (e.target.closest("[data-s-view]")) { closeModalEl(sModal); return openProduct(sPick.id, "5"); }
    if (e.target.closest("[data-s-add]")) {
      addToCart({ k: "d", id: sPick.id, size: "5" });
      spray($(".reel-item.win", sModal), sPick.liquido);
    }
  });

  /* ================= Comparador ================= */
  const cModal = $("#cModal"), tray = $("#cmpTray");
  function syncCmpUI() {
    $$("[data-cmp]").forEach((b) => {
      const on = CMP.includes(b.dataset.cmp);
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", String(on));
      const t = $("span", b);
      if (t && b.classList.contains("pm-act")) t.textContent = on ? "En comparación" : "Comparar";
    });
    tray.hidden = !CMP.length;
    document.body.classList.toggle("has-tray", CMP.length > 0);
    $("#cmpThumbs").innerHTML = CMP.map((id) => `<button class="cmp-thumb" data-cmp-rm="${id}" title="Quitar ${byId[id].nombre}" style="--tint:${byId[id].liquido}">${bottleSVG(byId[id])}<span>×</span></button>`).join("") +
      Array.from({ length: 3 - CMP.length }, () => `<span class="cmp-slot">+</span>`).join("");
    $("#cmpGo").textContent = CMP.length < 2 ? "Elige otro más" : `Comparar (${CMP.length})`;
    $("#cmpGo").disabled = CMP.length < 2;
  }
  function toggleCmp(id) {
    if (CMP.includes(id)) CMP = CMP.filter((x) => x !== id);
    else {
      if (CMP.length >= 3) { toast("Puedes comparar hasta 3 perfumes"); return; }
      CMP.push(id);
      if (!reduceMotion) tray.animate([{ transform: "translate(-50%, 8px)" }, { transform: "translate(-50%, 0)" }], { duration: 260, easing: "cubic-bezier(.3,1.6,.5,1)" });
    }
    syncCmpUI();
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-cmp]");
    if (!b) return;
    e.stopPropagation();
    toggleCmp(b.dataset.cmp);
    if (b.closest("#cModal")) { if (CMP.length >= 2) openCompare(); else closeModalEl(cModal); }
  }, true);
  tray.addEventListener("click", (e) => {
    const rm = e.target.closest("[data-cmp-rm]");
    if (rm) return toggleCmp(rm.dataset.cmpRm);
  });
  $("#cmpClear").addEventListener("click", () => { CMP = []; syncCmpUI(); });
  $("#cmpGo").addEventListener("click", () => { if (CMP.length >= 2) openCompare(); });
  function bar(label, value, max) {
    return `<div class="c-bar"><span>${label}</span><i style="--v:${Math.round((value / max) * 100)}%"></i></div>`;
  }
  function openCompare() {
    const ps = CMP.map((id) => byId[id]);
    const fuerte = (p) => { const t = sinAcento((p.acorde || "") + " " + p.nombre).replace("eau de parfum", ""); return /elixir|intense|intens|parfum|extrait|oriental|gourmand|tabaco|oud/.test(t) ? 3 : /citric|acuatic|almizclado|jabon|limpio/.test(t) ? 1 : 2; };
    $("#cGrid").style.setProperty("--n", ps.length);
    $("#cGrid").innerHTML = ps.map((p) => `
      <div class="c-col" style="--tint:${p.liquido}">
        <button class="c-img" data-c-open="${p.id}">${bottleSVG(p, "bottle", true)}${decantSVG(p, "5")}</button>
        <p class="brand">${p.marca}</p>
        <h3>${p.nombre}</h3>
        ${p.acorde ? `<p class="acorde">${p.acorde}</p>` : ""}
        <div class="c-tags"><span class="chip-s">${GENEROS[p.genero]}</span>${famTag(p)}</div>
        ${p.duracion ? `<div class="c-bar"><span>Duración</span><i style="--v:${Math.round((p.duracion[1] / 12) * 100)}%"></i><b>${duraTxt(p)}</b></div>` : bar("Intensidad", fuerte(p), 3)}
        ${p.estela ? `<div class="c-bar"><span>Estela</span><i style="--v:${({ suave: 33, moderada: 66, fuerte: 100 })[p.estela]}%"></i><b>${p.estela}</b></div>` : ""}
        <div class="c-notes">${(p.notas || "").split(";").map((t, k, arr) => `<p><b>${arr.length === 3 ? ["Salida", "Corazón", "Fondo"][k] : arr.length === 2 ? ["Salida", "Fondo"][k] : "Notas"}</b>${t.trim()}</p>`).join("")}</div>
        <div class="c-prices">${SIZES.map((s) => `<button class="c-price" data-c-add="${p.id}" data-size="${s}"><small>${s} ml</small><b>${money(p.decant[s])}</b></button>`).join("")}</div>
        <button class="link" data-cmp="${p.id}">Quitar de la comparación</button>
      </div>`).join("");
    openModalEl(cModal);
  }
  cModal.addEventListener("click", (e) => {
    if (e.target.closest("[data-cclose]")) return closeModalEl(cModal);
    const ad = e.target.closest("[data-c-add]");
    if (ad) {
      addToCart({ k: "d", id: ad.dataset.cAdd, size: ad.dataset.size });
      spray($(`[data-c-open="${ad.dataset.cAdd}"] .decant`, cModal), byId[ad.dataset.cAdd].liquido);
      return;
    }
    const op = e.target.closest("[data-c-open]");
    if (op) { closeModalEl(cModal); openProduct(op.dataset.cOpen, "5"); return; }
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeModalEl(sModal); closeModalEl(cModal); } });
  syncCmpUI();

  /* ================= Rueda de notas ================= */
  const RUEDA = [
    ["vainilla", "Vainilla", "#e2b866"], ["citrico", "Cítricos", "#e8d24a"], ["frutal", "Frutas", "#e8875a"],
    ["marino", "Mar", "#5aa6d6"], ["especias", "Especias", "#c0613a"], ["maderas", "Maderas", "#8a6542"],
    ["tabaco", "Tabaco", "#6b4a3a"], ["cafe", "Café", "#7a4a2a"], ["coco", "Tropical", "#4fb3a0"],
    ["flores", "Flores", "#d07aa6"],
  ];
  let wheelRot = 0;
  function buildWheel() {
    const w = $("#wheel");
    if (!w) return;
    const n = RUEDA.length;
    w.innerHTML = RUEDA.map(([k, label, col], i) => {
      const ang = (i / n) * 360;
      const cnt = DECANTS.filter((p) => puntosNotas(p, k) > 0).length;
      return `<button class="w-note" data-note="${k}" data-i="${i}" style="--a:${ang}deg;--c:${col}" aria-label="${label}, ${cnt} perfumes"><span>${label}</span></button>`;
    }).join("") + `<svg class="w-ring" viewBox="0 0 200 200" aria-hidden="true">${RUEDA.map(([, , col], i) => {
      const a0 = (i / n) * Math.PI * 2 - Math.PI / 2 - Math.PI / n, a1 = a0 + (Math.PI * 2) / n;
      const r = 98, ri = 58;
      const p = (rr, aa) => `${100 + rr * Math.cos(aa)} ${100 + rr * Math.sin(aa)}`;
      return `<path d="M${p(r, a0)} A${r} ${r} 0 0 1 ${p(r, a1)} L${p(ri, a1)} A${ri} ${ri} 0 0 0 ${p(ri, a0)} Z" fill="${col}"/>`;
    }).join("")}</svg>`;
    selectNote("vainilla", true);
  }
  function selectNote(k, first) {
    const i = RUEDA.findIndex((r) => r[0] === k);
    const n = RUEDA.length;
    // gira por el camino más corto para dejar la nota arriba
    let target = -(i / n) * 360;
    while (target - wheelRot > 180) target -= 360;
    while (target - wheelRot < -180) target += 360;
    wheelRot = target;
    $("#wheel").style.setProperty("--rot", `${wheelRot}deg`);
    $$(".w-note").forEach((b) => b.classList.toggle("active", b.dataset.note === k));
    const list = DECANTS.map((p) => ({ p, s: puntosNotas(p, k) })).filter((x) => x.s > 0).sort((x, y) => y.s - x.s).map((x) => x.p);
    const [, label, col] = RUEDA[i];
    $("#wheelCenter").innerHTML = `<b style="color:${col}">${label}</b><span>${list.length} perfumes</span>`;
    const row = $("#wheelRow");
    row.innerHTML = list.slice(0, 12).map((p, j) => cardHTML(p, "decant", j)).join("");
    $$(".card", row).forEach((c) => { if (!first) c.classList.add("in"); });
    row.scrollLeft = 0;
    if (first) observe(row);
  }
  $("#wheel") && $("#wheel").addEventListener("click", (e) => {
    const b = e.target.closest("[data-note]");
    if (b) selectNote(b.dataset.note);
  });
  // girar arrastrando
  (() => {
    const w = $("#wheel");
    if (!w) return;
    let drag = null;
    w.addEventListener("pointerdown", (e) => {
      if (e.target.closest("[data-note]") && e.pointerType === "mouse") return;
      const r = w.getBoundingClientRect();
      drag = { cx: r.left + r.width / 2, cy: r.top + r.height / 2, a0: Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)), rot0: wheelRot, moved: false };
    });
    addEventListener("pointermove", (e) => {
      if (!drag) return;
      const a = Math.atan2(e.clientY - drag.cy, e.clientX - drag.cx);
      const d = ((a - drag.a0) * 180) / Math.PI;
      if (Math.abs(d) > 3) drag.moved = true;
      if (!drag.moved) return;
      wheelRot = drag.rot0 + d;
      w.classList.add("dragging");
      w.style.setProperty("--rot", `${wheelRot}deg`);
    });
    addEventListener("pointerup", () => {
      if (!drag) return;
      const moved = drag.moved;
      drag = null;
      w.classList.remove("dragging");
      if (!moved) return;
      const n = RUEDA.length;
      let i = Math.round((-wheelRot / 360) * n) % n;
      if (i < 0) i += n;
      selectNote(RUEDA[i][0]);
    });
  })();
  buildWheel();

  /* ================= Calendario de adviento ================= */
  (() => {
    const cfg = PROMOS.adviento;
    const sec = $("#adviento");
    if (!sec) return;
    if (!cfg || !cfg.activo || !Array.isArray(cfg.dias)) {
      sec.hidden = true;
      $$("[data-advent-link]").forEach((l) => (l.hidden = true));
      return;
    }
    const prueba = new URLSearchParams(location.search).get("adviento") === "prueba";
    const year = cfg.anio || new Date().getFullYear();
    const hoy = new Date();
    const abre = (d) => new Date(year, 11, d);
    const hoyNum = hoy.getFullYear() === year && hoy.getMonth() === 11 ? hoy.getDate() : 0;
    let abiertos = new Set();
    const disponible = (d) => prueba || d === hoyNum || abiertos.has(d);
    const yaPaso = (d) => !prueba && hoy >= abre(d) && d !== hoyNum && !abiertos.has(d);
    try { abiertos = new Set(JSON.parse(localStorage.getItem("mf-advent") || "[]")); } catch {}
    const guardar = () => { try { localStorage.setItem("mf-advent", JSON.stringify([...abiertos])); } catch {} };
    // orden revuelto (siempre el mismo), como un calendario de verdad
    const orden = cfg.dias.map((_, i) => i + 1).sort((x, y) => ((x * 7919) % 31) - ((y * 7919) % 31));
    const ICONOS = {
      tip: '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3Z"/></svg>',
      dato: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
      juego: '<svg viewBox="0 0 24 24"><path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7Z"/></svg>',
      premio: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="9" width="18" height="12" rx="2"/><path d="M3 13h18M12 9v12M12 9c-2-5-7-5-6-1 1 2 6 1 6 1Zm0 0c2-5 7-5 6-1-1 2-6 1-6 1Z"/></svg>',
    };
    // Premios de casillas que ya estaban abiertas
    if (!prueba) abiertos.forEach((d) => disponible(d) && ganarPremio(d));
    const COLORES = ["#a8322f", "#2f6b3a", "#b8862e", "#7a2a2a", "#2c4a6e", "#8a3a52"];
    const diaHoy = hoy.getFullYear() === year && hoy.getMonth() === 11 ? hoy.getDate() : 0;

    function render() {
      const html = orden.map((d, k) => {
        const info = cfg.dias[d - 1];
        const ok = disponible(d), open = abiertos.has(d);
        const p = info.perfume && byId[info.perfume];
        const pr = info.premio;
        const back = info.tipo === "premio" ? `<span class="door-ico door-prize">${ICONOS.premio}</span>`
          : p ? `<span class="door-img">${bottleSVG(p)}</span>` : `<span class="door-ico">${ICONOS[info.tipo] || ICONOS.dato}</span>`;
        const paso = yaPaso(d);
        return `<button class="door${ok ? " ok" : " locked"}${paso ? " past" : ""}${open ? " open" : ""}${d === diaHoy && !open ? " today" : ""}${d === 24 ? " big" : ""}" data-day="${d}"
          style="--i:${k};--c:${COLORES[(k + Math.floor(k / 6) * 2 + (d % 3)) % COLORES.length]};--r:${((d * 37) % 7) - 3}deg" aria-label="Día ${d}${ok ? "" : paso ? ", ya pasó" : ", se abre el " + d + " de diciembre"}">
          <span class="door-back${pr ? " has-prize" : ""}">${back}<small>${pr ? pr.titulo : info.titulo}</small>${pr && info.tipo !== "premio" ? '<i class="door-tag">premio</i>' : ""}</span>
          <span class="door-front"><b class="hand">${d}</b><small>${ok ? (open ? "abierta" : "¡ábreme!") : paso ? "ya pasó" : "dic"}</small>${ok || paso ? "" : '<i class="lock"></i>'}</span>
        </button>`;
      }).join("");
      $$(".advent-grid").forEach((g) => (g.innerHTML = html));
      renderWallet();
      const sub = $("#adventSub");
      if (prueba) sub.textContent = "Modo de prueba: todas las casillas están abiertas.";
      else if (hoy < abre(1)) {
        const dias = Math.ceil((abre(1) - hoy) / 86400000);
        sub.textContent = `La primera casilla se abre el 1 de diciembre${dias > 0 ? ` · falta${dias === 1 ? "" : "n"} ${dias} día${dias === 1 ? "" : "s"}` : ""}.`;
      } else if (diaHoy && diaHoy <= 24) sub.textContent = `Hoy es ${diaHoy} de diciembre: abre tu casilla de hoy. Cada día hay una sorpresa nueva 🎁`;
      else sub.textContent = "¡Gracias por acompañarnos este diciembre!";
    }

    const aModal = $("#aModal"), aBody = $("#aBody");
    // Escenario del regalo: se acerca, espera a que lo toques, tiembla, explota en confeti y aparece el premio
    function regaloAnimado(d, listo) {
      const info = cfg.dias[d - 1];
      const esPremio = !!info.premio;
      const st = document.createElement("div");
      st.className = "gstage";
      st.setAttribute("role", "dialog");
      st.setAttribute("aria-label", `Regalo del día ${d}`);
      st.innerHTML = `
        <div class="gs-rays"></div>
        <div class="gs-glow"></div>
        <div class="gs-sparks">${Array.from({ length: 14 }, (_, k) => `<i style="--a:${k * 26}deg;--d:${(k % 5) * 0.35}s;--r:${110 + (k % 4) * 26}px"></i>`).join("")}</div>
        <p class="gs-day"><span class="hand">día</span> ${d}</p>
        <button class="gs-gift" type="button" aria-label="Abrir el regalo">
          <span class="gs-shadow"></span>
          <span class="gs-box"><i class="gs-rib"></i></span>
          <span class="gs-lid"><i class="gs-rib"></i><i class="gs-bow"></i></span>
        </button>
        <p class="gs-hint">${esPremio ? "Hay un premio adentro…" : "¿Qué habrá adentro?"} <b>Toca para abrir ✨</b></p>
        <button class="gs-skip" type="button">Saltar</button>
        <div class="gs-flash"></div>`;
      document.body.appendChild(st);
      document.body.classList.add("modal-open");
      requestAnimationFrame(() => st.classList.add("in"));
      const gift = $(".gs-gift", st);
      let abierto = false;
      const auto = setTimeout(() => abrir(), 6500);
      function confeti() {
        const r = gift.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * 0.35;
        const colores = ["#e2b866", "#f6e2b8", "#c0392b", "#2f8a4a", "#ffffff", "#e3925a"];
        for (let k = 0; k < 70; k++) {
          const c = document.createElement("i");
          c.className = "gs-conf";
          c.style.background = colores[k % colores.length];
          c.style.left = cx + "px"; c.style.top = cy + "px";
          if (k % 3 === 0) c.style.borderRadius = "50%";
          st.appendChild(c);
          const ang = Math.random() * Math.PI * 2, vel = 160 + Math.random() * 320;
          const dx = Math.cos(ang) * vel, dy = Math.sin(ang) * vel - 180;
          c.animate([
            { transform: "translate(-50%,-50%) rotate(0) scale(1)", opacity: 1 },
            { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${Math.random() * 720}deg) scale(1)`, opacity: 1, offset: 0.55 },
            { transform: `translate(calc(-50% + ${dx * 1.15}px), calc(-50% + ${dy + 360}px)) rotate(${Math.random() * 1080}deg) scale(.7)`, opacity: 0 },
          ], { duration: 1500 + Math.random() * 700, easing: "cubic-bezier(.15,.7,.4,1)", fill: "forwards" });
        }
      }
      function abrir() {
        if (abierto) return;
        abierto = true;
        clearTimeout(auto);
        st.classList.add("shaking");
        setTimeout(() => {
          st.classList.remove("shaking");
          st.classList.add("burst");
          confeti();
        }, 1100);
        setTimeout(() => { st.classList.add("out"); listo(); }, 2000);
        setTimeout(() => st.remove(), 2700);
      }
      gift.addEventListener("click", abrir);
      $(".gs-skip", st).addEventListener("click", () => { clearTimeout(auto); abierto = true; st.remove(); listo(); });
    }

    function mostrar(d, nuevo) {
      const info = cfg.dias[d - 1];
      const pr = info.premio;
      ganarPremio(d);
      const p = info.perfume && byId[info.perfume];
      aBody.innerHTML = `<div class="a-reveal">
        <div class="a-day"><span class="hand">día</span><b>${d}</b><small>de diciembre</small></div>
        <p class="eyebrow">${info.titulo}</p>
        ${p ? `<div class="a-prod" style="--tint:${p.liquido}"><div class="a-stage">${bottleSVG(p, "bottle", true)}${p.decant ? decantSVG(p, "5") : ""}</div>
            <p class="brand">${p.marca}</p><h3 id="aTitle">${p.nombre}</h3>${p.acorde ? `<p class="acorde">${p.acorde}</p>` : ""}</div>`
          : `<h3 id="aTitle" class="a-title">${info.titulo}</h3>`}
        <p class="a-text">${info.texto}</p>
        ${pr ? (() => {
          const usado = CUP.usados.includes(d), activo = CUP.activo === d;
          return `<div class="a-ticket">
            <span class="at-label">Tu premio de hoy</span>
            <b class="at-title">${pr.titulo}</b>
            ${pr.detalle ? `<span class="at-detail">${pr.detalle}</span>` : ""}
            <span class="at-code">${pr.codigo}</span>
            <small class="at-rules">${REGLAS}</small>
          </div>
          <div class="a-btns a-btns-prize">
            ${usado ? '<span class="at-state">Ya usaste este premio</span>'
              : activo ? `<span class="at-state on">Ya está en tu pedido ✓</span><button class="btn" data-a-cart>Ver mi pedido</button>`
              : `<button class="btn" data-a-use="${d}">Usar en mi pedido</button><button class="btn btn-line" data-aclose>Lo guardo para otro pedido</button>`}
          </div>`;
        })() : ""}
        <div class="a-btns">
          ${p ? `<button class="btn" data-a-view="${p.id}">Ver perfume</button>${p.decant ? `<button class="btn btn-line" data-a-add="${p.id}">Agregar 5 ml · ${money(p.decant["5"])}</button>` : ""}` : ""}
          ${info.link ? `<a class="btn${p ? " btn-line" : ""}" href="${info.link}" data-aclose>${info.boton || "Ver"}</a>` : ""}
        </div></div>`;
      aBody.classList.remove("is-gifting");
      aBody.classList.toggle("revealed", !!nuevo && !reduceMotion);
      openModalEl(aModal);
      sparkle($(".a-day", aBody));
    }
    const onDoor = (e) => {
      const door = e.target.closest(".door");
      if (!door) return;
      const d = +door.dataset.day;
      if (!disponible(d)) {
        if (!reduceMotion) door.animate([{ transform: "rotate(var(--r))" }, { transform: "rotate(calc(var(--r) - 4deg))" }, { transform: "rotate(calc(var(--r) + 4deg))" }, { transform: "rotate(var(--r))" }], { duration: 380 });
        toast(yaPaso(d) ? "Esta casilla ya pasó. Vuelve mañana por una nueva 🎁" : `Esta casilla se abre el ${d} de diciembre`);
        return;
      }
      if (!abiertos.has(d)) {
        abiertos.add(d); guardar();
        $$(`.door[data-day="${d}"]`).forEach((x) => { x.classList.add("open"); x.classList.remove("today"); $(".door-front small", x).textContent = "abierta"; });
        $$(`.door[data-day="${d}"]`).forEach((x) => x.classList.add("opening"));
        if (reduceMotion) mostrar(d, false);
        else setTimeout(() => regaloAnimado(d, () => mostrar(d, true)), 450);
      } else mostrar(d);
    };
    $$(".advent-grid").forEach((g) => g.addEventListener("click", onDoor));

    // El calendario se abre en su propia página (#calendario); la pestaña lateral y el menú llevan ahí
    const advPanel = $("#calendario"), advTab = $("#advTab");
    const tabDay = $("#advTabDay");
    if (tabDay) tabDay.textContent = prueba ? "prueba" : diaHoy && diaHoy <= 24 ? `hoy: ${diaHoy}` : hoy < abre(1) ? "1 dic" : "";
    if (advTab && diaHoy && diaHoy <= 24 && !abiertos.has(diaHoy)) advTab.classList.add("pending");
    let calScroll = 0, calPushed = false;
    function advOpen(on, fromHash, sinScroll) {
      if (!advPanel) return;
      const abierto = document.body.classList.contains("view-cal");
      if (on) {
        if (!abierto) {
          if (document.body.classList.contains("view-all")) closeAll(true, true);
          calScroll = scrollY;
          document.body.classList.add("view-cal");
          advPanel.hidden = false;
          advPanel.classList.add("open", "entering");
          setTimeout(() => advPanel.classList.remove("entering"), 1100);
          scrollTo(0, 0);
          $("#advPanelSub").textContent = $("#adventSub").textContent;
          if (advTab) { advTab.classList.remove("pending"); advTab.setAttribute("aria-expanded", "true"); }
        }
        if (!fromHash && location.hash !== "#calendario") { history.pushState(null, "", "#calendario"); calPushed = true; }
      } else {
        if (!abierto) return;
        document.body.classList.remove("view-cal");
        advPanel.hidden = true;
        advPanel.classList.remove("open");
        if (advTab) advTab.setAttribute("aria-expanded", "false");
        if (!fromHash) {
          if (calPushed && !sinScroll) history.back();
          else history.replaceState(null, "", location.pathname + location.search);
        }
        calPushed = false;
        if (!sinScroll) requestAnimationFrame(() => scrollTo(0, calScroll));
      }
    }
    advRoute = advOpen;
    if (advTab) advTab.addEventListener("click", () => advOpen(true));
    $$("[data-open-cal]").forEach((l) => l.addEventListener("click", (e) => { e.preventDefault(); advOpen(true); }));
    // Un enlace a otra sección (desde la página del calendario) la cierra y te lleva ahí
    document.addEventListener("click", (e) => {
      const l = e.target.closest('a[href^="#"]');
      if (l && document.body.classList.contains("view-cal") && l.getAttribute("href") !== "#calendario") advOpen(false, false, true);
    }, true);
    // Mientras deslizas se asoma solo la flechita (para no tapar las tarjetas) y vuelve al detenerte
    let peekT;
    if (advTab) addEventListener("scroll", () => {
      if (advPanel.classList.contains("open")) return;
      advTab.classList.add("peek");
      clearTimeout(peekT);
      peekT = setTimeout(() => advTab.classList.remove("peek"), 900);
    }, { passive: true });
    $$("[data-advclose]").forEach((b) => b.addEventListener("click", () => advOpen(false)));
    $$(".nav-advent").forEach((l) => l.addEventListener("click", (e) => { e.preventDefault(); advOpen(true); }));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && aModal.hidden && document.body.classList.contains("view-cal")) advOpen(false);
    });
    aModal.addEventListener("click", (e) => {
      if (e.target.closest("[data-aclose]")) return closeModalEl(aModal);
      const v = e.target.closest("[data-a-view]");
      if (v) { closeModalEl(aModal); return openProduct(v.dataset.aView, "5"); }
      const ad = e.target.closest("[data-a-add]");
      if (ad) { addToCart({ k: "d", id: ad.dataset.aAdd, size: "5" }); spray($(".a-stage .decant", aBody), byId[ad.dataset.aAdd].liquido); }
      const us = e.target.closest("[data-a-use]");
      if (us) { usarPremio(+us.dataset.aUse); mostrar(+us.dataset.aUse); return; }
      if (e.target.closest("[data-a-cart]")) { closeModalEl(aModal); advOpen(false); openCart(true); }
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModalEl(aModal); });
    render();
  })();

  function avisame(p) {
    const phone = (CFG.whatsapp || "").replace(/\D/g, "");
    if (!phone) return toast("Pronto podrás pedir aviso por WhatsApp");
    open(`https://wa.me/${phone}?text=${encodeURIComponent(`Hola, ¿me avisas cuando vuelva a haber decant de ${p.marca} ${p.nombre}?`)}`, "_blank", "noopener");
  }

  /* ================= Visitas (Cloudflare Web Analytics, sin cookies) ================= */
  if (/^[a-f0-9]{32}$/i.test(String(CFG.analytics || "").trim())) {
    const s = document.createElement("script");
    s.defer = true;
    s.src = "https://static.cloudflareinsights.com/beacon.min.js";
    s.dataset.cfBeacon = JSON.stringify({ token: CFG.analytics.trim() });
    document.head.appendChild(s);
  }

  /* ================= Interruptor de la tienda, tiempos y textos de pago ================= */
  (() => {
    const T = CFG.tiempos || {};
    $$("[data-tiempo]").forEach((el) => { if (T[el.dataset.tiempo]) el.textContent = T[el.dataset.tiempo]; });
    if ((TIENDA.modo === "aviso" || TIENDA.modo === "pausa") && TIENDA.mensaje || TIENDA.modo === "pausa") {
      const n = $("#storeNote");
      n.textContent = (TIENDA.modo === "pausa" ? "⏸️ " : "📢 ") + (TIENDA.mensaje || "Por ahora no estoy tomando pedidos. ¡Vuelvo pronto!");
      n.classList.toggle("pausa", TIENDA.modo === "pausa");
      n.hidden = false;
    }
    if (String(CFG.checkout || "").trim()) {
      const p4 = $("#paso4");
      if (p4) p4.querySelector("div").innerHTML = `<strong>Paga ahí mismo</strong><p>Con tarjeta, OXXO o transferencia, seguro con Mercado Pago. Preparo tu pedido en ${T.prepara || "1 a 2 días hábiles"} y te mando tu número de rastreo.</p>`;
      const fp = $("#faqPago");
      if (fp) fp.innerHTML = "Directo en la página, con <b>Mercado Pago</b>: tarjeta de crédito o débito, efectivo en OXXO, transferencia o tu saldo de Mercado Pago. Tus datos de tarjeta los recibe Mercado Pago, no esta página. En cuanto se confirma tu pago, preparo y envío tu pedido.";
    }
    const wa = $("#waFloat");
    if (wa && CFG.whatsapp) {
      wa.href = `https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent("¡Hola Matt! Tengo una duda sobre envío o mi pedido: ")}`;
      wa.hidden = false;
      // Antes de abrir WhatsApp: si no sabe cuál elegir, lo mando al test, la rueda o Sorpréndeme
      const menu = document.createElement("div");
      menu.className = "wa-menu"; menu.hidden = true; menu.setAttribute("role", "menu");
      menu.innerHTML = `<p class="wa-menu-t">¿En qué te ayudo?</p>
        <p class="wa-menu-s">🔎 No sé cuál elegir</p>
        <button type="button" data-wa-ir="quiz">✦ Hacer el test <small>5 preguntas y te digo cuáles van contigo</small></button>
        <button type="button" data-wa-ir="notas">◎ Rueda de aromas <small>elige lo que te gusta oler</small></button>
        <button type="button" data-wa-ir="sorpresa">🎲 Sorpréndeme <small>te elijo uno al azar</small></button>
        <button type="button" data-wa-ir="favoritos-matt">★ Favoritos de Matt <small>los que más recomiendo</small></button>
        <a class="wa-menu-wa" href="${wa.href}" target="_blank" rel="noopener">📦 Duda de envío o de mi pedido <small>Abrir WhatsApp</small></a>`;
      document.body.appendChild(menu);
      const cerrar = () => { menu.hidden = true; wa.setAttribute("aria-expanded", "false"); };
      wa.setAttribute("aria-haspopup", "menu");
      wa.addEventListener("click", (e) => {
        e.preventDefault();
        menu.hidden = !menu.hidden; wa.setAttribute("aria-expanded", String(!menu.hidden));
      });
      menu.addEventListener("click", (e) => {
        const b = e.target.closest("[data-wa-ir]");
        if (e.target.closest(".wa-menu-wa")) return cerrar();
        if (!b) return;
        cerrar();
        const ir = b.dataset.waIr;
        if (ir === "sorpresa") return surprise(DECANTS.filter((p) => !agotado(p)), "");
        const sec = document.getElementById(ir);
        if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      document.addEventListener("click", (e) => { if (!menu.hidden && !menu.contains(e.target) && !wa.contains(e.target)) cerrar(); });
      document.addEventListener("keydown", (e) => { if (e.key === "Escape") cerrar(); });
    }
  })();

  /* ================= Barra de promoción ================= */
  if (PROMOS.barra) {
    let closed = false;
    try { closed = sessionStorage.getItem("mf-bar") === PROMOS.barra; } catch {}
    const bar = $("#promoBar");
    // La barra se queda pegada arriba junto con el menú (no desaparece al deslizar)
    const medirBarra = () => document.documentElement.style.setProperty("--pb-h", bar.hidden ? "0px" : bar.offsetHeight + "px");
    const textoBarra = () => {
      const corta = PROMOS.barraCorta && matchMedia("(max-width: 760px)").matches;
      $("#promoText").textContent = corta ? PROMOS.barraCorta : PROMOS.barra;
      medirBarra();
    };
    if (!closed) {
      bar.hidden = false;
      textoBarra();
      addEventListener("resize", textoBarra);
    }
    $("#promoClose").addEventListener("click", () => {
      bar.hidden = true;
      medirBarra();
      try { sessionStorage.setItem("mf-bar", PROMOS.barra); } catch {}
    });
  }

  /* ================= Navidad ================= */
  const nav = PROMOS.navidad;
  if (!nav || !nav.activa) {
    $("#navidad").remove();
  } else {
    $("#xmasTitle").innerHTML = nav.titulo;
    $("#xmasText").textContent = nav.texto;
    if (!reduceMotion) {
      $("#navidad .snow").innerHTML = Array.from({ length: 46 }, () =>
        `<i style="left:${(Math.random() * 100).toFixed(1)}%;--s:${(2 + Math.random() * 4).toFixed(1)}px;animation-duration:${(7 + Math.random() * 9).toFixed(1)}s;animation-delay:${(-Math.random() * 14).toFixed(1)}s;opacity:${(0.35 + Math.random() * 0.6).toFixed(2)}"></i>`).join("");
    }
    // Cuenta regresiva en la portada: tarjetas que giran y nieve al tocarla
    const end = new Date(nav.fecha).getTime();
    const units = [86400000, 3600000, 60000, 1000];
    const xcd = $("#xcd");
    const tick = () => {
      let d = end - Date.now();
      if (!(d > 0)) { if (xcd) { $("#xcdMsg").textContent = "¡Feliz Navidad! 🎁"; $(".xcd-row", xcd).hidden = true; } return false; }
      const vals = units.map((u) => { const n = Math.floor(d / u); d -= n * u; return n; });
      $$("#xcd b").forEach((b, k) => {
        const v = String(vals[k]).padStart(2, "0");
        if (b.textContent === v) return;
        b.textContent = v;
        if (!reduceMotion) { const c = b.parentElement; c.classList.remove("flip"); void c.offsetWidth; c.classList.add("flip"); }
      });
      return true;
    };
    if (xcd && tick()) setInterval(tick, 1000);
    // Easter egg: al tocar el reloj cae una nevada rápida en toda la pantalla
    let nevando = false;
    function nevadaRapida() {
      if (nevando) return;
      nevando = true;
      const c = document.createElement("canvas");
      c.className = "snow-burst";
      document.body.appendChild(c);
      const x = c.getContext("2d");
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const W = innerWidth, H = innerHeight;
      c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
      // copo pre-dibujado (blanco con orilla suave) para que sea rápido aunque sean muchos
      const S = 32, spr = document.createElement("canvas");
      spr.width = spr.height = S;
      const sx = spr.getContext("2d"), g = sx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
      g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.55, "rgba(255,255,255,.95)");
      g.addColorStop(0.75, "rgba(150,175,200,.45)"); g.addColorStop(1, "rgba(150,175,200,0)");
      sx.fillStyle = g; sx.fillRect(0, 0, S, S);
      const N = Math.min(1500, Math.round((W * H) / 520));
      const DUR = 2300;
      const flakes = Array.from({ length: N }, () => {
        const r = 1.6 + Math.random() ** 2 * 5;
        return { x: Math.random() * (W + 160) - 80, y: -10 - Math.random() * H * 0.75, r,
          vy: (H / 1000) * (1.5 + r * 0.18 + Math.random() * 0.5), ph: Math.random() * 6.28, sw: 0.6 + Math.random() * 1.4, a: 0.7 + Math.random() * 0.3 };
      });
      const t0 = performance.now();
      let last = t0;
      const frame = (t) => {
        const dt = Math.min(40, t - last); last = t;
        const k = (t - t0) / DUR;
        x.clearRect(0, 0, W, H);
        const fade = k > 0.65 ? Math.max(0, 1 - (k - 0.65) / 0.35) : 1;
        for (const f of flakes) {
          f.ph += 0.005 * dt; f.y += f.vy * dt * 0.55; f.x += (Math.sin(f.ph) * f.sw + 0.5) * dt * 0.06;
          if (f.y < -12 || f.y > H + 12) continue;
          x.globalAlpha = f.a * fade;
          const d = f.r * 2.6;
          x.drawImage(spr, f.x - d / 2, f.y - d / 2, d, d);
        }
        if (k < 1) requestAnimationFrame(frame);
        else { c.remove(); nevando = false; }
      };
      requestAnimationFrame(frame);
    }
    if (xcd) xcd.addEventListener("click", () => {
      xcd.classList.remove("pop"); void xcd.offsetWidth; xcd.classList.add("pop");
      if (!reduceMotion) nevadaRapida();
    });
  }

  /* ================= Destacados en pestañas ================= */
  var featTab = "best";
  const nuevos = [...NEW].map((id) => byId[id]).filter(Boolean);
  function tabList(t) {
    if (t === "best") return BEST.map((id) => byId[id]);
    if (t === "new") return nuevos;
    return RECENT.map((id) => byId[id]).filter(Boolean);
  }
  function moveFtabInk() {
    const t = $(".ftab.active"), ink = $("#ftabInk");
    if (t && ink) { ink.style.width = t.offsetWidth + "px"; ink.style.transform = `translateX(${t.offsetLeft}px)`; }
  }
  // Fila "Los favoritos de Matt"
  (() => {
    const row = $("#mattRow");
    const favs = (MATT.favoritos || []).map((f) => byId[f.id]).filter((p) => p && p.decant);
    if (!row || !favs.length) { const s = $("#favoritos-matt"); if (s) s.hidden = true; return; }
    row.innerHTML = favs.map((p, i) => cardHTML(p, "decant", i)).join("");
    observe(row);
  })();
  if (MATT.tiktok) {
    const h = "@" + MATT.tiktok.replace(/^@/, "");
    if ($("#mattTikTok")) $("#mattTikTok").href = TT_URL;
    if ($("#mattHandle")) $("#mattHandle").textContent = h;
  }

  function renderTab(t, animate) {
    featTab = t;
    $$(".ftab").forEach((b) => { const on = b.dataset.tab === t; b.classList.toggle("active", on); b.setAttribute("aria-selected", String(on)); });
    moveFtabInk();
    $("#recentClear").hidden = t !== "recent";
    const row = $("#tabRow");
    const list = tabList(t);
    row.innerHTML = list.map((p, i) => cardHTML(p, p.decant ? "decant" : "completo", i)).join("");
    $$(".card", row).forEach((c) => { if (animate) c.classList.add("in"); });
    row.scrollLeft = 0;
    if (!animate) observe(row);
    else if (!reduceMotion) row.animate([{ opacity: 0, transform: "translateX(24px)" }, { opacity: 1, transform: "none" }], { duration: 380, easing: "cubic-bezier(.2,.8,.2,1)" });
  }
  $$(".ftab").forEach((b) => b.addEventListener("click", () => renderTab(b.dataset.tab, true)));
  addEventListener("resize", moveFtabInk);
  if (!nuevos.length) $("#tabNew").hidden = true;
  $$(".arrow[data-row]").forEach((b) => b.addEventListener("click", () => {
    const row = document.getElementById(b.dataset.row);
    if (row) row.scrollBy({ left: +b.dataset.dir * row.clientWidth * 0.8, behavior: smooth });
  }));
  renderTab("best", false);

  /* ================= Kits ================= */
  const kitPrices = (items) => window.PEDIDO.precioKit(items);
  const priceBlock = ({ full, price }) =>
    `${full > price ? `<s>${money(full)}</s>` : ""}<strong>${money(price)}</strong>${full > price ? `<em>Ahorras ${money(full - price)}</em>` : ""}`;
  const kitOk = (items) => Array.isArray(items) && items.length > 0 && items.every(([id, s]) => byId[id] && byId[id].decant && byId[id].decant[s]);
  const kits = (PROMOS.kits || []).filter((k) => kitOk(k.items));
  if (KIT_DESC) $("#kitLead").textContent = `con ${Math.round(KIT_DESC * 100)}% de descuento`;

  $("#kitsGrid").innerHTML = kits.map((k, i) => `
    <article class="kit reveal" style="--d:${(i % 3) * 80}ms;--tint:${byId[k.items[0][0]].liquido}" data-kit="${i}">
      <div class="kit-art">
        ${k.items.map(([id, s]) => decantSVG(byId[id], s)).join("")}
        <svg class="bow" viewBox="0 0 60 40" aria-hidden="true"><path d="M30 20C20 4 4 6 6 18c2 10 16 6 24 2Zm0 0c10-16 26-14 24-2-2 10-16 6-24 2Z"/><path d="M30 20l-8 18M30 20l8 18"/><circle cx="30" cy="20" r="4"/></svg>
      </div>
      <div class="kit-body">
        <span class="kit-tag">${k.etiqueta || "Kit"}</span>
        <h3>${k.nombre}</h3>
        <p>${k.descripcion || ""}</p>
        <ul class="kit-items">${k.items.map(([id, s]) => `<li><i class="dot" style="background:${byId[id].liquido}"></i><span>${byId[id].marca} ${byId[id].nombre}</span><b>${s} ml</b></li>`).join("")}</ul>
        <div class="kit-price">${priceBlock(kitPrices(k.items))}</div>
        <button class="btn btn-block" data-kit-add>Agregar kit</button>
      </div>
    </article>`).join("");
  $("#kitsGrid").addEventListener("click", (e) => {
    const b = e.target.closest("[data-kit-add]");
    if (!b) return;
    const el = b.closest(".kit"), k = kits[+el.dataset.kit];
    addToCart({ k: "k", name: k.nombre, items: k.items });
    spray($(".kit-art .decant:nth-child(2)", el), byId[k.items[1 % k.items.length][0]].liquido);
  });

  // Arma tu kit: mínimo 3 decants, y se pueden agregar más (hasta KIT_MAX)
  const KIT_MIN = 3, KIT_MAX = 6;
  const bState = { size: "5", ids: ["", "", ""] };
  const options = DECANTS.slice().sort((a, b) => (a.marca + a.nombre).localeCompare(b.marca + b.nombre, "es"));
  const optsHTML = options.map((p) => `<option value="${p.id}">${p.marca} · ${p.nombre}</option>`).join("");
  function renderSlots() {
    const box = $("#bSlots");
    box.innerHTML = bState.ids.map((id, k) => `
      <label class="${k >= KIT_MIN ? "extra" : ""}"><span>${k + 1}</span>
        <select aria-label="Perfume ${k + 1}" data-slot="${k}"><option value="">Elige el perfume ${k + 1}</option>${optsHTML}</select>
        ${k >= KIT_MIN ? `<button type="button" class="b-del" data-del="${k}" aria-label="Quitar perfume ${k + 1}">✕</button>` : ""}
      </label>`).join("") +
      (bState.ids.length < KIT_MAX ? `<button type="button" class="b-more" data-more>+ Agregar otro perfume <small>(hasta ${KIT_MAX})</small></button>` : `<p class="b-max">Llegaste al máximo de ${KIT_MAX} perfumes por kit.</p>`);
    $$("select", box).forEach((sel) => (sel.value = bState.ids[+sel.dataset.slot]));
  }
  $("#bSlots").addEventListener("change", (e) => {
    const sel = e.target.closest("select[data-slot]");
    if (!sel) return;
    bState.ids[+sel.dataset.slot] = sel.value;
    renderBuilder();
  });
  $("#bSlots").addEventListener("click", (e) => {
    if (e.target.closest("[data-more]")) {
      bState.ids.push("");
      renderSlots(); renderBuilder();
      const last = $$("#bSlots select").pop();
      if (last) last.focus();
      return;
    }
    const d = e.target.closest("[data-del]");
    if (d) { bState.ids.splice(+d.dataset.del, 1); renderSlots(); renderBuilder(); }
  });
  $("#bSizes").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    bState.size = b.dataset.size;
    $$("#bSizes button").forEach((x) => x.classList.toggle("active", x === b));
    renderBuilder();
  });
  function renderBuilder() {
    const items = bState.ids.map((id) => (id ? [id, bState.size] : null));
    const pv = $("#bPreview");
    pv.dataset.n = items.length;
    pv.innerHTML = items.map((it, k) => (it ? decantSVG(byId[it[0]], it[1]) : `<div class="slot-empty">${k + 1}</div>`)).join("");
    const chosen = items.filter(Boolean);
    const listo = chosen.length === items.length && chosen.length >= KIT_MIN;
    const faltan = items.length - chosen.length;
    $("#bTotal").innerHTML = listo
      ? priceBlock(kitPrices(chosen))
      : `<span class="b-hint">${chosen.length ? `Elige ${faltan} más` : `Elige ${items.length} decants`}${KIT_DESC ? ` para tu ${Math.round(KIT_DESC * 100)}% de descuento` : ""}</span>`;
    $("#bAdd").disabled = !listo;
    $("#bAdd").textContent = listo ? `Agregar mi kit de ${chosen.length}` : "Agregar mi kit";
  }
  $("#bAdd").addEventListener("click", () => {
    const items = bState.ids.map((id) => [id, bState.size]);
    addToCart({ k: "k", name: items.length > KIT_MIN ? `Kit personalizado de ${items.length}` : "Kit personalizado", items });
    spray($("#bPreview .decant:nth-child(2)"), byId[items[1][0]].liquido);
  });
  renderSlots();
  renderBuilder();

  /* ================= Botón flotante del quiz ================= */
  const fab = $("#quizFab");
  let quizVisible = false, heroVisible = true;
  function syncFab() { fab.classList.toggle("show", !heroVisible && !quizVisible && qStep < QUESTIONS.length); }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([en]) => { quizVisible = en.isIntersecting; syncFab(); }, { threshold: 0.15 }).observe($("#quiz"));
    new IntersectionObserver(([en]) => { heroVisible = en.isIntersecting; syncFab(); }).observe($(".hero"));
  }
  fab.addEventListener("click", (e) => { e.preventDefault(); $("#quiz").scrollIntoView({ behavior: smooth }); });

  /* ================= Pedido ================= */
  const validItem = (i) => (i.k === "k" ? kitOk(i.items) : byId[i.id] && (i.k === "c" || byId[i.id].decant));
  const sameItem = (a, b) => a.k === b.k && (a.k === "k" ? JSON.stringify(a.items) === JSON.stringify(b.items) : a.id === b.id && a.size === b.size);
  function info(i) {
    if (i.k === "k") {
      return { kind: "Kit", cls: "is-kit", name: i.name, label: i.items.map(([id, s]) => `${byId[id].nombre} ${s} ml`).join(" + "), price: kitPrices(i.items).price };
    }
    const p = byId[i.id];
    if (i.k === "d") return { kind: "Decant", cls: "is-decant", name: `${p.marca} ${p.nombre}`, label: `Decant ${i.size} ml`, price: p.decant[i.size] };
    return { kind: "Completo", cls: "is-full", name: `${p.marca} ${p.nombre}`, label: `Botella completa ${p.ml} ml`, price: p.precio };
  }

  let cart = [];
  let lastPremio = null;
  let PAGAR = null;
  try {
    cart = JSON.parse(localStorage.getItem("mf-cart") || "[]").map((i) => ({ k: i.k || "d", ...i })).filter(validItem);
  } catch { cart = []; }
  const save = () => { try { localStorage.setItem("mf-cart", JSON.stringify(cart)); } catch {} };

  function mlEnPedido(id) {
    return cart.reduce((n, i) => {
      if (i.k === "d" && i.id === id) return n + EST.mlPara(i.size) * i.qty;
      if (i.k === "k") return n + i.items.filter(([x]) => x === id).reduce((m, [, s]) => m + EST.mlPara(s), 0) * i.qty;
      return n;
    }, 0);
  }
  function faltaStock(item) {
    if (!EST) return null;
    const pares = item.k === "d" ? [[item.id, item.size]] : item.k === "k" ? item.items : [];
    for (const [id, s] of pares) {
      const st = stockOf(byId[id]);
      if (!st) continue;
      const libre = st.ml - mlEnPedido(id) - (item.k === "k" ? pares.filter(([x]) => x === id).reduce((m, [, z]) => m + EST.mlPara(z), 0) - EST.mlPara(s) : 0);
      if (libre < EST.mlPara(s)) return `Ya no alcanza ${byId[id].nombre} para otro decant de ${s} ml`;
    }
    return null;
  }
  function addToCart(item) {
    const falta = faltaStock(item);
    if (falta) { toast(falta); return; }
    const found = cart.find((i) => sameItem(i, item));
    if (found) found.qty++;
    else cart.push({ ...item, qty: 1 });
    save();
    renderCart();
    if (!reduceMotion) $("#cartCount").animate([{ transform: "scale(1)" }, { transform: "scale(1.5)" }, { transform: "scale(1)" }], { duration: 400 });
    toast(`${item.k === "k" ? item.name : byId[item.id].nombre} agregado al pedido`);
  }

  function renderCart() {
    const rows = cart.map((i) => ({ i, f: info(i) }));
    const count = cart.reduce((n, i) => n + i.qty, 0);
    const subtotal = rows.reduce((n, { i, f }) => n + (f.price || 0) * i.qty, 0);
    const prem = calcPremio(rows);
    const vale = prem && !prem.falta;
    const productos = subtotal - (vale ? prem.desc : 0);
    const envioCosto = cart.length ? window.PEDIDO.envio(CO.entrega, productos, !!(vale && prem.envioGratis)) : 0;
    const total = productos + envioCosto;
    lastPremio = vale ? prem : null;
    renderEnvio(productos, envioCosto);
    const toQuote = rows.filter(({ f }) => !f.price).length;
    hayCotizar = toQuote > 0;
    $("#cartCount").textContent = count;
    $("#cartTotal").textContent = money(total);
    // Premio del calendario dentro del pedido
    const cb = $("#cuponBox");
    if (cb) {
      const libres = disponiblesCup().filter((d) => d !== CUP.activo);
      if (prem) {
        cb.innerHTML = `<div class="cup-ticket${vale ? "" : " off"}">
            <span class="cup-ico"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="9" width="18" height="12" rx="2"/><path d="M3 13h18M12 9v12M12 9c-2-5-7-5-6-1 1 2 6 1 6 1Zm0 0c2-5 7-5 6-1-1 2-6 1-6 1Z"/></svg></span>
            <div class="cup-txt"><b>${prem.pr.titulo}</b><small>Premio del día ${prem.d} · ${prem.pr.codigo}</small>
              ${prem.falta ? `<em class="cup-falta">${prem.falta}</em>` : prem.nota ? `<em>${prem.nota}</em>` : ""}</div>
            ${vale && prem.desc ? `<strong class="cup-desc">−${money(prem.desc)}</strong>` : ""}
            <button type="button" class="cup-x" data-aw-quit aria-label="Quitar premio">✕</button>
          </div>
          ${vale && prem.desc ? `<div class="cup-sub"><span>Subtotal</span><span>${money(subtotal)}</span></div>` : ""}
          ${libres.length ? `<button type="button" class="link cup-more" data-aw-pick>Cambiar por otro premio (${libres.length})</button>` : ""}`;
      } else if (libres.length && cart.length) {
        cb.innerHTML = `<button type="button" class="cup-cta" data-aw-pick><span class="cup-ico"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="9" width="18" height="12" rx="2"/><path d="M3 13h18M12 9v12M12 9c-2-5-7-5-6-1 1 2 6 1 6 1Zm0 0c2-5 7-5 6-1-1 2-6 1-6 1Z"/></svg></span><span>Tienes <b>${libres.length} premio${libres.length === 1 ? "" : "s"}</b> del calendario. Usa uno en este pedido</span><i>→</i></button>`;
      } else cb.innerHTML = "";
      if (libres.length) {
        cb.insertAdjacentHTML("beforeend", `<ul class="cup-list" id="cuponList" hidden>${libres.map((d) => { const pr = premioDe(d); return `<li><span><b>${pr.titulo}</b><small>${pr.detalle || ""}</small></span><button type="button" class="btn btn-line" data-aw-use="${d}">Usar</button></li>`; }).join("")}<li class="cup-rules">${REGLAS}</li></ul>`);
      }
    }
    $("#quoteNote").hidden = !toQuote;
    $("#quoteNote").textContent = `+ ${toQuote} botella${toQuote === 1 ? "" : "s"} completa${toQuote === 1 ? "" : "s"} por cotizar`;
    $("#cartList").innerHTML = rows.length
      ? rows.map(({ i, f }, k) => `<li>
            <div><span class="ci-kind ${f.cls}">${f.kind}</span><div class="ci-name">${f.name}</div><div class="ci-sub">${f.label} · ${f.price ? money(f.price) : "precio por confirmar"}</div></div>
            <div class="qty"><button data-k="${k}" data-d="-1" aria-label="Quitar uno">−</button><span>${i.qty}</span><button data-k="${k}" data-d="1" aria-label="Agregar uno">+</button></div>
          </li>`).join("")
      : `<li class="cart-empty">Tu pedido está vacío.<br><small>Agrega decants, kits o botellas para empezar.</small></li>`;

    const send = $("#sendOrder");
    const phone = (CFG.whatsapp || "").replace(/\D/g, "");
    renderCheckout();
    // Para que se lo regalen: lista corta con total y link de la tienda
    const gift = $("#shareGift");
    if (gift) {
      const ocultar = !cart.length || toQuote > 0;
      $("#regaloCard").hidden = ocultar;
      if (!ocultar) {
        const lst = rows.map(({ i, f }) => {
          const p = byId[i.id];
          const que = i.k === "k" ? `${i.name} (${i.items.map(([id, s]) => `${byId[id].nombre} ${s} ml`).join(" + ")})` : `${p.marca} ${p.nombre}${i.k === "d" ? ` (${i.size} ml)` : ""}`;
          return `• ${i.qty > 1 ? i.qty + " × " : ""}${que} — ${money(f.price * i.qty)}`;
        });
        const tienda = location.origin + location.pathname;
        const txt = [
          "¡Hola! 😊 Encontré unos perfumes que me encantaron en Matt Fragstore (son decants: tamaños chiquitos para probarlos) y quería ver si me puedes ayudar con ellos 🙏",
          "",
          ...lst,
          `💰 Total: ${money(total)}${envioCosto ? " (ya con envío)" : " (envío gratis)"}`,
          "",
          `Aquí está la tienda por si quieres verlos: ${tienda}`,
          "",
          "¡Gracias! Prometo oler increíble 😄",
        ].join("\n");
        gift.href = `https://wa.me/?text=${encodeURIComponent(txt)}`;
      }
    }
    const falta = cart.length ? faltaDatos() : "";
    $("#coFalta").textContent = falta;
    $("#coFalta").hidden = !falta;
    if (!cart.length || !phone || falta) {
      send.setAttribute("aria-disabled", "true");
      send.removeAttribute("href");
      send.textContent = !phone ? "WhatsApp aún no configurado" : TIENDA.modo === "pausa" ? "Pedidos en pausa" : enLinea() ? "Pagar" : "Enviar pedido por WhatsApp";
    } else {
      const lineas = rows.map(({ i, f }) => {
        const p = byId[i.id];
        const que = i.k === "k" ? `${i.name} (${i.items.map(([id, s]) => `${byId[id].nombre} ${s} ml`).join(" + ")})`
          : i.k === "d" ? `Decant ${p.marca} ${p.nombre} ${i.size} ml` : `Botella ${p.marca} ${p.nombre} ${p.ml} ml`;
        return `• ${i.qty} × ${que} — ${f.price ? money(f.price * i.qty) : "precio por confirmar"}`;
      });
      const premTxt = vale ? `\n🎁 Descuento del calendario ${prem.pr.codigo}${prem.desc ? `: −${money(prem.desc)}` : ""}${prem.nota ? `\n🎁 ${prem.nota}` : ""}` : "";
      const folio = window.PEDIDO.firma(cart, vale ? prem.d : 0, total);
      const en = entregaAct();
      const envTxt = en && en.cobraEnvio ? `\n🚚 Envío: ${envioCosto ? money(envioCosto) : "gratis"}` : "";
      const msg = `¡Hola! Quiero hacer este pedido:\n\n${lineas.join("\n")}\n${premTxt}${envTxt}\n💰 Total: ${money(total)}${toQuote ? " + botellas por confirmar" : ""}\n\n${datosTexto()}\n\nPedido #${folio}`;
      send.href = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
      send.removeAttribute("aria-disabled");
      const concepto = `${folio.replace("-", "")} ${CO.nombre.trim().split(/\s+/)[0] || ""}`.trim().slice(0, 40);
      PAGAR = { msg, total, folio, concepto, phone, online: enLinea(), transfer: !enLinea() && CO.pago === "transferencia" && !toQuote && !!(CFG.pago && CFG.pago.clabe) };
      send.textContent = PAGAR.online ? `Pagar ${money(total)}` : PAGAR.transfer ? "Enviar pedido y ver cómo pagar" : CO.pago === "mercadopago" ? "Enviar pedido y pedir link de pago" : "Enviar pedido por WhatsApp";
    }
    send.classList.toggle("btn-mp", !!(PAGAR && PAGAR.online && cart.length));
    $("#coDest").innerHTML = PAGAR && PAGAR.online && cart.length
      ? "🔒 Pagas en la pantalla segura de Mercado Pago. Al confirmarse tu pago, preparo y envío tu pedido."
      : hayCotizar && MPURL ? "Tu pedido tiene botellas por cotizar: mándalo por WhatsApp y te confirmo el precio."
      : PAGAR && PAGAR.transfer && cart.length ? "Se abre WhatsApp con tu pedido para <b>Matt Fragstore</b>. Envíalo y al regresar aquí verás los datos para transferir."
      : "Se abre tu WhatsApp con <b>Matt Fragstore</b> · 722 689 9306. Te confirmo el pedido y te mando el link de pago.";
  }

  /* ---------- Entrega y pago (se llenan en el pedido) ---------- */
  // Pago en línea con Mercado Pago (si CONFIG.checkout tiene la dirección del cobro)
  const MPURL = String(CFG.checkout || "").trim().replace(/\/$/, "");
  let hayCotizar = false;
  const enLinea = () => !!MPURL && !hayCotizar;
  const TODAS_ENTREGAS = CFG.entrega || [];
  let esAmigo = false;
  try { esAmigo = !!CFG.codigoAmigos && localStorage.getItem("mf-amigo") === CFG.codigoAmigos; } catch {}
  const qAmigo = new URLSearchParams(location.search).get("amigo");
  if (qAmigo && CFG.codigoAmigos && window.PEDIDO.huella(qAmigo) === CFG.codigoAmigos) {
    esAmigo = true;
    try { localStorage.setItem("mf-amigo", CFG.codigoAmigos); } catch {}
  }
  const entregasVisibles = () => TODAS_ENTREGAS.filter((x) => !x.soloAmigos || esAmigo);
  let ENTREGAS = entregasVisibles();
  const PAGOS = CFG.pagos || [];
  let CO = { dir: "", telefono: "", entrega: (ENTREGAS[0] || {}).id || "", pago: "", nombre: "", calle: "", colonia: "", cp: "", ciudad: "", ref: "", porChat: false };
  try { CO = { ...CO, ...JSON.parse(localStorage.getItem("mf-datos") || "{}") }; } catch {}
  const saveCO = () => { try { localStorage.setItem("mf-datos", JSON.stringify(CO)); } catch {} };
  if (!ENTREGAS.some((x) => x.id === CO.entrega)) CO.entrega = (ENTREGAS[0] || {}).id || "";
  const entregaAct = () => ENTREGAS.find((x) => x.id === CO.entrega) || ENTREGAS[0];
  if (!CO.pago && (CFG.pagos || []).some((x) => x.id === "transferencia")) CO.pago = "transferencia";
  function renderEnvio(productos, costo) {
    const box = $("#envioBox");
    if (!box) return;
    const en = entregaAct(), E = CFG.envio;
    if (!cart.length || !en || !en.cobraEnvio || !E) { box.innerHTML = ""; return; }
    const faltan = E.gratisDesde ? E.gratisDesde - productos : 0;
    const T = CFG.tiempos;
    box.innerHTML = `<div class="env-row"><span>Envío a todo México</span><b>${costo ? money(costo) : "¡Gratis!"}</b></div>
      ${T ? `<p class="env-time">🕒 Lo preparo en ${T.prepara} + ${T.paqueteria} de paquetería</p>` : ""}
      ${TIENDA.modo === "aviso" && TIENDA.mensaje ? `<p class="env-aviso">📢 ${escA(TIENDA.mensaje)}</p>` : ""}
      ${!costo ? `<p class="env-hint ok">${productos < (E.gratisDesde || 0) ? "Envío gratis con tu premio del calendario 🎁" : "Tu envío es gratis 🎉"}</p>` : faltan > 0 ? `<p class="env-hint">Te faltan <b>${money(faltan)}</b> para envío gratis 🚚</p><div class="env-bar"><i style="width:${Math.min(100, (productos / E.gratisDesde) * 100)}%"></i></div>` : E.gratisDesde ? `<p class="env-hint ok">Tu envío es gratis 🎉</p>` : ""}`;
  }
  const pagosVisibles = () => PAGOS.filter((x) => !x.soloEn || x.soloEn === CO.entrega);
  const escA = (s) => String(s || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  function faltaDatos() {
    if (TIENDA.modo === "pausa") return TIENDA.mensaje || "Por ahora no estoy tomando pedidos. ¡Vuelvo pronto!";
    if (!ENTREGAS.length) return "";
    const en = entregaAct();
    if (!CO.nombre.trim()) return "Escribe tu nombre para continuar.";
    if (enLinea()) {
      if (String(CO.telefono || "").replace(/\D/g, "").length < 10) return "Escribe tu WhatsApp (10 dígitos) para avisarte de tu envío.";
      if (!(CO.calle.trim() && CO.colonia.trim() && /^\d{5}$/.test(CO.cp.trim()) && CO.ciudad.trim())) return "Completa tu dirección de envío.";
      return "";
    }
    if (en && en.pideDireccion && !CO.porChat && String(CO.dir || "").trim().length < 12) return "Escribe tu dirección (o elige pasarla por chat).";
    if (PAGOS.length && !pagosVisibles().some((x) => x.id === CO.pago)) return "Elige cómo quieres pagar.";
    return "";
  }
  function datosTexto() {
    if (!ENTREGAS.length) return "";
    const en = entregaAct(), pa = PAGOS.find((x) => x.id === CO.pago);
    const tel = String(CO.telefono || "").replace(/\D/g, "").slice(-10);
    let t = `👤 ${CO.nombre.trim()}${tel ? ` · 📱 ${tel}` : ""}\n📦 Entrega: ${en.titulo}`;
    if (en.pideDireccion) {
      t += CO.porChat ? "\n📍 Te paso mi dirección por aquí"
        : `\n📍 ${String(CO.dir || "").trim().replace(/\s*\n\s*/g, ", ")}`;
    }
    if (pa) t += `\n💳 Pago: ${pa.titulo}`;
    return t;
  }
  let coDibujado = "";
  function renderCheckout() {
    const box = $("#checkout");
    if (!box) return;
    box.hidden = !cart.length || !ENTREGAS.length;
    if (box.hidden) return;
    if (!pagosVisibles().some((x) => x.id === CO.pago) && CO.pago) CO.pago = "";
    const en = entregaAct();
    const firmaUI = `${CO.entrega}|${CO.pago}|${CO.porChat}|${esAmigo}|${enLinea()}`;
    if (firmaUI === coDibujado && box.innerHTML) return; // no redibujar mientras escribe
    coDibujado = firmaUI;
    const opt = (grupo, x, on) => `<label class="co-opt${on ? " on" : ""}"><input type="radio" name="co-${grupo}" value="${x.id}"${on ? " checked" : ""}><span><b>${x.titulo}</b><small>${x.detalle || ""}</small></span></label>`;
    const campo = (k, ph, extra = "") => `<input class="co-in" data-co="${k}" value="${escA(CO[k])}" placeholder="${ph}" ${extra}>`;
    box.innerHTML = `
      <h4 class="co-h">${ENTREGAS.length > 1 ? "¿Cómo te lo entrego?" : "¿A dónde te lo envío?"}</h4>
      ${ENTREGAS.length > 1 ? `<div class="co-opts">${ENTREGAS.map((x) => opt("entrega", x, x.id === CO.entrega)).join("")}</div>` : `<p class="co-envio">📦 ${en.titulo} · ${en.detalle || ""}</p>`}
      ${campo("nombre", "Tu nombre", 'autocomplete="name"')}
      ${enLinea() ? campo("telefono", "Tu WhatsApp (10 dígitos)", 'type="tel" inputmode="tel" autocomplete="tel" maxlength="14"') : ""}
      ${en && en.pideDireccion && !enLinea() ? `
        <textarea class="co-in co-dir1${CO.porChat ? " off" : ""}" data-co="dir" rows="3" autocomplete="street-address" placeholder="Tu dirección: calle y número, colonia, C.P., ciudad y estado">${escA(CO.dir)}</textarea>
        <label class="co-chk"><input type="checkbox" data-co-chat${CO.porChat ? " checked" : ""}> Prefiero pasar mi dirección por chat</label>` : ""}
      ${en && en.pideDireccion && enLinea() ? `
        <div class="co-dir${CO.porChat && !enLinea() ? " off" : ""}">
          ${campo("calle", "Calle y número", 'autocomplete="address-line1"')}
          <div class="co-row">${campo("colonia", "Colonia", 'autocomplete="address-level3"')}${campo("cp", "C.P.", 'inputmode="numeric" autocomplete="postal-code" maxlength="5"')}</div>
          ${campo("ciudad", "Ciudad y estado", 'autocomplete="address-level2"')}
          ${campo("ref", "Referencias (opcional)")}
        </div>
        ${enLinea() ? "" : `<label class="co-chk"><input type="checkbox" data-co-chat${CO.porChat ? " checked" : ""}> Prefiero pasar mi dirección por chat</label>`}` : ""}
      ${enLinea() ? `<h4 class="co-h">Pago</h4>
      <div class="co-mp"><b>Pago seguro con Mercado Pago</b><small>Tarjeta de crédito o débito, efectivo en OXXO o tu saldo de Mercado Pago. Tus datos de tarjeta los recibe Mercado Pago, no esta página.</small></div>`
      : `<h4 class="co-h">¿Cómo quieres pagar?</h4>
      <div class="co-opts">${pagosVisibles().map((x) => opt("pago", x, x.id === CO.pago)).join("")}</div>`}
      ${CFG.codigoAmigos && !esAmigo ? `<details class="co-amigo"><summary>¿Eres mi amigo o vas en mi escuela?</summary>
        <div class="co-amigo-in"><input class="co-in" id="coAmigo" placeholder="Código de amigos" autocapitalize="characters"><button type="button" class="btn btn-line" data-co-amigo>Usar</button></div></details>` : ""}
      ${esAmigo ? `<p class="co-amigo-ok">🤝 Código de amigos activado</p>` : ""}
      <p class="co-priv">${enLinea() ? "🔒 Tu dirección y tu WhatsApp solo se usan para enviarte tu pedido." : "🔒 Tus datos no se guardan en ningún servidor: solo se agregan al mensaje que tú envías."} <a href="politicas.html" target="_blank" rel="noopener">Políticas y privacidad</a></p>`;
  }
  document.addEventListener("click", (e) => {
    if (!e.target.closest("[data-co-amigo]")) return;
    const v = ($("#coAmigo") || {}).value || "";
    if (window.PEDIDO.huella(v) !== CFG.codigoAmigos) { toast("Ese código no es válido"); return; }
    esAmigo = true;
    try { localStorage.setItem("mf-amigo", CFG.codigoAmigos); } catch {}
    ENTREGAS = entregasVisibles();
    const amig = ENTREGAS.find((x) => x.soloAmigos);
    if (amig) CO.entrega = amig.id;
    saveCO();
    coDibujado = "";
    renderCart();
    toast("¡Listo! Ya puedes pedir que te lo dé en persona");
  });
  document.addEventListener("input", (e) => {
    const k = e.target.dataset && e.target.dataset.co;
    if (!k) return;
    CO[k] = e.target.value;
    saveCO();
    renderCart();
  });
  document.addEventListener("change", (e) => {
    const t = e.target;
    if (t.name === "co-entrega") { CO.entrega = t.value; saveCO(); renderCart(); }
    else if (t.name === "co-pago") { CO.pago = t.value; saveCO(); renderCart(); }
    else if (t.matches && t.matches("[data-co-chat]")) { CO.porChat = t.checked; saveCO(); renderCart(); }
  });
  $("#sendOrder").addEventListener("click", (e) => {
    if ($("#sendOrder").getAttribute("aria-disabled") !== "true") return;
    e.preventDefault();
    const f = cart.length ? faltaDatos() : "";
    if (f) { toast(f); const inp = $$("#checkout .co-in").find((x) => !x.value.trim() && x.dataset.co !== "ref"); if (inp) inp.focus(); }
  }, true);

  $("#cartList").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-k]");
    if (!b) return;
    const i = cart[+b.dataset.k];
    if (+b.dataset.d > 0) { const f = faltaStock(i); if (f) { toast(f); return; } }
    i.qty += +b.dataset.d;
    if (i.qty <= 0) cart.splice(+b.dataset.k, 1);
    save();
    renderCart();
  });

  // Al mandar el pedido, el premio usado ya no se puede volver a usar
  function marcarPremioUsado() {
    if (!lastPremio) return;
    CUP.usados.push(lastPremio.d);
    CUP.activo = null;
    saveCup();
    setTimeout(() => { renderCart(); renderWallet(); }, 400);
  }
  function guardarPedido() {
    if (!PAGAR || !PAGAR.folio) return;
    let hist = [];
    try { hist = JSON.parse(localStorage.getItem("mf-pedidos") || "[]"); } catch {}
    if (hist.some((x) => x.folio === PAGAR.folio)) return;
    const items = cart.map((i) => (i.k === "k" ? i.name : `${byId[i.id].nombre}${i.size ? ` ${i.size} ml` : ""}`) + (i.qty > 1 ? ` ×${i.qty}` : ""));
    hist.unshift({ folio: PAGAR.folio, total: PAGAR.total, fecha: Date.now(), items });
    try { localStorage.setItem("mf-pedidos", JSON.stringify(hist.slice(0, 30))); } catch {}
  }
  $("#sendOrder").addEventListener("click", (e) => {
    if ($("#sendOrder").getAttribute("aria-disabled") === "true") return;
    guardarPedido();
    if (PAGAR && PAGAR.online) { e.preventDefault(); pagarEnLinea(); return; }
    if (PAGAR && PAGAR.transfer) {
      // No se evita el enlace: se abre WhatsApp con el pedido y, detrás, queda lista la pantalla de pago
      marcarPremioUsado();
      const pend = { msg: PAGAR.msg, total: PAGAR.total, folio: PAGAR.folio, concepto: PAGAR.concepto, phone: PAGAR.phone, t: Date.now() };
      try { localStorage.setItem("mf-pago-pendiente", JSON.stringify(pend)); } catch {}
      setTimeout(() => abrirPago(pend), 300);
      return;
    }
    marcarPremioUsado();
  });

  /* ---------- Pago en línea con Mercado Pago ---------- */
  let pagando = false;
  async function pagarEnLinea() {
    if (pagando) return;
    pagando = true;
    const send = $("#sendOrder"), txt = send.textContent;
    send.textContent = "Abriendo Mercado Pago…";
    send.classList.add("loading");
    try {
      const r = await fetch(`${MPURL}/checkout`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          cart: cart.map((i) => ({ k: i.k, id: i.id, size: i.size, items: i.items, name: i.name, qty: i.qty })),
          premio: lastPremio ? lastPremio.d : 0,
          entrega: CO.entrega,
          cliente: { nombre: CO.nombre, telefono: CO.telefono, calle: CO.calle, colonia: CO.colonia, cp: CO.cp, ciudad: CO.ciudad, ref: CO.ref },
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.url) throw new Error(d.error || "No se pudo abrir el pago. Intenta de nuevo.");
      try { localStorage.setItem("mf-pago-en-curso", JSON.stringify({ pedido: d.pedido, total: d.total, premio: lastPremio ? lastPremio.d : 0, t: Date.now() })); } catch {}
      location.href = d.url;
    } catch (err) {
      toast(err.message || "No se pudo abrir el pago");
      send.textContent = txt;
      send.classList.remove("loading");
    }
    pagando = false;
  }
  // Al regresar de Mercado Pago: ?pago=ok|pendiente|error&pedido=MF-...
  (() => {
    const q = new URLSearchParams(location.search), estado = q.get("pago"), pedido = q.get("pedido");
    if (!estado || !pedido) return;
    let enCurso = null;
    try { enCurso = JSON.parse(localStorage.getItem("mf-pago-en-curso") || "null"); } catch {}
    const mio = enCurso && enCurso.pedido === pedido;
    if (estado === "ok" || estado === "pendiente") {
      if (mio) {
        if (enCurso.premio && !CUP.usados.includes(enCurso.premio)) { CUP.usados.push(enCurso.premio); if (CUP.activo === enCurso.premio) CUP.activo = null; saveCup(); }
        cart = []; save();
        try { localStorage.removeItem("mf-pago-en-curso"); } catch {}
      }
    }
    const phone = (CFG.whatsapp || "").replace(/\D/g, "");
    const pagoId = q.get("payment_id") || q.get("collection_id") || "";
    const aviso = `Hola, acabo de pagar mi pedido #${pedido}${pagoId ? ` (pago ${pagoId})` : ""} en la página. 🙌`;
    const T = {
      ok: ["🎉", "¡Pago recibido!", `Tu pedido <b>#${pedido}</b> quedó pagado. Lo preparo y te escribo por WhatsApp con tu número de rastreo.`],
      pendiente: ["🧾", "Ya casi", `Tu pedido <b>#${pedido}</b> está apartado. En cuanto pagues tu ficha (por ejemplo en OXXO), te aviso y lo envío.`],
      error: ["😕", "El pago no se completó", `No se cobró nada. Puedes intentarlo de nuevo desde tu pedido o pagar con otra tarjeta.`],
    }[estado] || null;
    if (!T) return;
    const box = document.createElement("div");
    box.className = "pmodal pago-res open";
    box.innerHTML = `<div class="pm-backdrop" data-pr-close></div><article class="pm-sheet pr-sheet" role="dialog" aria-modal="true">
      <div class="pr-ico">${T[0]}</div><h2>${T[1]}</h2><p>${T[2]}</p>
      <div class="pr-btns">${estado === "error" ? `<button class="btn" data-pr-cart>Ver mi pedido</button>` : `<a class="btn btn-line" target="_blank" rel="noopener" href="https://wa.me/${phone}?text=${encodeURIComponent(aviso)}">Escribirle a Matt por WhatsApp</a>`}
      <button class="btn${estado === "error" ? " btn-line" : ""}" data-pr-close>Seguir viendo perfumes</button></div></article>`;
    document.body.appendChild(box);
    document.body.classList.add("modal-open");
    history.replaceState(null, "", location.pathname + location.hash);
    box.addEventListener("click", (e) => {
      if (e.target.closest("[data-pr-cart]")) { box.remove(); document.body.classList.remove("modal-open"); openCart(true); return; }
      if (e.target.closest("[data-pr-close]")) { box.remove(); document.body.classList.remove("modal-open"); }
    });
  })();

  /* ---------- Pago por transferencia dentro de la página ---------- */
  const fmtClabe = (c) => String(c).replace(/(\d{4})(\d{4})(\d{4})(\d{6})/, "$1 $2 $3 $4");
  function copiar(txt, aviso) {
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast(aviso), () => prompt("Copia:", txt));
  }
  function abrirPago(D) {
    D = D || PAGAR;
    const P = CFG.pago, step = $("#payStep");
    const ya = `✅ Ya hice la transferencia de mi pedido #${D.folio} (${money(D.total)}). Aquí va mi comprobante:`;
    step.innerHTML = `
      <button class="pay-back" type="button" data-pay-back>← Volver a mi pedido</button>
      <div class="pay-ok"><span>✓</span><div><b>¡Pedido enviado!</b><small>Ya me llegó tu pedido #${D.folio} por WhatsApp.</small></div></div>
      <p class="eyebrow">Último paso</p>
      <h3 class="pay-h">Transfiere ${money(D.total)}</h3>
      <p class="pay-lead">Desde la app de tu banco, con una transferencia <b>SPEI</b>:</p>
      <div class="pay-card">
        <div class="pay-row"><span>Monto</span><b class="pay-big">${money(D.total)}</b><button type="button" data-copy="${D.total}" data-msg="Monto copiado">Copiar</button></div>
        <div class="pay-row"><span>CLABE</span><b class="pay-mono">${fmtClabe(P.clabe)}</b><button type="button" data-copy="${P.clabe}" data-msg="CLABE copiada">Copiar</button></div>
        ${P.banco ? `<div class="pay-row"><span>Banco</span><b>${P.banco}</b></div>` : ""}
        ${P.titular ? `<div class="pay-row"><span>A nombre de</span><b>${P.titular}</b></div>` : ""}
        <div class="pay-row"><span>Concepto</span><b class="pay-mono">${D.concepto || D.folio}</b><button type="button" data-copy="${D.concepto || D.folio}" data-msg="Concepto copiado">Copiar</button></div>
      </div>
      <ol class="pay-steps">
        <li>Transfiere el monto exacto y pega el <b>concepto</b> (así sé que es tu pedido).</li>
        <li>Mándame la captura de tu comprobante en el mismo chat.</li>
        <li>En cuanto vea tu pago, preparo tu pedido y te paso tu número de rastreo. 📦</li>
      </ol>
      <a class="btn btn-block btn-wa" id="sendPaid" target="_blank" rel="noopener" href="https://wa.me/${D.phone}?text=${encodeURIComponent(ya)}">Ya transferí · Mandar comprobante</a>
      <p class="co-dest">¿Prefieres tarjeta u OXXO? <button type="button" class="link" data-pay-mp>Pídeme un link de pago</button></p>`;
    step.hidden = false;
    requestAnimationFrame(() => step.classList.add("open"));
    step.scrollTop = 0;
  }
  const cerrarPago = () => { const s = $("#payStep"); s.classList.remove("open"); setTimeout(() => (s.hidden = true), 250); };
  $("#payStep").addEventListener("click", (e) => {
    const c = e.target.closest("[data-copy]");
    if (c) return copiar(c.dataset.copy, c.dataset.msg);
    if (e.target.closest("[data-pay-back]")) return cerrarPago();
    if (e.target.closest("#sendPaid")) {
      try { localStorage.removeItem("mf-pago-pendiente"); } catch {}
      cart = []; save(); setTimeout(() => { cerrarPago(); renderCart(); openCart(false); toast("¡Gracias! En cuanto vea tu pago te escribo 🙌"); }, 700);
      return;
    }
    if (e.target.closest("[data-pay-mp]")) {
      const D = JSON.parse(localStorage.getItem("mf-pago-pendiente") || "null") || PAGAR;
      open(`https://wa.me/${D.phone}?text=${encodeURIComponent(`Hola, prefiero pagar mi pedido #${D.folio} (${money(D.total)}) con tarjeta u OXXO. ¿Me mandas el link de pago? 🙏`)}`, "_blank", "noopener");
    }
  });

  const drawer = $("#drawer"), overlay = $("#overlay");
  setTimeout(() => {
    let pend = null;
    try { pend = JSON.parse(localStorage.getItem("mf-pago-pendiente") || "null"); } catch {}
    if (pend && Date.now() - pend.t < 1000 * 60 * 60 * 24 && cart.length && !location.search.includes("pago=")) { openCart(true); abrirPago(pend); }
  }, 400);
  const openCart = (open) => {
    drawer.classList.toggle("open", open);
    drawer.setAttribute("aria-hidden", String(!open));
    overlay.hidden = !open;
  };
  $("#cartOpen").addEventListener("click", () => openCart(true));
  $("#cartClose").addEventListener("click", () => openCart(false));
  overlay.addEventListener("click", () => openCart(false));
  document.addEventListener("keydown", (e) => e.key === "Escape" && openCart(false));

  let toastTimer;
  function toast(text) {
    const t = $("#toast");
    t.textContent = text;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 1800);
  }

  /* ================= Contacto e inicio ================= */
  const links = [];
  const phone = (CFG.whatsapp || "").replace(/\D/g, "");
  if (phone) links.push(`<a href="https://wa.me/${phone}" target="_blank" rel="noopener">WhatsApp</a>`);
  if (CFG.instagram) links.push(`<a href="https://instagram.com/${CFG.instagram.replace(/^@/, "")}" target="_blank" rel="noopener">Instagram</a>`);
  if (CFG.entregas) links.push(`<span>${CFG.entregas}</span>`);
  $("#contactLinks").innerHTML = links.join("");

  /* ================= Mi cuenta (se guarda en este celular, sin contraseñas) ================= */
  (() => {
    const modal = $("#acctModal"), body = $("#acctBody"), btn = $("#acctBtn");
    if (!modal || !btn) return;
    let cuenta = null;
    try { cuenta = JSON.parse(localStorage.getItem("mf-cuenta") || "null"); } catch {}
    const nombreCorto = () => ((cuenta && cuenta.nombre) || "").trim().split(/\s+/)[0];
    const pintarBoton = () => {
      $("#acctLabel").textContent = cuenta ? nombreCorto() : "Entrar";
      btn.classList.toggle("on", !!cuenta);
      btn.setAttribute("aria-label", cuenta ? `Mi cuenta (${nombreCorto()})` : "Entrar a mi cuenta");
    };
    const pedidos = () => { try { return JSON.parse(localStorage.getItem("mf-pedidos") || "[]"); } catch { return []; } };
    function vistaEntrar() {
      body.innerHTML = `
        <p class="eyebrow">Mi cuenta</p>
        <h2 id="acctTitle">Crea tu cuenta</h2>
        <p class="muted acct-lead">Guarda tus datos para pedir más rápido la próxima vez, y ten tus pedidos, premios y favoritos en un solo lugar.</p>
        <form id="acctForm" class="acct-form">
          <label>Tu nombre<input class="co-in" name="nombre" required autocomplete="name" value="${escA(CO.nombre)}"></label>
          <label>Tu dirección de envío <small class="muted">(opcional)</small>
            <textarea class="co-in" name="dir" rows="3" autocomplete="street-address" placeholder="Calle y número, colonia, C.P., ciudad y estado">${escA(CO.dir)}</textarea></label>
          <button class="btn btn-block" type="submit">Crear mi cuenta</button>
        </form>
        <p class="acct-note">🔒 Sin contraseñas: tu cuenta se guarda solo en este celular.</p>`;
    }
    function vistaCuenta() {
      const ps = pedidos();
      const premios = disponiblesCup().length;
      body.innerHTML = `
        <div class="acct-hi"><span class="acct-av">${escA(nombreCorto().slice(0, 1).toUpperCase())}</span><div><p class="eyebrow">Mi cuenta</p><h2 id="acctTitle">Hola, ${escA(nombreCorto())} 👋</h2></div></div>
        <div class="acct-grid">
          ${ADV.activo ? `<button class="acct-tile" data-acc-go="premios"><b>${premios}</b><span>premio${premios === 1 ? "" : "s"} del calendario</span></button>` : ""}
          <button class="acct-tile" data-acc-go="favs"><b>${FAVS.size}</b><span>favorito${FAVS.size === 1 ? "" : "s"}</span></button>
          <button class="acct-tile" data-acc-go="pedidos"><b>${ps.length}</b><span>pedido${ps.length === 1 ? "" : "s"}</span></button>
        </div>
        <h3 class="acct-h">Mis datos de envío</h3>
        <form id="acctForm" class="acct-form">
          <label>Nombre<input class="co-in" name="nombre" required autocomplete="name" value="${escA(cuenta.nombre)}"></label>
          <label>Dirección<textarea class="co-in" name="dir" rows="3" autocomplete="street-address" placeholder="Calle y número, colonia, C.P., ciudad y estado">${escA(CO.dir)}</textarea></label>
          <button class="btn btn-line btn-block" type="submit">Guardar cambios</button>
        </form>
        <h3 class="acct-h" id="accPedidos">Mis pedidos</h3>
        ${ps.length ? `<ul class="acct-orders">${ps.map((p) => `<li><div><b>#${escA(p.folio)}</b><small>${new Date(p.fecha).toLocaleDateString("es-MX", { day: "numeric", month: "short" })} · ${escA(p.items.join(", "))}</small></div><strong>${money(p.total)}</strong></li>`).join("")}</ul>`
          : `<p class="muted acct-empty">Aún no has hecho pedidos. ¡El primero es el más emocionante!</p>`}
        <button class="link acct-out" data-acc-out>Cerrar sesión en este celular</button>`;
    }
    function abrir() { cuenta ? vistaCuenta() : vistaEntrar(); openModalEl(modal); }
    function cerrar() { closeModalEl(modal); }
    btn.addEventListener("click", abrir);
    modal.addEventListener("click", (e) => {
      if (e.target.closest("[data-acclose]")) return cerrar();
      const go = e.target.closest("[data-acc-go]");
      if (go) {
        const g = go.dataset.accGo;
        if (g === "pedidos") { const t = $("#accPedidos"); if (t) t.scrollIntoView({ behavior: smooth }); return; }
        cerrar();
        if (g === "premios") { const t = $("#advTab"); if (t) t.click(); }
        if (g === "favs") { const c = $("#decants [data-favfilter]"); if (c && !c.classList.contains("active")) c.click(); $("#decants").scrollIntoView({ behavior: smooth }); }
        return;
      }
      if (e.target.closest("[data-acc-out]")) {
        if (!confirm("¿Cerrar sesión? Se borran tu nombre y dirección guardados en este celular.")) return;
        cuenta = null;
        try { localStorage.removeItem("mf-cuenta"); } catch {}
        CO.nombre = ""; CO.dir = ""; saveCO(); coDibujado = ""; renderCart(); pintarBoton(); cerrar();
        toast("Sesión cerrada");
      }
    });
    modal.addEventListener("submit", (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      const nombre = String(f.get("nombre") || "").trim();
      if (!nombre) return;
      const nueva = !cuenta;
      cuenta = { nombre, creada: (cuenta && cuenta.creada) || Date.now() };
      try { localStorage.setItem("mf-cuenta", JSON.stringify(cuenta)); } catch {}
      CO.nombre = nombre; CO.dir = String(f.get("dir") || "").trim(); saveCO(); coDibujado = ""; renderCart();
      pintarBoton();
      if (nueva) { vistaCuenta(); toast(`¡Bienvenido, ${nombreCorto()}! 🎉`); } else { cerrar(); toast("Datos guardados"); }
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModalEl(modal); });
    pintarBoton();
  })();

  if (FEATURED.length) { showHero(0); startHero(); }
  syncFavUI();
  syncHash();
  $("#statDecants").dataset.count = DECANTS.length;
  $("#statFull").dataset.count = Math.floor(COMPLETOS.length / 10) * 10;
  countUp();
  renderQuiz();
  renderCart();
  observe();
})();
