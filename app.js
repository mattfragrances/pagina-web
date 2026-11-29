(() => {
  const ALL = window.PERFUMES || [];
  const CFG = window.CONFIG || {};
  const SIZES = ["3", "5", "10"];
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const money = (n) => "$" + n.toLocaleString("es-MX");
  const byId = Object.fromEntries(ALL.map((p) => [p.id, p]));
  const DECANTS = ALL.filter((p) => p.decant);
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FAMILIAS = { fresco: "Fresco", dulce: "Dulce", amaderado: "Amaderado", especiado: "Especiado", floral: "Floral" };
  const GENEROS = { H: "Hombre", M: "Mujer", U: "Unisex" };

  /* ================= Ilustraciones ================= */
  function shade(hex, amt) {
    let h = hex.replace("#", "");
    if (h.length === 3) h = h.split("").map((c) => c + c).join("");
    const n = parseInt(h, 16);
    const f = (v) => Math.max(0, Math.min(255, Math.round(v + amt * 255)));
    return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
  }

  // Formas de botella en un lienzo de 120×210
  const SHAPES = {
    rect: { body: '<rect x="22" y="70" width="76" height="132" rx="8"/>', neck: '<rect x="50" y="58" width="20" height="14"/>', cap: '<rect x="36" y="14" width="48" height="46" rx="5"/>' },
    tall: { body: '<rect x="30" y="58" width="60" height="144" rx="5"/>', neck: '<rect x="50" y="47" width="20" height="13"/>', cap: '<rect x="40" y="8" width="40" height="41" rx="4"/>' },
    cyl: {
      body: '<rect x="26" y="78" width="68" height="124" rx="16"/>', neck: '<rect x="48" y="66" width="24" height="14"/>', cap: '<rect x="42" y="26" width="36" height="42" rx="6"/>',
      extra: '<rect x="34" y="120" width="52" height="40" rx="2" fill="#fff" stroke="rgba(0,0,0,.08)" stroke-width=".5"/><rect x="40" y="132" width="40" height="3" fill="#bbb"/><rect x="44" y="140" width="32" height="2" fill="#ccc"/>',
    },
    round: { body: '<path d="M60 76C100 76 112 110 112 146C112 182 92 202 60 202C28 202 8 182 8 146C8 110 20 76 60 76Z"/>', neck: '<rect x="50" y="62" width="20" height="16"/>', cap: '<rect x="40" y="20" width="40" height="44" rx="6"/>' },
    flask: { body: '<rect x="18" y="70" width="84" height="132" rx="40"/>', neck: '<rect x="52" y="56" width="16" height="16"/>', cap: '<rect x="46" y="24" width="28" height="34" rx="4"/>' },
    torso: {
      body: '<path d="M30 72Q60 62 90 72Q102 80 98 100Q92 130 88 150Q92 185 84 202L36 202Q28 185 32 150Q28 130 22 100Q18 80 30 72Z"/>',
      neck: '<rect x="50" y="56" width="20" height="12"/>', cap: '<rect x="44" y="24" width="32" height="34" rx="4"/>', stripes: true,
    },
    trophy: { body: '<path d="M20 70L100 70L90 150Q86 165 74 168L74 186L92 192L92 202L28 202L28 192L46 186L46 168Q34 165 30 150Z"/>', neck: '<rect x="50" y="58" width="20" height="13"/>', cap: '<rect x="40" y="22" width="40" height="38" rx="3"/>' },
    bolt: { body: '<path d="M50 62L94 62L74 122L98 122L42 206L56 140L28 140Z"/>', neck: "", cap: '<rect x="56" y="24" width="32" height="40" rx="4"/>' },
    facet: { body: '<path d="M38 70L82 70L104 92L104 180L82 202L38 202L16 180L16 92Z"/>', neck: '<rect x="52" y="60" width="16" height="12"/>', cap: '<path d="M46 16L74 16L82 30L82 52L74 62L46 62L38 52L38 30Z"/>' },
  };

  let uid = 0;
  function bottleSVG(p, cls = "bottle") {
    const s = SHAPES[p.forma] || SHAPES.rect;
    const u = "b" + uid++;
    const stripes = s.stripes
      ? `<g clip-path="url(#${u}c)" fill="#fff" opacity=".12">${[80, 96, 112, 128, 144, 160, 176, 192].map((y) => `<rect x="0" y="${y}" width="120" height="6"/>`).join("")}</g>`
      : "";
    return `<svg class="${cls}" viewBox="0 0 120 210" role="img" aria-label="Botella de ${p.marca} ${p.nombre}">
      <defs>
        <linearGradient id="${u}l" x1="0" x2="1"><stop offset="0" stop-color="${shade(p.liquido, 0.18)}"/><stop offset=".55" stop-color="${p.liquido}"/><stop offset="1" stop-color="${shade(p.liquido, -0.22)}"/></linearGradient>
        <linearGradient id="${u}g" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".18" stop-color="#fff" stop-opacity=".38"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".85" stop-color="#fff" stop-opacity="0"/><stop offset=".93" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
        <linearGradient id="${u}m" x1="0" x2="1"><stop offset="0" stop-color="${shade(p.tapa, -0.15)}"/><stop offset=".35" stop-color="${shade(p.tapa, 0.22)}"/><stop offset=".6" stop-color="${p.tapa}"/><stop offset="1" stop-color="${shade(p.tapa, -0.25)}"/></linearGradient>
        <clipPath id="${u}c">${s.body}</clipPath>
      </defs>
      <g fill="url(#${u}m)">${s.neck}</g>
      <g fill="url(#${u}l)">${s.body}</g>
      ${stripes}
      ${s.extra || ""}
      <g fill="url(#${u}g)">${s.body}</g>
      <g fill="none" stroke="rgba(0,0,0,.14)" stroke-width="1">${s.body}</g>
      <g fill="url(#${u}m)">${s.cap}</g>
    </svg>`;
  }

  const LEVEL = { 3: 0.42, 5: 0.64, 10: 0.9 };
  function decantSVG(p, size) {
    const u = "d" + uid++;
    return `<svg class="decant" viewBox="0 0 44 130" role="img" aria-label="Decant de ${size} ml">
      <defs>
        <clipPath id="${u}c"><rect x="10" y="38" width="24" height="88" rx="11"/></clipPath>
        <linearGradient id="${u}m" x1="0" x2="1"><stop offset="0" stop-color="#8d8d95"/><stop offset=".4" stop-color="#e8e8ee"/><stop offset="1" stop-color="#77777f"/></linearGradient>
        <linearGradient id="${u}l" x1="0" x2="1"><stop offset="0" stop-color="${shade(p.liquido, 0.15)}"/><stop offset="1" stop-color="${shade(p.liquido, -0.2)}"/></linearGradient>
      </defs>
      <rect x="18" y="2" width="8" height="6" rx="2" fill="url(#${u}m)"/>
      <rect x="12" y="7" width="20" height="25" rx="4" fill="url(#${u}m)"/>
      <rect x="13" y="31" width="18" height="8" rx="1" fill="url(#${u}m)"/>
      <rect x="10" y="38" width="24" height="88" rx="11" fill="rgba(255,255,255,.7)"/>
      <g clip-path="url(#${u}c)">
        <rect class="lvl" x="10" y="38" width="24" height="88" fill="url(#${u}l)" style="transform:scaleY(${LEVEL[size]})"/>
        <rect x="13" y="38" width="4" height="88" fill="#fff" opacity=".28"/>
      </g>
      <rect x="10" y="38" width="24" height="88" rx="11" fill="none" stroke="rgba(0,0,0,.22)" stroke-width="1"/>
      <rect x="10" y="66" width="24" height="16" fill="#fff" stroke="rgba(0,0,0,.08)" stroke-width=".5"/>
      <text class="lbl" x="22" y="77" text-anchor="middle" font-size="7.5" font-family="Manrope, sans-serif" font-weight="700" fill="#222">${size} ml</text>
    </svg>`;
  }

  // Foto real opcional: img/botellas/<id>.jpg|png|webp reemplaza la ilustración
  const noPhoto = new Set();
  const photoOk = {};
  const EXTS = ["jpg", "png", "webp", "jpeg"];
  function tryPhoto(p, holder, k = 0) {
    if (noPhoto.has(p.id)) return;
    if (photoOk[p.id]) return swapPhoto(p, holder, photoOk[p.id]);
    if (k >= EXTS.length) { noPhoto.add(p.id); return; }
    const src = `img/botellas/${p.id}.${EXTS[k]}`;
    const img = new Image();
    img.onerror = () => tryPhoto(p, holder, k + 1);
    img.onload = () => { photoOk[p.id] = src; swapPhoto(p, holder, src); };
    img.src = src;
  }
  function swapPhoto(p, holder, src) {
    const svg = holder.querySelector("svg.bottle");
    if (!svg) return;
    const img = new Image();
    img.className = "bottle photo";
    img.alt = `${p.marca} ${p.nombre}`;
    img.src = src;
    svg.replaceWith(img);
  }

  /* ================= Tarjetas ================= */
  const selected = {}; // id -> tamaño de decant elegido
  const famTag = (p) => `<span class="fam fam-${p.familia}">${FAMILIAS[p.familia]}</span>`;

  function cardHTML(p, mode, i = 0) {
    const meta = `<div class="meta"><span class="brand">${p.marca}</span>${famTag(p)}</div><h3 class="name">${p.nombre}</h3>`;
    if (mode === "decant") {
      const size = selected[p.id] || "5";
      return `<article class="card reveal" style="--d:${(i % 4) * 70}ms" data-id="${p.id}" data-mode="decant">
        <div class="visual">
          <span class="tag">${GENEROS[p.genero]}</span>
          ${bottleSVG(p)}
          ${decantSVG(p, size)}
        </div>
        <div class="body">
          <div>${meta}</div>
          <div class="sizes" role="group" aria-label="Tamaño del decant">
            ${SIZES.map((s) => `<button class="size${s === size ? " active" : ""}" data-size="${s}"><small>${s} ml</small><b>${money(p.decant[s])}</b></button>`).join("")}
          </div>
          <button class="btn add" data-add>Agregar · ${money(p.decant[size])}</button>
        </div>
      </article>`;
    }
    const tryDecant = p.decant
      ? `<button class="link" data-try>Pruébalo en decant desde ${money(p.decant["3"])}</button>`
      : `<span class="muted small">Bajo pedido</span>`;
    return `<article class="card full reveal" style="--d:${(i % 4) * 70}ms" data-id="${p.id}" data-mode="completo">
      <div class="visual">
        <span class="tag">${GENEROS[p.genero]}</span>
        ${bottleSVG(p)}
      </div>
      <div class="body">
        <div>${meta}<p class="size-line">Botella de ${p.ml} ml</p></div>
        <div class="full-foot">
          ${p.precio ? `<div class="price">${money(p.precio)}</div>` : ""}
          <button class="btn add ${p.precio ? "" : "btn-soft"}" data-add>${p.precio ? "Agregar" : "Preguntar precio"}</button>
          ${tryDecant}
        </div>
      </div>
    </article>`;
  }

  /* ================= Catálogo ================= */
  const state = { mode: "decant", q: "", brand: "", fam: "", g: "", sort: "recomendados" };
  const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const TIPO_ORDEN = { disenador: 0, arabe: 1, nicho: 2 };
  const priceOf = (p) => (state.mode === "decant" ? p.decant["5"] : p.precio ?? Infinity);

  $("#countDecant").textContent = `${DECANTS.length} perfumes · 3, 5 y 10 ml`;
  $("#countCompleto").textContent = `${ALL.length} perfumes · bajo pedido`;

  function fillBrands() {
    const pool = state.mode === "decant" ? DECANTS : ALL;
    const brands = [...new Set(pool.map((p) => p.marca))].sort((a, b) => a.localeCompare(b, "es"));
    if (!brands.includes(state.brand)) state.brand = "";
    $("#brand").innerHTML = `<option value="">Todas las marcas</option>` + brands.map((b) => `<option${b === state.brand ? " selected" : ""}>${b}</option>`).join("");
  }

  function render() {
    const q = norm(state.q.trim());
    const pool = state.mode === "decant" ? DECANTS : ALL;
    const list = pool.filter((p) =>
      (!q || norm(p.marca + " " + p.nombre).includes(q)) &&
      (!state.brand || p.marca === state.brand) &&
      (!state.fam || p.familia === state.fam) &&
      (!state.g || p.genero === state.g)
    );
    const sorters = {
      recomendados: (a, b) => TIPO_ORDEN[a.tipo] - TIPO_ORDEN[b.tipo],
      "precio-asc": (a, b) => priceOf(a) - priceOf(b),
      "precio-desc": (a, b) => (priceOf(b) === Infinity ? -1 : priceOf(a) === Infinity ? 1 : priceOf(b) - priceOf(a)),
      nombre: (a, b) => (a.marca + a.nombre).localeCompare(b.marca + b.nombre, "es"),
    };
    if (sorters[state.sort]) list.sort(sorters[state.sort]);
    const grid = $("#grid");
    grid.innerHTML = list.map((p, i) => cardHTML(p, state.mode, i)).join("");
    $("#empty").hidden = list.length > 0;
    $("#resultCount").textContent = `${list.length} perfume${list.length === 1 ? "" : "s"}`;
    $("#modeNote").innerHTML = state.mode === "decant"
      ? "Elige el tamaño en cada perfume. El precio cambia según los mililitros."
      : "Los perfumes completos se consiguen <strong>bajo pedido</strong>. Pregunta precio y tiempo de entrega; si no ves el que buscas, también te lo conseguimos.";
    $$(".card", grid).forEach((c) => tryPhoto(byId[c.dataset.id], $(".visual", c)));
    observe(grid);
  }

  function setMode(mode, scroll) {
    state.mode = mode;
    $$(".tab").forEach((t) => {
      const on = t.dataset.mode === mode;
      t.classList.toggle("active", on);
      t.setAttribute("aria-selected", String(on));
    });
    moveInk();
    fillBrands();
    render();
    if (scroll) $("#catalogo").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  }
  function moveInk() {
    const t = $(".tab.active"), ink = $("#tabInk");
    ink.style.width = t.offsetWidth + "px";
    ink.style.transform = `translateX(${t.offsetLeft}px)`;
  }
  addEventListener("resize", moveInk);

  $$(".tab").forEach((t) => t.addEventListener("click", () => setMode(t.dataset.mode)));
  $$("[data-goto]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); setMode(a.dataset.goto, true); }));
  $("#search").addEventListener("input", (e) => { state.q = e.target.value; render(); });
  $("#brand").addEventListener("change", (e) => { state.brand = e.target.value; render(); });
  $("#family").addEventListener("change", (e) => { state.fam = e.target.value; render(); });
  $("#sort").addEventListener("change", (e) => { state.sort = e.target.value; render(); });
  $("#genders").addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if (!b) return;
    $$("#genders .chip").forEach((c) => c.classList.toggle("active", c === b));
    state.g = b.dataset.g;
    render();
  });

  // Clics dentro de cualquier tarjeta (catálogo o resultados del quiz)
  document.addEventListener("click", (e) => {
    const card = e.target.closest(".card");
    if (!card) return;
    const p = byId[card.dataset.id];
    const sizeBtn = e.target.closest(".size");
    if (sizeBtn) {
      const size = sizeBtn.dataset.size;
      selected[p.id] = size;
      $$(".size", card).forEach((b) => b.classList.toggle("active", b === sizeBtn));
      $(".decant .lvl", card).style.transform = `scaleY(${LEVEL[size]})`;
      $(".decant .lbl", card).textContent = `${size} ml`;
      $("[data-add]", card).textContent = `Agregar · ${money(p.decant[size])}`;
      return;
    }
    if (e.target.closest("[data-try]")) {
      state.q = p.nombre; $("#search").value = p.nombre;
      setMode("decant", true);
      return;
    }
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
  // Aparición al hacer scroll
  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      }), { rootMargin: "0px 0px -40px 0px" })
    : null;
  function observe(root = document) {
    $$(".reveal:not(.in)", root).forEach((el) => (io && !reduceMotion ? io.observe(el) : el.classList.add("in")));
  }

  // Bruma del atomizador al agregar un decant
  function spray(el, color) {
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
    el.animate([{ transform: "translateY(0)" }, { transform: "translateY(3px)" }, { transform: "translateY(0)" }], { duration: 250 });
  }
  function pop(el) {
    if (!el || reduceMotion) return;
    el.animate([{ transform: "scale(1)" }, { transform: "scale(1.06) rotate(-2deg)" }, { transform: "scale(1)" }], { duration: 380, easing: "ease-out" });
  }

  // Contadores de la portada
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

  // Carrusel de la portada
  const FEATURED = ["lattafa-khamrah", "dior-sauvage-eau-de-parfum", "versace-eros-edt", "jean-paul-gaultier-le-male-elixir", "afnan-9am-dive", "armaf-odyssey-mandarin-sky"]
    .map((id) => byId[id]).filter(Boolean);
  let heroIdx = 0, heroTimer;
  function showHero(i) {
    heroIdx = (i + FEATURED.length) % FEATURED.length;
    const p = FEATURED[heroIdx];
    $("#heroSlide").innerHTML = `<div class="slide"><div class="float f1">${bottleSVG(p)}</div><div class="float f2">${decantSVG(p, "10")}</div></div>`;
    tryPhoto(p, $("#heroSlide"));
    $("#heroGlow").style.background = `radial-gradient(circle, ${shade(p.liquido, 0.25)} 0%, transparent 65%)`;
    $("#heroCaption").innerHTML = `<span class="muted small">${p.marca}</span><strong>${p.nombre}</strong><span class="small">Decant desde <b>${money(p.decant["3"])}</b></span>`;
    $$("#heroDots button").forEach((b, k) => b.classList.toggle("active", k === heroIdx));
  }
  function startHero() {
    clearInterval(heroTimer);
    if (!reduceMotion) heroTimer = setInterval(() => showHero(heroIdx + 1), 3800);
  }
  $("#heroDots").innerHTML = FEATURED.map((p, k) => `<button role="tab" aria-label="${p.nombre}" data-k="${k}"></button>`).join("");
  $("#heroDots").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) { showHero(+b.dataset.k); startHero(); }
  });
  $("#heroCaption").addEventListener("click", () => {
    const p = FEATURED[heroIdx];
    state.q = p.nombre; $("#search").value = p.nombre;
    setMode("decant", true);
  });
  // Efecto 3D siguiendo el mouse
  const stage = $("#heroStage");
  if (!reduceMotion && matchMedia("(pointer: fine)").matches) {
    stage.addEventListener("pointermove", (e) => {
      const r = stage.getBoundingClientRect();
      const mx = (e.clientX - r.left) / r.width - 0.5, my = (e.clientY - r.top) / r.height - 0.5;
      $("#heroSlide").style.transform = `rotateY(${mx * 14}deg) rotateX(${-my * 10}deg) translate(${mx * 10}px, ${my * 8}px)`;
    });
    stage.addEventListener("pointerleave", () => ($("#heroSlide").style.transform = ""));
  }

  // Marcas en movimiento
  const brandsAll = [...new Set(ALL.map((p) => p.marca))];
  const brandRow = brandsAll.map((b) => `<span>${b}</span>`).join("");
  $("#marquee").innerHTML = brandRow + brandRow;
  $("#marquee").addEventListener("click", (e) => {
    const s = e.target.closest("span");
    if (!s) return;
    setMode("completo");
    state.brand = s.textContent; fillBrands(); render();
    $("#catalogo").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  });

  /* ================= Quiz ================= */
  const QUESTIONS = [
    { key: "g", q: "¿Para quién es?", opts: [["H", "Para hombre"], ["M", "Para mujer"], ["*", "Me da igual"]] },
    { key: "o", q: "¿Cuándo lo usarías más?", opts: [["dia", "Diario u oficina"], ["noche", "Noche o fiesta"], ["cita", "Una cita"], ["calor", "Días de calor"]] },
    { key: "f", q: "¿Qué aroma te gusta más?", opts: [["fresco", "Fresco y limpio"], ["dulce", "Dulce, tipo vainilla"], ["amaderado", "Amaderado"], ["especiado", "Especiado"], ["floral", "Floral"]] },
  ];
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
    if (qStep >= QUESTIONS.length) {
      box.innerHTML = `<div class="q-done"><strong>¡Listo! Esto es lo que te recomendamos probar:</strong><button class="link" id="quizReset">Volver a empezar</button></div>`;
      $("#quizReset").onclick = () => { qStep = 0; for (const k in answers) delete answers[k]; $("#quizResults").innerHTML = ""; renderQuiz(); };
      showResults();
      return;
    }
    const Q = QUESTIONS[qStep];
    box.innerHTML = `<div class="q-progress"><span style="width:${(qStep / QUESTIONS.length) * 100}%"></span></div>
      <p class="q-count">Pregunta ${qStep + 1} de ${QUESTIONS.length}</p>
      <h3 class="q-title">${Q.q}</h3>
      <div class="q-opts">${Q.opts.map(([v, t]) => `<button class="q-opt${Q.key === "f" ? " fam-opt fam-" + v : ""}" data-v="${v}">${t}</button>`).join("")}</div>
      ${qStep ? `<button class="link q-back">← Atrás</button>` : ""}`;
    box.classList.remove("q-anim"); void box.offsetWidth; box.classList.add("q-anim");
    $$(".q-opt", box).forEach((b) => b.onclick = () => { answers[Q.key] = b.dataset.v; qStep++; renderQuiz(); });
    const back = $(".q-back", box);
    if (back) back.onclick = () => { qStep--; renderQuiz(); };
  }
  function showResults() {
    const scored = ALL
      .filter((p) => answers.g === "*" || p.genero === answers.g || p.genero === "U")
      .map((p) => ({ p, s: (p.familia === answers.f ? 5 : 0) + (OCASION[answers.o][p.familia] || 0) + (p.decant ? 1.5 : 0) + Math.random() * 0.8 }))
      .sort((a, b) => b.s - a.s)
      .slice(0, 4);
    $("#quizResults").innerHTML = scored.map(({ p }, i) => cardHTML(p, p.decant ? "decant" : "completo", i)).join("");
    $$("#quizResults .card").forEach((c) => tryPhoto(byId[c.dataset.id], $(".visual", c)));
    observe($("#quizResults"));
  }

  /* ================= Pedido ================= */
  let cart = [];
  try {
    cart = JSON.parse(localStorage.getItem("mf-cart") || "[]")
      .map((i) => ({ k: i.k || "d", ...i }))
      .filter((i) => byId[i.id] && (i.k === "c" || byId[i.id].decant));
  } catch { cart = []; }
  const save = () => { try { localStorage.setItem("mf-cart", JSON.stringify(cart)); } catch {} };
  const unitPrice = (i) => (i.k === "d" ? byId[i.id].decant[i.size] : byId[i.id].precio);
  const itemLabel = (i) => (i.k === "d" ? `Decant ${i.size} ml` : `Botella completa ${byId[i.id].ml} ml`);

  function addToCart(item) {
    const found = cart.find((i) => i.k === item.k && i.id === item.id && i.size === item.size);
    if (found) found.qty++;
    else cart.push({ ...item, qty: 1 });
    save();
    renderCart();
    const badge = $("#cartCount");
    if (!reduceMotion) badge.animate([{ transform: "scale(1)" }, { transform: "scale(1.5)" }, { transform: "scale(1)" }], { duration: 400 });
    toast(`${byId[item.id].nombre} agregado`);
  }

  function renderCart() {
    const count = cart.reduce((n, i) => n + i.qty, 0);
    const total = cart.reduce((n, i) => n + (unitPrice(i) || 0) * i.qty, 0);
    const toQuote = cart.filter((i) => !unitPrice(i)).length;
    $("#cartCount").textContent = count;
    $("#cartTotal").textContent = money(total);
    $("#quoteNote").hidden = !toQuote;
    $("#quoteNote").textContent = `+ ${toQuote} perfume${toQuote === 1 ? "" : "s"} completo${toQuote === 1 ? "" : "s"} por cotizar`;
    $("#cartList").innerHTML = cart.length
      ? cart.map((i, k) => {
          const p = byId[i.id], u = unitPrice(i);
          return `<li>
            <div><div class="ci-name">${p.marca} ${p.nombre}</div><div class="ci-sub">${itemLabel(i)} · ${u ? money(u) : "precio por confirmar"}</div></div>
            <div class="qty"><button data-k="${k}" data-d="-1" aria-label="Quitar uno">−</button><span>${i.qty}</span><button data-k="${k}" data-d="1" aria-label="Agregar uno">+</button></div>
          </li>`;
        }).join("")
      : `<li class="cart-empty">Tu pedido está vacío.</li>`;

    const send = $("#sendOrder");
    const phone = (CFG.whatsapp || "").replace(/\D/g, "");
    if (!cart.length || !phone) {
      send.setAttribute("aria-disabled", "true");
      send.removeAttribute("href");
      send.textContent = phone ? "Enviar pedido por WhatsApp" : "WhatsApp aún no configurado";
    } else {
      const lines = cart.map((i) => {
        const p = byId[i.id], u = unitPrice(i);
        return `• ${i.qty} × ${p.marca} ${p.nombre} – ${itemLabel(i)}${u ? ` (${money(u * i.qty)})` : " (¿precio?)"}`;
      });
      const msg = `Hola, quiero hacer este pedido:\n${lines.join("\n")}\nTotal: ${money(total)}${toQuote ? " + perfumes por cotizar" : ""}`;
      send.href = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
      send.removeAttribute("aria-disabled");
      send.textContent = "Enviar pedido por WhatsApp";
    }
  }

  $("#cartList").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-k]");
    if (!b) return;
    const i = cart[+b.dataset.k];
    i.qty += +b.dataset.d;
    if (i.qty <= 0) cart.splice(+b.dataset.k, 1);
    save();
    renderCart();
  });

  const drawer = $("#drawer"), overlay = $("#overlay");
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
  if (CFG.entregas) links.push(`<span class="muted">${CFG.entregas}</span>`);
  $("#contactLinks").innerHTML = links.join("");

  if (FEATURED.length) { showHero(0); startHero(); }
  countUp();
  fillBrands();
  render();
  moveInk();
  renderQuiz();
  renderCart();
  observe();
})();
