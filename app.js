(() => {
  const PRODUCTS = window.PRODUCTOS || [];
  const CFG = window.CONFIG || {};
  const SIZES = ["3", "5", "10"];
  const $ = (s) => document.querySelector(s);
  const money = (n) => "$" + n.toLocaleString("es-MX");

  /* ---------------- Ilustraciones ---------------- */
  function shade(hex, amt) {
    let h = hex.replace("#", "");
    if (h.length === 3) h = h.split("").map((c) => c + c).join("");
    const n = parseInt(h, 16);
    const f = (v) => Math.max(0, Math.min(255, Math.round(v + amt * 255)));
    const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
    return `rgb(${r},${g},${b})`;
  }

  // Cada forma: cuerpo (body), cuello (neck) y tapa (cap), en un lienzo de 120×210
  const SHAPES = {
    rect: {
      body: '<rect x="22" y="70" width="76" height="132" rx="8"/>',
      neck: '<rect x="50" y="58" width="20" height="14"/>',
      cap: '<rect x="36" y="14" width="48" height="46" rx="5"/>',
    },
    tall: {
      body: '<rect x="30" y="58" width="60" height="144" rx="5"/>',
      neck: '<rect x="50" y="47" width="20" height="13"/>',
      cap: '<rect x="40" y="8" width="40" height="41" rx="4"/>',
    },
    cyl: {
      body: '<rect x="26" y="78" width="68" height="124" rx="16"/>',
      neck: '<rect x="48" y="66" width="24" height="14"/>',
      cap: '<rect x="42" y="26" width="36" height="42" rx="6"/>',
      extra: '<rect x="34" y="120" width="52" height="40" rx="2" fill="#fff" stroke="rgba(0,0,0,.08)" stroke-width=".5"/><rect x="40" y="132" width="40" height="3" fill="#bbb"/><rect x="44" y="140" width="32" height="2" fill="#ccc"/>',
    },
    round: {
      body: '<path d="M60 76C100 76 112 110 112 146C112 182 92 202 60 202C28 202 8 182 8 146C8 110 20 76 60 76Z"/>',
      neck: '<rect x="50" y="62" width="20" height="16"/>',
      cap: '<rect x="40" y="20" width="40" height="44" rx="6"/>',
    },
    flask: {
      body: '<rect x="18" y="70" width="84" height="132" rx="40"/>',
      neck: '<rect x="52" y="56" width="16" height="16"/>',
      cap: '<rect x="46" y="24" width="28" height="34" rx="4"/>',
    },
    torso: {
      body: '<path d="M30 72Q60 62 90 72Q102 80 98 100Q92 130 88 150Q92 185 84 202L36 202Q28 185 32 150Q28 130 22 100Q18 80 30 72Z"/>',
      neck: '<rect x="50" y="56" width="20" height="12"/>',
      cap: '<rect x="44" y="24" width="32" height="34" rx="4"/>',
      stripes: true,
    },
    trophy: {
      body: '<path d="M20 70L100 70L90 150Q86 165 74 168L74 186L92 192L92 202L28 202L28 192L46 186L46 168Q34 165 30 150Z"/>',
      neck: '<rect x="50" y="58" width="20" height="13"/>',
      cap: '<rect x="40" y="22" width="40" height="38" rx="3"/>',
    },
    bolt: {
      body: '<path d="M50 62L94 62L74 122L98 122L42 206L56 140L28 140Z"/>',
      neck: "",
      cap: '<rect x="56" y="24" width="32" height="40" rx="4"/>',
    },
    facet: {
      body: '<path d="M38 70L82 70L104 92L104 180L82 202L38 202L16 180L16 92Z"/>',
      neck: '<rect x="52" y="60" width="16" height="12"/>',
      cap: '<path d="M46 16L74 16L82 30L82 52L74 62L46 62L38 52L38 30Z"/>',
    },
  };

  let uidCounter = 0;
  function bottleSVG(p, cls = "bottle") {
    const s = SHAPES[p.forma] || SHAPES.rect;
    const u = "b" + uidCounter++;
    const stripes = s.stripes
      ? `<g clip-path="url(#${u}c)" fill="#fff" opacity=".12">${[80, 96, 112, 128, 144, 160, 176, 192].map((y) => `<rect x="0" y="${y}" width="120" height="6"/>`).join("")}</g>`
      : "";
    return `<svg class="${cls}" viewBox="0 0 120 210" role="img" aria-label="Botella de ${p.marca} ${p.nombre}">
      <defs>
        <linearGradient id="${u}l" x1="0" x2="1"><stop offset="0" stop-color="${shade(p.liquido, 0.18)}"/><stop offset=".55" stop-color="${p.liquido}"/><stop offset="1" stop-color="${shade(p.liquido, -0.22)}"/></linearGradient>
        <linearGradient id="${u}g" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset=".18" stop-color="#fff" stop-opacity=".38"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".85" stop-color="#fff" stop-opacity="0"/><stop offset=".93" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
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
    const u = "d" + uidCounter++;
    const tubeY = 38, tubeH = 88;
    const lh = tubeH * LEVEL[size];
    return `<svg class="decant" viewBox="0 0 44 130" role="img" aria-label="Decant de ${size} ml">
      <defs>
        <clipPath id="${u}c"><rect x="10" y="${tubeY}" width="24" height="${tubeH}" rx="11"/></clipPath>
        <linearGradient id="${u}m" x1="0" x2="1"><stop offset="0" stop-color="#8d8d95"/><stop offset=".4" stop-color="#e8e8ee"/><stop offset="1" stop-color="#77777f"/></linearGradient>
        <linearGradient id="${u}l" x1="0" x2="1"><stop offset="0" stop-color="${shade(p.liquido, 0.15)}"/><stop offset="1" stop-color="${shade(p.liquido, -0.2)}"/></linearGradient>
      </defs>
      <rect x="18" y="2" width="8" height="6" rx="2" fill="url(#${u}m)"/>
      <rect x="12" y="7" width="20" height="25" rx="4" fill="url(#${u}m)"/>
      <rect x="13" y="31" width="18" height="8" rx="1" fill="url(#${u}m)"/>
      <rect x="10" y="${tubeY}" width="24" height="${tubeH}" rx="11" fill="rgba(255,255,255,.7)"/>
      <g clip-path="url(#${u}c)">
        <rect class="lvl" x="10" y="${tubeY + tubeH - lh}" width="24" height="${lh}" fill="url(#${u}l)"/>
        <rect x="13" y="${tubeY}" width="4" height="${tubeH}" fill="#fff" opacity=".28"/>
      </g>
      <rect x="10" y="${tubeY}" width="24" height="${tubeH}" rx="11" fill="none" stroke="rgba(0,0,0,.22)" stroke-width="1"/>
      <rect x="10" y="66" width="24" height="16" fill="#fff" stroke="rgba(0,0,0,.08)" stroke-width=".5"/>
      <text class="lbl" x="22" y="77" text-anchor="middle" font-size="7.5" font-family="Inter, sans-serif" font-weight="600" fill="#222">${size} ml</text>
    </svg>`;
  }

  // Si existe una foto real en img/botellas/<id>.jpg, la usa en lugar de la ilustración
  const noPhoto = new Set();
  const EXTS = ["jpg", "png", "webp", "jpeg"];
  function tryPhoto(p, holder, k = 0) {
    if (noPhoto.has(p.id)) return;
    if (k >= EXTS.length) { noPhoto.add(p.id); return; }
    const img = new Image();
    img.onerror = () => tryPhoto(p, holder, k + 1);
    img.onload = () => {
      img.className = "bottle";
      img.alt = `${p.marca} ${p.nombre}`;
      const svg = holder.querySelector("svg.bottle");
      if (svg) svg.replaceWith(img);
    };
    img.src = `img/botellas/${p.id}.${EXTS[k]}`;
  }

  /* ---------------- Catálogo ---------------- */
  const group = (p) => (p.precios["5"] <= 120 ? "1" : p.precios["5"] <= 250 ? "2" : "3");
  const state = { q: "", brand: "", range: "all", sort: "precio-asc" };
  const selected = {}; // id -> tamaño elegido

  const brands = [...new Set(PRODUCTS.map((p) => p.marca))].sort((a, b) => a.localeCompare(b, "es"));
  $("#brand").insertAdjacentHTML("beforeend", brands.map((b) => `<option>${b}</option>`).join(""));

  const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

  function cardHTML(p) {
    const size = selected[p.id] || "5";
    return `<article class="card" data-id="${p.id}">
      <div class="visual">
        <span class="tag">Botella de ${p.ml} ml</span>
        ${bottleSVG(p)}
        ${decantSVG(p, size)}
      </div>
      <div class="body">
        <div>
          <div class="brand">${p.marca}</div>
          <h3 class="name">${p.nombre}</h3>
        </div>
        <div class="sizes" role="group" aria-label="Tamaño del decant">
          ${SIZES.map((s) => `<button class="size${s === size ? " active" : ""}" data-size="${s}"><small>${s} ml</small><b>${money(p.precios[s])}</b></button>`).join("")}
        </div>
        <button class="btn add" data-add>Agregar · ${money(p.precios[size])}</button>
      </div>
    </article>`;
  }

  function render() {
    const q = norm(state.q.trim());
    let list = PRODUCTS.filter((p) =>
      (!q || norm(p.marca + " " + p.nombre).includes(q)) &&
      (!state.brand || p.marca === state.brand) &&
      (state.range === "all" || group(p) === state.range)
    );
    const by = {
      "precio-asc": (a, b) => a.precios["5"] - b.precios["5"],
      "precio-desc": (a, b) => b.precios["5"] - a.precios["5"],
      nombre: (a, b) => (a.marca + a.nombre).localeCompare(b.marca + b.nombre, "es"),
    }[state.sort];
    list.sort(by);
    $("#grid").innerHTML = list.map(cardHTML).join("");
    $("#empty").hidden = list.length > 0;
    $("#resultCount").textContent = `${list.length} perfume${list.length === 1 ? "" : "s"}`;
    $("#grid").querySelectorAll(".card").forEach((c) => tryPhoto(byId[c.dataset.id], c.querySelector(".visual")));
  }
  const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));

  $("#search").addEventListener("input", (e) => { state.q = e.target.value; render(); });
  $("#brand").addEventListener("change", (e) => { state.brand = e.target.value; render(); });
  $("#sort").addEventListener("change", (e) => { state.sort = e.target.value; render(); });
  $("#ranges").addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if (!b) return;
    document.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c === b));
    state.range = b.dataset.range;
    render();
  });

  $("#grid").addEventListener("click", (e) => {
    const card = e.target.closest(".card");
    if (!card) return;
    const p = byId[card.dataset.id];
    const sizeBtn = e.target.closest(".size");
    if (sizeBtn) {
      const size = sizeBtn.dataset.size;
      selected[p.id] = size;
      card.querySelectorAll(".size").forEach((b) => b.classList.toggle("active", b === sizeBtn));
      card.querySelector("svg.decant").outerHTML = decantSVG(p, size);
      card.querySelector("[data-add]").textContent = `Agregar · ${money(p.precios[size])}`;
      return;
    }
    if (e.target.closest("[data-add]")) {
      addToCart(p.id, selected[p.id] || "5");
    }
  });

  /* ---------------- Pedido ---------------- */
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem("mf-cart") || "[]").filter((i) => byId[i.id]); } catch { cart = []; }
  const save = () => { try { localStorage.setItem("mf-cart", JSON.stringify(cart)); } catch {} };

  function addToCart(id, size) {
    const item = cart.find((i) => i.id === id && i.size === size);
    if (item) item.qty++;
    else cart.push({ id, size, qty: 1 });
    save();
    renderCart();
    toast(`${byId[id].nombre} ${size} ml agregado`);
  }

  function renderCart() {
    const count = cart.reduce((n, i) => n + i.qty, 0);
    const total = cart.reduce((n, i) => n + i.qty * byId[i.id].precios[i.size], 0);
    $("#cartCount").textContent = count;
    $("#cartTotal").textContent = money(total);
    $("#cartList").innerHTML = cart.length
      ? cart.map((i, k) => {
          const p = byId[i.id];
          return `<li>
            <div><div class="ci-name">${p.marca} ${p.nombre}</div><div class="ci-sub">Decant ${i.size} ml · ${money(p.precios[i.size])}</div></div>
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
      const lines = cart.map((i) => `• ${i.qty} × ${byId[i.id].marca} ${byId[i.id].nombre} – ${i.size} ml (${money(byId[i.id].precios[i.size] * i.qty)})`);
      const msg = `Hola, quiero hacer este pedido:\n${lines.join("\n")}\nTotal: ${money(total)}`;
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

  /* ---------------- Contacto y portada ---------------- */
  const links = [];
  const phone = (CFG.whatsapp || "").replace(/\D/g, "");
  if (phone) links.push(`<a href="https://wa.me/${phone}" target="_blank" rel="noopener">WhatsApp</a>`);
  if (CFG.instagram) links.push(`<a href="https://instagram.com/${CFG.instagram.replace(/^@/, "")}" target="_blank" rel="noopener">Instagram</a>`);
  if (CFG.entregas) links.push(`<span class="muted">${CFG.entregas}</span>`);
  $("#contactLinks").innerHTML = links.join("");

  const hero = byId["lattafa-khamrah"] || PRODUCTS[0];
  if (hero) $("#heroArt").innerHTML = bottleSVG(hero, "bottle") + decantSVG(hero, "10");

  render();
  renderCart();
})();
