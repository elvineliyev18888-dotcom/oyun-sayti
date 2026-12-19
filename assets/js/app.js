/* =========================================================
   Saytın məntiqi. Adətən bu faylı dəyişmək lazım deyil:
   oyunlar games.js-də, ayarlar config.js-də saxlanılır.
   ========================================================= */
(function () {
  "use strict";

  const SITE = window.SITE || {};
  const GAMES = (window.GAMES || []).filter(g => g && g.id && !g.hidden);
  const I18N = window.I18N || {};
  const LANGS = ["az", "en", "ru"].filter(l => I18N[l]);
  const page = document.body.dataset.page;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = window.matchMedia("(hover: hover)").matches;

  /* ---------- dil ---------- */
  let lang = localStorage.getItem("lang") || SITE.defaultLang || "az";
  if (!LANGS.includes(lang)) lang = LANGS[0] || "az";

  const ui = key => (I18N[lang] && I18N[lang][key]) || (I18N.az && I18N.az[key]) || key;
  const tr = v => {
    if (v == null) return "";
    if (typeof v === "string" || Array.isArray(v)) return v;
    return v[lang] ?? v.az ?? v.en ?? Object.values(v)[0] ?? "";
  };
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- qiymət və düymə ---------- */
  const isFree = g => !g.price || Number(g.price) === 0;
  const isSoon = g => g.status === "coming-soon";
  const priceText = g => {
    if (isFree(g)) return ui("free");
    try {
      return new Intl.NumberFormat(lang === "az" ? "en-US" : lang, { style: "currency", currency: g.currency || "USD", maximumFractionDigits: 2, minimumFractionDigits: 0 }).format(g.price);
    } catch (e) { return "$" + g.price; }
  };
  // Oyunun əsas düyməsi: al / yüklə / tezliklə
  function action(g) {
    if (isSoon(g)) return { label: ui("coming_soon"), href: "", kind: "soon" };
    if (isFree(g)) {
      return g.downloadUrl
        ? { label: ui("free_download"), href: g.downloadUrl, kind: "free" }
        : { label: ui("soon_download"), href: "", kind: "soon" };
    }
    return g.buyUrl
      ? { label: `${ui("buy")} — ${priceText(g)}`, href: g.buyUrl, kind: "buy" }
      : { label: ui("soon_sale"), href: "", kind: "soon" };
  }
  function actionButton(g, extra = "") {
    const a = action(g);
    const icon = a.kind === "free" ? ICON.download : a.kind === "buy" ? ICON.cart : ICON.clock;
    if (!a.href) return `<span class="btn btn-primary is-disabled ${extra}" aria-disabled="true">${icon}<span>${esc(a.label)}</span></span>`;
    return `<a class="btn btn-primary ${extra}" href="${esc(a.href)}" target="_blank" rel="noopener">${icon}<span>${esc(a.label)}</span></a>`;
  }
  function badge(g) {
    if (isSoon(g)) return `<span class="badge badge-soon">${esc(ui("soon"))}</span>`;
    if (isFree(g)) return `<span class="badge badge-free">${esc(ui("free"))}</span>`;
    return `<span class="badge badge-paid">${esc(priceText(g))}</span>`;
  }

  const ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',
    download: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0-5-5m5 5 5-5M4 19h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    cart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h9.2a1 1 0 0 0 1-.8L20 8H6.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9.5" cy="20" r="1.4" fill="currentColor"/><circle cx="17" cy="20" r="1.4" fill="currentColor"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    windows: '<svg viewBox="0 0 24 24" aria-label="Windows"><path d="M3 5.5 10.5 4.5v7H3zM11.5 4.3 21 3v8.5h-9.5zM3 12.5h7.5v7L3 18.5zM11.5 12.5H21V21l-9.5-1.3z" fill="currentColor"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m6 6-6-6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  const platformIcons = g => (g.platforms || []).map(p => ICON[p] || `<span class="plat-txt">${esc(p)}</span>`).join("");

  /* ---------- ümumi hissələr: menyu, dil, footer ---------- */
  function renderChrome() {
    document.documentElement.lang = lang;
    $$("[data-i18n]").forEach(el => { el.textContent = ui(el.dataset.i18n); });
    $$(".brand-name").forEach(el => { el.textContent = SITE.studioName || ""; });
    $$(".brand-sub").forEach(el => { el.textContent = SITE.studioSub || ""; });

    const sw = $("#lang-switch");
    if (sw) {
      sw.innerHTML = LANGS.map(l => `<button type="button" data-lang="${l}" class="${l === lang ? "is-active" : ""}" aria-pressed="${l === lang}">${l.toUpperCase()}</button>`).join("");
      sw.onclick = e => {
        const b = e.target.closest("button[data-lang]");
        if (!b || b.dataset.lang === lang) return;
        lang = b.dataset.lang;
        localStorage.setItem("lang", lang);
        render();
      };
    }

    const hasContact = !!SITE.email || (SITE.socials || []).some(s => s.url);
    $$('.nav-links a[href$="#contact"]').forEach(a => { a.hidden = !hasContact; });

    const foot = $("#footer-dyn");
    if (foot) {
      const socials = (SITE.socials || []).filter(s => s.url);
      foot.innerHTML = `
        <div class="foot-socials">${socials.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a>`).join("")}</div>
        <div class="foot-copy">© ${new Date().getFullYear()} ${esc(SITE.studioName || "")} ${esc(SITE.studioSub || "")}. ${esc(ui("rights"))}</div>`;
    }
  }

  // menyu: aşağı sürüşəndə fon, mobil menyu
  function setupNav() {
    const nav = $(".nav");
    if (!nav) return;
    const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const burger = $(".nav-burger");
    if (burger) burger.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", open);
    });
    $$(".nav-links a").forEach(a => a.addEventListener("click", () => nav.classList.remove("is-open")));
  }

  /* ---------- GİRİŞ ANİMASİYASI ---------- */
  function runIntro(done) {
    const splash = $("#splash");
    const mode = SITE.intro || "session";
    const seen = sessionStorage.getItem("introSeen");
    if (!splash || mode === "off" || (mode === "session" && seen)) {
      if (splash) splash.remove();
      done();
      return;
    }
    sessionStorage.setItem("introSeen", "1");
    document.body.classList.add("intro-lock");

    const nameEl = $(".sp-name", splash);
    const subEl = $(".sp-sub", splash);
    const pctEl = $(".sp-pct", splash);
    const barEl = $(".sp-bar i", splash);
    $(".sp-load-txt", splash).textContent = ui("intro_loading");
    $(".sp-skip", splash).textContent = ui("intro_skip");
    subEl.textContent = (SITE.studioSub || "").split("").join(" ");

    // hərflərin "şifrədən açılması" effekti
    const target = (SITE.studioName || "").toUpperCase();
    const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZƏÖÜŞÇĞİ0123456789#%&*/<>";
    const startT = performance.now();
    const scrambleDur = reduceMotion ? 1 : 1500;
    let finished = false;

    function frame(now) {
      const t = now - startT;
      // ad
      const k = Math.min(1, Math.max(0, (t - 350) / scrambleDur));
      const fixed = Math.floor(k * target.length);
      let out = "";
      for (let i = 0; i < target.length; i++) {
        const ch = target[i];
        if (ch === " ") { out += " "; continue; }
        if (i < fixed) out += ch;
        else if (t > 350) out += glyphs[(Math.random() * glyphs.length) | 0];
        else out += " ";
      }
      nameEl.textContent = out;
      // yüklənmə
      const p = Math.min(1, t / (reduceMotion ? 400 : 2600));
      const eased = 1 - Math.pow(1 - p, 3);
      const pct = Math.round(eased * 100);
      pctEl.textContent = String(pct).padStart(3, "0") + "%";
      barEl.style.transform = `scaleX(${eased})`;
      if (p < 1 && !finished) requestAnimationFrame(frame);
      else if (!finished) { nameEl.textContent = target; setTimeout(finish, reduceMotion ? 50 : 450); }
    }
    requestAnimationFrame(frame);

    function finish() {
      if (finished) return;
      finished = true;
      nameEl.textContent = target;
      splash.classList.add("is-out");
      document.body.classList.remove("intro-lock");
      done();
      setTimeout(() => splash.remove(), reduceMotion ? 300 : 1400);
    }
    const skip = () => { if (!finished) finish(); };
    splash.addEventListener("click", skip);
    window.addEventListener("keydown", function k(e) { if (["Escape", "Enter", " "].includes(e.key)) { skip(); window.removeEventListener("keydown", k); } });
  }

  /* ---------- video pəncərəsi ---------- */
  function openVideo(g) {
    const m = $("#video-modal");
    if (!m) return;
    const box = $(".vm-box", m);
    const yt = g.media && g.media.youtube;
    if (yt) {
      box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(yt)}?autoplay=1&rel=0" title="${esc(tr(g.title))}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
    } else if (g.media && g.media.trailer) {
      box.innerHTML = `<video src="${esc(g.media.trailer)}" poster="${esc(g.media.cover || "")}" controls autoplay playsinline></video>`;
    } else return;
    m.hidden = false;
    requestAnimationFrame(() => m.classList.add("is-open"));
    document.body.classList.add("modal-lock");
  }
  function closeModal(m) {
    m.classList.remove("is-open");
    document.body.classList.remove("modal-lock");
    setTimeout(() => { m.hidden = true; const b = $(".vm-box", m); if (b) b.innerHTML = ""; }, 300);
  }
  function setupModals() {
    $$(".modal").forEach(m => {
      m.addEventListener("click", e => { if (e.target === m || e.target.closest("[data-close]")) closeModal(m); });
    });
    window.addEventListener("keydown", e => {
      if (e.key === "Escape") $$(".modal.is-open").forEach(closeModal);
    });
  }
  const hasTrailer = g => g.media && (g.media.youtube || g.media.trailer);

  /* ---------- kartda hover zamanı video ---------- */
  function hoverVideo(card, src) {
    if (!src || !canHover) return;
    let v = null;
    card.addEventListener("mouseenter", () => {
      if (!v) {
        v = document.createElement("video");
        v.src = src; v.muted = true; v.loop = true; v.playsInline = true; v.preload = "auto";
        v.className = "card-video";
        $(".card-media", card).appendChild(v);
      }
      v.currentTime = 0;
      const p = v.play(); if (p) p.catch(() => {});
      card.classList.add("is-playing");
    });
    card.addEventListener("mouseleave", () => { if (v) v.pause(); card.classList.remove("is-playing"); });
  }

  /* ---------- görünəndə üzə çıxma ---------- */
  let io = null;
  function reveal() {
    if (!("IntersectionObserver" in window) || reduceMotion) { $$(".rv").forEach(e => e.classList.add("in")); return; }
    if (!io) io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    $$(".rv:not(.in)").forEach(e => io.observe(e));
  }

  /* =========================================================
     ANA SƏHİFƏ
     ========================================================= */
  let filter = "all";
  function renderHome() {
    const feat = GAMES.find(g => g.featured) || GAMES[0];
    const hero = $("#hero");
    if (feat && hero) {
      const m = feat.media || {};
      hero.innerHTML = `
        <div class="hero-bg">
          ${m.cover ? `<img src="${esc(m.cover)}" alt="" class="hero-poster">` : ""}
          ${m.preview ? `<video class="hero-video" src="${esc(m.preview)}" ${m.cover ? `poster="${esc(m.cover)}"` : ""} autoplay muted loop playsinline preload="auto"></video>` : ""}
        </div>
        <div class="hero-shade"></div>
        <div class="container hero-inner">
          <div class="hero-eyebrow h-anim"><span class="dot"></span>${esc(ui("featured"))}</div>
          <h1 class="hero-title h-anim" data-text="${esc(tr(feat.title))}">${esc(tr(feat.title))}</h1>
          ${feat.subtitle ? `<div class="hero-subtitle h-anim">${esc(tr(feat.subtitle))}</div>` : ""}
          <p class="hero-tagline h-anim">${esc(tr(feat.tagline) || tr(feat.short))}</p>
          <div class="chips h-anim">${(tr(feat.genres) || []).map(x => `<span class="chip">${esc(x)}</span>`).join("")}</div>
          <div class="hero-actions h-anim">
            ${actionButton(feat, "btn-lg")}
            ${hasTrailer(feat) ? `<button type="button" class="btn btn-ghost btn-lg" data-trailer="${esc(feat.id)}">${ICON.play}<span>${esc(ui("watch_trailer"))}</span></button>` : ""}
            <a class="btn btn-link" href="game.html?id=${encodeURIComponent(feat.id)}"><span>${esc(ui("details"))}</span>${ICON.arrow}</a>
          </div>
          <div class="hero-meta h-anim">
            <span class="plats">${platformIcons(feat)}</span>
            ${feat.languages ? `<span>${esc(feat.languages)}</span>` : ""}
            ${feat.engine ? `<span lang="en">${esc(feat.engine)}</span>` : ""}
            <span class="hero-price">${badge(feat)}</span>
          </div>
        </div>
        <a href="#games" class="scroll-cue" aria-label="${esc(ui("nav_games"))}"><span></span></a>`;
      const hv = $(".hero-video", hero);
      if (hv) { hv.addEventListener("playing", () => hero.classList.add("video-on"), { once: true }); const p = hv.play(); if (p) p.catch(() => {}); }
    }

    // filtr düymələri
    const tabs = $("#filters");
    const counts = {
      all: GAMES.length,
      free: GAMES.filter(g => isFree(g) && !isSoon(g)).length,
      paid: GAMES.filter(g => !isFree(g) && !isSoon(g)).length,
      soon: GAMES.filter(isSoon).length
    };
    const defs = [["all", "all"], ["free", "free_games"], ["paid", "paid_games"], ["soon", "soon"]].filter(([k]) => k === "all" || counts[k] > 0);
    if (tabs) {
      tabs.innerHTML = defs.map(([k, label]) => `<button type="button" data-f="${k}" class="${k === filter ? "is-active" : ""}">${esc(ui(label))}<sup>${counts[k]}</sup></button>`).join("");
      tabs.onclick = e => { const b = e.target.closest("button[data-f]"); if (!b) return; filter = b.dataset.f; renderHome(); };
    }

    // oyun kartları
    const grid = $("#grid");
    if (grid) {
      const list = GAMES.filter(g => filter === "all" || (filter === "free" && isFree(g) && !isSoon(g)) || (filter === "paid" && !isFree(g) && !isSoon(g)) || (filter === "soon" && isSoon(g)));
      grid.innerHTML = list.map((g, i) => {
        const m = g.media || {};
        return `
        <a class="card rv" style="--d:${i * 70}ms" href="game.html?id=${encodeURIComponent(g.id)}" data-preview="${esc(m.preview || "")}">
          <div class="card-media">
            ${m.cover ? `<img src="${esc(m.cover)}" alt="${esc(tr(g.title))}" loading="lazy">` : `<div class="card-ph">${esc(tr(g.title))}</div>`}
            <div class="card-media-shade"></div>
            ${badge(g)}
            ${m.preview && canHover ? `<span class="card-play">${ICON.play}</span>` : ""}
          </div>
          <div class="card-body">
            <div class="card-top">
              <h3>${esc(tr(g.title))}${g.subtitle ? ` <small>${esc(tr(g.subtitle))}</small>` : ""}</h3>
              <span class="plats">${platformIcons(g)}</span>
            </div>
            <p>${esc(tr(g.short))}</p>
            <div class="card-foot">
              <span class="genres">${(tr(g.genres) || []).slice(0, 3).map(esc).join(" · ")}</span>
              <span class="more">${esc(ui("details"))}${ICON.arrow}</span>
            </div>
          </div>
        </a>`;
      }).join("") + (filter === "all" || filter === "soon" ? `
        <div class="card card-next rv" style="--d:${list.length * 70}ms">
          <div class="next-inner">
            <div class="next-icon"><i></i><i></i><i></i></div>
            <h3>${esc(ui("next_game"))}</h3>
            <p>${esc(ui("next_game_sub"))}</p>
          </div>
        </div>` : "");
      $$(".card[data-preview]", grid).forEach(c => hoverVideo(c, c.dataset.preview));
    }

    // studiya bölməsi
    const about = $("#about-text");
    if (about) about.textContent = tr(SITE.about);
    const stats = $("#stats");
    if (stats) {
      const langs = new Set();
      GAMES.forEach(g => String(g.languages || "").split(/[·,\/]/).map(s => s.trim()).filter(Boolean).forEach(l => langs.add(l)));
      stats.innerHTML = [
        [GAMES.length, ui("stat_games")],
        [GAMES.filter(isFree).length, ui("stat_free")],
        [langs.size || LANGS.length, ui("stat_langs")]
      ].filter(([n]) => n > 0).map(([n, l]) => `<div class="stat"><b data-count="${n}">${n}</b><span>${esc(l)}</span></div>`).join("");
    }
    const contact = $("#contact-dyn");
    if (contact) {
      const socials = (SITE.socials || []).filter(s => s.url);
      contact.innerHTML = `
        ${SITE.email ? `<a class="contact-mail" href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>` : ""}
        <div class="contact-socials">${socials.map(s => `<a class="btn btn-ghost" href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a>`).join("")}</div>`;
      const sec = $("#contact");
      const noContact = !SITE.email && !socials.length;
      if (sec) sec.hidden = noContact;
    }
    $$(".tagline-dyn").forEach(el => { el.textContent = tr(SITE.tagline); });
    reveal();
  }

  /* =========================================================
     OYUN SƏHİFƏSİ
     ========================================================= */
  function renderGame() {
    const id = new URLSearchParams(location.search).get("id");
    const g = GAMES.find(x => x.id === id) || (id ? null : GAMES[0]);
    const root = $("#game");
    if (!root) return;
    if (!g) {
      root.innerHTML = `<div class="container notfound"><h1>${esc(ui("not_found"))}</h1><a class="btn btn-ghost" href="index.html#games">${ICON.back}<span>${esc(ui("back"))}</span></a></div>`;
      return;
    }
    const m = g.media || {};
    document.title = `${tr(g.title)} — ${SITE.studioName || ""}`;
    const desc = tr(g.description);
    const feats = tr(g.features) || [];
    const shots = m.screenshots || [];
    const req = g.requirements || {};
    const reqKeys = ["os", "cpu", "ram", "gpu", "storage"];
    const info = [
      ["platform", platformIcons(g) + " " + esc((g.platforms || []).map(p => p[0].toUpperCase() + p.slice(1)).join(", ")), true],
      ["size", g.size], ["version", g.version], ["release", g.release], ["languages", g.languages], ["engine", g.engine]
    ].filter(r => r[1]);

    root.innerHTML = `
      <section class="g-hero">
        <div class="hero-bg">
          ${m.cover ? `<img src="${esc(m.cover)}" alt="" class="hero-poster">` : ""}
          ${m.preview ? `<video class="hero-video" src="${esc(m.preview)}" autoplay muted loop playsinline></video>` : ""}
        </div>
        <div class="hero-shade"></div>
        <div class="container g-hero-inner">
          <a class="back-link" href="index.html#games">${ICON.back}<span>${esc(ui("back"))}</span></a>
          <div class="g-title-row">
            ${m.logo ? `<img class="g-logo" src="${esc(m.logo)}" alt="">` : ""}
            <div>
              <h1 class="hero-title" data-text="${esc(tr(g.title))}">${esc(tr(g.title))}</h1>
              ${g.subtitle ? `<div class="hero-subtitle">${esc(tr(g.subtitle))}</div>` : ""}
            </div>
          </div>
          <p class="hero-tagline">${esc(tr(g.tagline) || tr(g.short))}</p>
          <div class="chips">${(tr(g.genres) || []).map(x => `<span class="chip">${esc(x)}</span>`).join("")}</div>
        </div>
      </section>

      <div class="container g-layout">
        <aside class="buy-card rv">
          <div class="buy-price">${badge(g)}</div>
          ${actionButton(g, "btn-block btn-lg")}
          ${hasTrailer(g) ? `<button type="button" class="btn btn-ghost btn-block" data-trailer="${esc(g.id)}">${ICON.play}<span>${esc(ui("watch_trailer"))}</span></button>` : ""}
          <p class="buy-note">${esc(isFree(g) ? ui("free_note") : ui("secure_note"))}</p>
          <dl class="info">${info.map(([k, v, raw]) => `<div><dt>${esc(ui(k))}</dt><dd>${raw ? v : esc(v)}</dd></div>`).join("")}</dl>
        </aside>

        <div class="g-main">
          ${desc && desc.length ? `<section class="g-sec rv"><h2>${esc(ui("about_game"))}</h2>${(Array.isArray(desc) ? desc : [desc]).map(p => `<p>${esc(p)}</p>`).join("")}</section>` : ""}

          ${feats.length ? `<section class="g-sec rv"><h2>${esc(ui("features"))}</h2><ul class="feats">${feats.map(f => `<li>${esc(f)}</li>`).join("")}</ul></section>` : ""}

          ${(m.trailer || m.youtube || m.short) ? `
          <section class="g-sec rv"><h2>${esc(ui("videos"))}</h2>
            <div class="videos ${m.short ? "has-short" : ""}">
              ${m.youtube ? `<div class="vid vid-wide"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(m.youtube)}?rel=0" title="${esc(ui("trailer"))}" allow="encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>`
                : m.trailer ? `<figure class="vid vid-wide"><video src="${esc(m.trailer)}" poster="${esc(m.cover || "")}" controls preload="none" playsinline></video><figcaption>${esc(ui("trailer"))}</figcaption></figure>` : ""}
              ${m.short ? `<figure class="vid vid-tall"><video src="${esc(m.short)}" controls preload="none" playsinline></video><figcaption>${esc(ui("short_video"))}</figcaption></figure>` : ""}
            </div>
          </section>` : ""}

          ${shots.length ? `<section class="g-sec rv"><h2>${esc(ui("screenshots"))}</h2>
            <div class="shots">${shots.map((s, i) => `<button type="button" class="shot" data-i="${i}"><img src="${esc(s)}" alt="${esc(tr(g.title))} — ${i + 1}" loading="lazy"></button>`).join("")}</div>
          </section>` : ""}

          ${(g.controls || []).length ? `<section class="g-sec rv"><h2>${esc(ui("controls"))}</h2>
            <div class="controls">${g.controls.map(([k, v]) => `<div class="ctl"><span class="keys">${k.split(/\s+\/\s+|\s+/).filter(Boolean).map(x => `<kbd>${esc(x)}</kbd>`).join("")}</span><span>${esc(tr(v))}</span></div>`).join("")}</div>
          </section>` : ""}

          ${(req.min || req.rec) ? `<section class="g-sec rv"><h2>${esc(ui("requirements"))}</h2>
            <div class="reqs">${[["min", "minimum"], ["rec", "recommended"]].filter(([k]) => req[k]).map(([k, label]) => `
              <div class="req"><h3>${esc(ui(label))}</h3><dl>${reqKeys.filter(r => req[k][r]).map(r => `<div><dt>${esc(ui(r))}</dt><dd>${esc(req[k][r])}</dd></div>`).join("")}</dl></div>`).join("")}
            </div>
          </section>` : ""}

          ${(g.credits || []).length ? `<section class="g-sec rv"><details class="credits"><summary>${esc(ui("credits"))}</summary><ul>${g.credits.map(c => `<li>${esc(c)}</li>`).join("")}</ul></details></section>` : ""}
        </div>
      </div>`;

    // ekran şəkilləri: böyük baxış
    const lb = $("#lightbox");
    if (lb && shots.length) {
      let cur = 0;
      const img = $(".lb-img", lb), cnt = $(".lb-count", lb);
      const show = i => { cur = (i + shots.length) % shots.length; img.src = shots[cur]; cnt.textContent = `${cur + 1} / ${shots.length}`; };
      $$(".shot", root).forEach(b => b.addEventListener("click", () => {
        show(+b.dataset.i); lb.hidden = false; requestAnimationFrame(() => lb.classList.add("is-open")); document.body.classList.add("modal-lock");
      }));
      $(".lb-prev", lb).onclick = e => { e.stopPropagation(); show(cur - 1); };
      $(".lb-next", lb).onclick = e => { e.stopPropagation(); show(cur + 1); };
      lb.onclick = e => { if (e.target === lb || e.target.closest("[data-close]")) { lb.classList.remove("is-open"); document.body.classList.remove("modal-lock"); setTimeout(() => { lb.hidden = true; }, 300); } };
      window.onkeydown = e => {
        if (lb.hidden) return;
        if (e.key === "ArrowLeft") show(cur - 1);
        if (e.key === "ArrowRight") show(cur + 1);
      };
    }
    reveal();
  }

  /* ---------- treyler düymələri ---------- */
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-trailer]");
    if (!b) return;
    const g = GAMES.find(x => x.id === b.dataset.trailer);
    if (g) openVideo(g);
  });

  /* ---------- işə salma ---------- */
  function render() {
    renderChrome();
    if (page === "home") renderHome();
    if (page === "game") renderGame();
  }

  render();
  setupNav();
  setupModals();
  if (page === "home") runIntro(() => document.body.classList.add("is-ready"));
  else document.body.classList.add("is-ready");
})();
