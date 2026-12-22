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
  // Hər dilin öz ünvanı var: / (ingilis), /az/ və /ru/. Dil <html lang> ilə, saytın kökü data-root ilə verilir.
  const ROOT = document.documentElement.dataset.root || "";
  const lang = LANGS.includes(document.documentElement.lang) ? document.documentElement.lang : "en";
  const file = page === "game" ? "game.html" : "index.html";
  const langUrl = l => ROOT + (l === "en" ? "" : l + "/") + file + (page === "game" ? location.search : "");
  // games.js-dəki "games/..." və "downloads/..." yolları kökə görə yazılır
  const asset = p => (!p || /^([a-z]+:|\/)/i.test(p) ? p || "" : ROOT + p);

  const ui = key => [lang, "en", "az"].map(l => I18N[l] && I18N[l][key]).find(v => v !== undefined) ?? key;
  const tr = v => {
    if (v == null) return "";
    if (typeof v === "string" || Array.isArray(v)) return v;
    return v[lang] ?? v.en ?? v.az ?? Object.values(v)[0] ?? "";
  };
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const gameUrl = g => `game.html?id=${encodeURIComponent(g.id)}`;

  /* ---------- qiymət və düymə ---------- */
  const isFree = g => !g.price || Number(g.price) === 0;
  const isSoon = g => g.status === "coming-soon";
  // Gumroad məhsul linki (məs. https://blacknight.gumroad.com/l/last-shift-2)
  const isGumroad = url => /^https:\/\/([a-z0-9-]+\.)*(gumroad\.com|gum\.co)\//i.test(url || "");
  const onSale = g => !isSoon(g) && !isFree(g) && !!g.buyUrl;
  const arr = v => (Array.isArray(v) ? v : []);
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
    // Fayl öz saytımızdadırsa (məs. "downloads/oyun.zip"), düymə onu yeni tab açmadan dərhal yükləyir
    const local = a.kind === "free" && !/^https?:\/\//i.test(a.href);
    let attrs = local ? `download` : `target="_blank" rel="noopener"`;
    // Pullu oyun: Gumroad ödəniş pəncərəsi saytın üstündə açılır (config.js → checkout)
    if (a.kind === "buy" && isGumroad(a.href)) {
      attrs += ` data-buy="gumroad"`;
      if (SITE.checkout === "new-tab") attrs += ` data-gumroad-ignore="true"`;
    }
    return `<a class="btn btn-primary ${extra}" href="${esc(asset(a.href))}" ${attrs}>${icon}<span>${esc(a.label)}</span></a>`;
  }
  // Gumroad-un rəsmi skripti yalnız satışda Gumroad oyunu olanda yüklənir.
  // O, "Al" düyməsinə basanda məhsul və ödəniş pəncərəsini saytın üstündə açır.
  // Kart məlumatı Gumroad-da qalır, oyun faylı yalnız ödənişdən sonra verilir.
  function loadCheckout() {
    if (SITE.checkout === "new-tab" || document.querySelector("script[src*='/js/gumroad.js']")) return;
    if (!GAMES.some(g => onSale(g) && isGumroad(g.buyUrl))) return;
    const s = document.createElement("script");
    s.src = "https://gumroad.com/js/gumroad.js";
    s.async = true;
    document.body.appendChild(s);
  }
  const buyNote = g => (isFree(g) ? ui("free_note") : isGumroad(g.buyUrl) ? ui("secure_note_gumroad") : ui("secure_note"));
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
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m6 6-6-6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    link: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1m-2 5a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    // "necə yükləmək" addımlarının ikonları
    pick: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 9h18M8 4v5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="m10 13 2 2 4-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    zip: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8l4 4v14H6z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M14 3v4h4M11 6h1M11 9h1M11 12h1" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="10" y="14" width="3" height="4" rx="1" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
    gamepad: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 8h10a5 5 0 0 1 4.6 7l-.6 1.4a2.5 2.5 0 0 1-4 .8L15 15H9l-2 2.2a2.5 2.5 0 0 1-4-.8L2.4 15A5 5 0 0 1 7 8z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M7 11v3M5.5 12.5h3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="16" cy="11.5" r="1" fill="currentColor"/><circle cx="18" cy="13.5" r="1" fill="currentColor"/></svg>',
    story: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z M4 5v16M8 7h6M8 10h6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    globe: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
    shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 4 6v6c0 4.4 3.4 8 8 9 4.6-1 8-4.6 8-9V6z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 8v5M12 16v.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'
  };
  const platformIcons = g => (g.platforms || []).map(p => ICON[p] || `<span class="plat-txt">${esc(p)}</span>`).join("");

  /* ---------- ümumi hissələr: menyu, dil, footer ---------- */
  function renderChrome() {
    $$("[data-i18n]").forEach(el => { const v = ui(el.dataset.i18n); if (typeof v === "string") el.textContent = v; });
    $$(".brand-name").forEach(el => { el.textContent = SITE.studioName || ""; });
    $$(".brand-sub").forEach(el => { el.textContent = SITE.studioSub || ""; });
    $$(".tagline-dyn").forEach(el => { el.textContent = tr(SITE.tagline); });

    const sw = $("#lang-switch");
    if (sw) {
      sw.innerHTML = LANGS.map(l => `<a href="${esc(langUrl(l))}" hreflang="${l}" data-lang="${l}" class="${l === lang ? "is-active" : ""}"${l === lang ? ' aria-current="true"' : ""}>${l.toUpperCase()}</a>`).join("");
      sw.onclick = e => {
        const a = e.target.closest("a[data-lang]");
        if (a) localStorage.setItem("lang", a.dataset.lang);
      };
    }

    const socials = (SITE.socials || []).filter(s => s.url);
    const hasContact = !!SITE.email || socials.length > 0;
    $$('a[href$="#contact"]').forEach(a => { a.hidden = !hasContact; });

    const follow = $("#foot-follow");
    if (follow) follow.innerHTML = socials.length || SITE.email ? `
      <h4>${esc(ui("foot_follow"))}</h4>
      <ul class="foot-links">
        ${socials.map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a></li>`).join("")}
        ${SITE.email ? `<li><a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a></li>` : ""}
      </ul>` : "";

    const foot = $("#footer-dyn");
    if (foot) {
      foot.innerHTML = `
        <div class="foot-socials">${page === "game" ? socials.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a>`).join("") : ""}</div>
        <div class="foot-copy">© ${new Date().getFullYear()} ${esc(SITE.studioName || "")} ${esc(SITE.studioSub || "")}. ${esc(ui("rights"))}</div>
        <div class="foot-note">${esc(ui("stats_note"))} <a href="${ROOT}privacy.html#${lang}">${esc(ui("privacy"))}</a></div>`;
    }
    const top = $(".to-top");
    if (top) top.setAttribute("aria-label", ui("to_top"));
  }

  // menyu: aşağı sürüşəndə fon, mobil menyu, oxuma zolağı, yuxarı düyməsi
  function setupNav() {
    const nav = $(".nav");
    const bar = $(".scroll-progress i");
    const top = $(".to-top");
    const onScroll = () => {
      const y = window.scrollY;
      if (nav) nav.classList.toggle("is-scrolled", y > 30);
      const max = document.documentElement.scrollHeight - innerHeight;
      if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      if (top) top.classList.toggle("is-on", y > innerHeight * 0.8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    if (top) top.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));
    const burger = $(".nav-burger");
    if (burger && nav) burger.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", open);
    });
    $$(".nav-links a").forEach(a => a.addEventListener("click", () => nav && nav.classList.remove("is-open")));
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
    const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*/<>";
    const startT = performance.now();
    const scrambleDur = reduceMotion ? 1 : 1500;
    let finished = false;

    function frame(now) {
      const t = now - startT;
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
      const p = Math.min(1, t / (reduceMotion ? 400 : 2600));
      const eased = 1 - Math.pow(1 - p, 3);
      pctEl.textContent = String(Math.round(eased * 100)).padStart(3, "0") + "%";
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

  /* ---------- GECƏ SƏMASI (ana səhifənin fonu) ----------
     Ulduzlar, yavaş axan duman, arabir axan ulduz; siçana görə yüngül paralaks. */
  function nightSky() {
    const cv = $("#night");
    if (!cv) return;
    const ctx = cv.getContext("2d");
    const hero = cv.parentElement;
    let W = 0, H = 0, dpr = 1, stars = [], embers = [], shoot = null, raf = 0, running = false;
    let mx = 0, my = 0, tx = 0, ty = 0;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.6);
      W = hero.clientWidth; H = hero.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      cv.style.width = W + "px"; cv.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(520, (W * H) / 2600));
      stars = Array.from({ length: n }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        z: Math.random() * 0.9 + 0.1,               // dərinlik: paralaks və ölçü
        r: Math.random() * 1.1 + 0.25,
        tw: Math.random() * Math.PI * 2, ts: 0.6 + Math.random() * 1.8,
        warm: Math.random() < 0.12
      }));
      const e = Math.round(Math.min(46, W / 30));
      embers = Array.from({ length: e }, () => newEmber(true));
    }
    function newEmber(anyY) {
      return { x: Math.random() * W, y: anyY ? Math.random() * H : H + 10, v: 0.15 + Math.random() * 0.45, s: Math.random() * 1.6 + 0.6, a: Math.random() * 0.5 + 0.2, w: Math.random() * 6.28 };
    }
    function draw(t) {
      ctx.clearRect(0, 0, W, H);
      tx += (mx - tx) * 0.04; ty += (my - ty) * 0.04;
      // ulduzlar
      for (const s of stars) {
        const a = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(s.tw + t * 0.001 * s.ts));
        const x = s.x + tx * 18 * s.z, y = s.y + ty * 12 * s.z;
        ctx.globalAlpha = a * (0.4 + s.z * 0.6);
        ctx.fillStyle = s.warm ? "#ffcf8a" : "#e9eefc";
        ctx.beginPath(); ctx.arc(x, y, s.r * (0.6 + s.z * 0.6), 0, 6.283); ctx.fill();
      }
      // yuxarı qalxan közlər
      for (const e of embers) {
        e.y -= e.v; e.w += 0.01;
        const x = e.x + Math.sin(e.w) * 12 + tx * 10;
        if (e.y < -10) Object.assign(e, newEmber(false));
        const g = ctx.createRadialGradient(x, e.y, 0, x, e.y, e.s * 4);
        g.addColorStop(0, "rgba(255,150,60," + e.a + ")");
        g.addColorStop(1, "rgba(255,90,31,0)");
        ctx.globalAlpha = 1; ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, e.y, e.s * 4, 0, 6.283); ctx.fill();
      }
      // axan ulduz
      if (!shoot && Math.random() < 0.004) shoot = { x: Math.random() * W * 0.7 + W * 0.2, y: Math.random() * H * 0.35, vx: -(6 + Math.random() * 4), vy: 2.2 + Math.random() * 1.5, life: 1 };
      if (shoot) {
        const s = shoot;
        const grd = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 14, s.y - s.vy * 14);
        grd.addColorStop(0, `rgba(255,255,255,${0.9 * s.life})`);
        grd.addColorStop(1, "rgba(255,255,255,0)");
        ctx.globalAlpha = 1; ctx.strokeStyle = grd; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 14, s.y - s.vy * 14); ctx.stroke();
        s.x += s.vx; s.y += s.vy; s.life -= 0.012;
        if (s.life <= 0 || s.x < -50) shoot = null;
      }
      ctx.globalAlpha = 1;
      if (running) raf = requestAnimationFrame(draw);
    }
    function start() { if (!running && !reduceMotion) { running = true; raf = requestAnimationFrame(draw); } }
    function stop() { running = false; cancelAnimationFrame(raf); }

    resize();
    if (reduceMotion) draw(0); else start();
    let rt = 0;
    window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { resize(); if (reduceMotion) draw(0); }, 150); });
    if (canHover) hero.addEventListener("mousemove", e => {
      const r = hero.getBoundingClientRect();
      mx = (e.clientX - r.left) / r.width - 0.5; my = (e.clientY - r.top) / r.height - 0.5;
      hero.style.setProperty("--px", mx.toFixed(3)); hero.style.setProperty("--py", my.toFixed(3));
    });
    // görünmədikdə dayandır (batareya və sürət üçün)
    if ("IntersectionObserver" in window) new IntersectionObserver(es => es.forEach(en => en.isIntersecting ? start() : stop())).observe(hero);
    document.addEventListener("visibilitychange", () => document.hidden ? stop() : start());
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
      box.innerHTML = `<video src="${esc(asset(g.media.trailer))}" poster="${esc(asset(g.media.cover))}" controls autoplay playsinline></video>`;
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
    window.addEventListener("keydown", e => { if (e.key === "Escape") $$(".modal.is-open").forEach(closeModal); });
  }
  const hasTrailer = g => g.media && (g.media.youtube || g.media.trailer);

  /* ---------- kart effektləri: siçan işığı, hover videosu ---------- */
  function cardFx(card) {
    if (!canHover) return;
    card.addEventListener("mousemove", e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
      card.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%");
    });
    const src = card.dataset.preview;
    if (!src) return;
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

  /* ---------- görünəndə üzə çıxma, rəqəm sayğacı ---------- */
  let io = null;
  function reveal() {
    if (!("IntersectionObserver" in window) || reduceMotion) { $$(".rv").forEach(e => e.classList.add("in")); return; }
    if (!io) io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    $$(".rv:not(.in)").forEach(e => io.observe(e));
  }
  function countUp(root) {
    $$("[data-count]", root).forEach(el => {
      const n = +el.dataset.count;
      if (reduceMotion || n < 2) { el.textContent = n; return; }
      const t0 = performance.now(), d = 1200;
      const step = now => { const p = Math.min(1, (now - t0) / d); el.textContent = Math.round(n * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  }

  /* ---------- oyun kartı ---------- */
  function cardHtml(g, i, spotlight) {
    const m = g.media || {};
    const prev = SITE.cardPreview === false ? "" : asset(m.preview);
    return `
      <article class="card rv ${spotlight ? "card-spot" : ""}" style="--d:${i * 70}ms" data-preview="${esc(prev)}">
        <a class="card-link" href="${gameUrl(g)}" aria-label="${esc(tr(g.title))}"></a>
        <div class="card-media">
          ${m.cover ? `<img src="${esc(asset(m.cover))}" alt="" loading="lazy">` : `<div class="card-ph">${esc(tr(g.title))}</div>`}
          <div class="card-media-shade"></div>
          <div class="card-badges">${spotlight ? `<span class="badge badge-spot">★ ${esc(ui("spotlight"))}</span>` : ""}${badge(g)}</div>
          ${prev && canHover ? `<span class="card-play">${ICON.play}</span>` : ""}
        </div>
        <div class="card-body">
          <div class="card-top">
            <h3>${esc(tr(g.title))}${g.subtitle ? ` <small>${esc(tr(g.subtitle))}</small>` : ""}</h3>
            <span class="plats">${platformIcons(g)}</span>
          </div>
          <p>${esc(spotlight ? (tr(g.tagline) || tr(g.short)) : tr(g.short))}</p>
          ${spotlight ? `<div class="chips">${(tr(g.genres) || []).map(x => `<span class="chip">${esc(x)}</span>`).join("")}</div>` : ""}
          <div class="card-foot">
            ${spotlight ? `<div class="card-actions">${actionButton(g)}<a class="btn btn-ghost" href="${gameUrl(g)}"><span>${esc(ui("details"))}</span>${ICON.arrow}</a></div>`
              : `<span class="genres">${(tr(g.genres) || []).slice(0, 3).map(esc).join(" · ")}</span><span class="more">${esc(ui("details"))}${ICON.arrow}</span>`}
          </div>
        </div>
      </article>`;
  }

  /* =========================================================
     ANA SƏHİFƏ
     ========================================================= */
  let filter = "all";
  function renderHome() {
    // böyük studiya başlığı
    const lines = SITE.heroLines || String(SITE.studioName || "").split(" ");
    const s1 = $(".st-1"), s2 = $(".st-2");
    if (s1) s1.textContent = lines[0] || "";
    if (s2) s2.textContent = lines.slice(1).join(" ");
    const st = $(".studio-title");
    if (st) st.setAttribute("aria-label", SITE.studioName || "");

    // statistika
    const langs = new Set();
    GAMES.forEach(g => String(g.languages || "").split(/[·,\/]/).map(s => s.trim()).filter(Boolean).forEach(l => langs.add(l)));
    const stats = [
      [GAMES.filter(g => !isSoon(g)).length, ui("stat_games")],
      [GAMES.filter(g => isFree(g) && !isSoon(g)).length, ui("stat_free")],
      [langs.size || LANGS.length, ui("stat_langs")]
    ].filter(([n]) => n > 0);
    const hs = $("#hero-stats");
    if (hs) { hs.innerHTML = stats.map(([n, l]) => `<div class="hs"><b data-count="${n}">${n}</b><span>${esc(l)}</span></div>`).join(""); }

    // axan yazı
    const mq = $("#marquee");
    if (mq) {
      const words = ui("marquee");
      const one = (Array.isArray(words) ? words : []).map(w => `<span>${esc(w)}</span><i>✦</i>`).join("");
      mq.innerHTML = `<div class="mq-group">${one}</div><div class="mq-group">${one}</div>`;
    }

    // filtrlər
    const tabs = $("#filters");
    const counts = {
      all: GAMES.length,
      free: GAMES.filter(g => isFree(g) && !isSoon(g)).length,
      paid: GAMES.filter(g => !isFree(g) && !isSoon(g)).length,
      soon: GAMES.filter(isSoon).length
    };
    const defs = [["all", "all"], ["free", "free_games"], ["paid", "paid_games"], ["soon", "soon"]].filter(([k]) => k === "all" || counts[k] > 0);
    if (tabs) {
      tabs.innerHTML = defs.length > 2 ? defs.map(([k, label]) => `<button type="button" data-f="${k}" class="${k === filter ? "is-active" : ""}">${esc(ui(label))}<sup>${counts[k]}</sup></button>`).join("") : "";
      tabs.hidden = defs.length <= 2;
      tabs.onclick = e => { const b = e.target.closest("button[data-f]"); if (!b) return; filter = b.dataset.f; renderGrid(); };
    }
    renderGrid();

    // necə yükləmək
    const stepsEl = $("#steps");
    if (stepsEl) {
      const icons = [ICON.pick, ICON.zip, ICON.gamepad];
      stepsEl.innerHTML = (ui("steps") || []).map(([t, d], i) => `
        <div class="step rv" style="--d:${i * 110}ms">
          <div class="step-num">0${i + 1}</div>
          <div class="step-ico">${icons[i] || ""}</div>
          <h3>${esc(t)}</h3>
          <p>${esc(d)}</p>
        </div>`).join("");
    }
    const ss = $("#smartscreen");
    if (ss) ss.innerHTML = `${ICON.shield}<span>${esc(ui("smartscreen"))}</span>`;

    // studiya
    const about = $("#about-text");
    if (about) about.textContent = tr(SITE.about);
    const vals = $("#values");
    if (vals) {
      const icons = [ICON.story, ICON.heart, ICON.globe];
      vals.innerHTML = (ui("values") || []).map(([t, d], i) => `
        <div class="value rv" style="--d:${i * 100}ms"><div class="value-ico">${icons[i] || ""}</div><div><h3>${esc(t)}</h3><p>${esc(d)}</p></div></div>`).join("");
    }

    // suallar
    const faq = $("#faq-list");
    if (faq) {
      // satışda pullu oyun varsa, alış haqqında suallar da göstərilir
      const base = arr(ui("faq"));
      const items = GAMES.some(onSale) ? [...base.slice(0, 1), ...arr(ui("faq_paid")), ...base.slice(1)] : base;
      faq.innerHTML = items.map(([q, a], i) => `
        <details class="qa rv" style="--d:${i * 60}ms"${i === 0 ? " open" : ""}>
          <summary><span>${esc(q)}</span><i aria-hidden="true"></i></summary>
          <div class="qa-a"><p>${esc(a)}</p></div>
        </details>`).join("");
    }

    // əlaqə
    const contact = $("#contact-dyn");
    if (contact) {
      const socials = (SITE.socials || []).filter(s => s.url);
      contact.innerHTML = `
        ${SITE.email ? `<a class="contact-mail" href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>` : ""}
        <div class="contact-socials">${socials.map(s => `<a class="btn btn-ghost" href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a>`).join("")}</div>`;
      const sec = $("#contact");
      if (sec) sec.hidden = !SITE.email && !socials.length;
    }
    reveal();
  }

  function renderGrid() {
    const grid = $("#grid");
    if (!grid) return;
    $$("#filters button").forEach(b => b.classList.toggle("is-active", b.dataset.f === filter));
    const list = GAMES.filter(g => filter === "all" || (filter === "free" && isFree(g) && !isSoon(g)) || (filter === "paid" && !isFree(g) && !isSoon(g)) || (filter === "soon" && isSoon(g)));
    const spot = filter === "all" ? (list.find(g => g.featured) || null) : null;
    const rest = list.filter(g => g !== spot);
    grid.innerHTML = (spot ? cardHtml(spot, 0, true) : "") + rest.map((g, i) => cardHtml(g, i + 1, false)).join("") +
      (filter === "all" || filter === "soon" ? `
        <div class="card card-next rv" style="--d:${(rest.length + 1) * 70}ms">
          <div class="next-inner">
            <div class="next-icon"><i></i><i></i><i></i></div>
            <h3>${esc(ui("next_game"))}</h3>
            <p>${esc(ui("next_game_sub"))}</p>
          </div>
        </div>` : "");
    $$(".card[data-preview]", grid).forEach(cardFx);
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
    const shots = (m.screenshots || []).map(asset);
    const req = g.requirements || {};
    const reqKeys = ["os", "cpu", "ram", "gpu", "storage"];
    const steps = arr(onSale(g) ? ui("steps_paid") : ui("steps"));
    const others = GAMES.filter(x => x !== g);
    const info = [
      ["platform", platformIcons(g) + " " + esc((g.platforms || []).map(p => p[0].toUpperCase() + p.slice(1)).join(", ")), true],
      ["size", g.size], ["version", g.version], ["release", g.release], ["languages", g.languages], ["engine", g.engine]
    ].filter(r => r[1]);

    root.innerHTML = `
      <section class="g-hero">
        <div class="hero-bg">
          ${m.cover ? `<img src="${esc(asset(m.cover))}" alt="" class="hero-poster">` : ""}
          ${m.preview ? `<video class="hero-video" src="${esc(asset(m.preview))}" autoplay muted loop playsinline></video>` : ""}
        </div>
        <div class="hero-shade"></div>
        <div class="container g-hero-inner">
          <a class="back-link" href="index.html#games">${ICON.back}<span>${esc(ui("back"))}</span></a>
          <div class="g-title-row">
            ${m.logo ? `<img class="g-logo" src="${esc(asset(m.logo))}" alt="">` : ""}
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
          <p class="buy-note">${esc(buyNote(g))}</p>
          <dl class="info">${info.map(([k, v, raw]) => `<div><dt>${esc(ui(k))}</dt><dd>${raw ? v : esc(v)}</dd></div>`).join("")}</dl>
          ${steps.length ? `<div class="mini-steps"><h4>${esc(ui(onSale(g) ? "how_buy" : "install"))}</h4><ol>${steps.map(([t]) => `<li>${esc(t)}</li>`).join("")}</ol></div>` : ""}
          <button type="button" class="btn btn-link copy-link">${ICON.link}<span>${esc(ui("copy_link"))}</span></button>
        </aside>

        <div class="g-main">
          ${desc && desc.length ? `<section class="g-sec rv"><h2>${esc(ui("about_game"))}</h2>${(Array.isArray(desc) ? desc : [desc]).map(p => `<p>${esc(p)}</p>`).join("")}</section>` : ""}

          ${feats.length ? `<section class="g-sec rv"><h2>${esc(ui("features"))}</h2><ul class="feats">${feats.map(f => `<li>${esc(f)}</li>`).join("")}</ul></section>` : ""}

          ${(m.trailer || m.youtube || m.short) ? `
          <section class="g-sec rv"><h2>${esc(ui("videos"))}</h2>
            <div class="videos ${m.short ? "has-short" : ""}">
              ${m.youtube ? `<div class="vid vid-wide"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(m.youtube)}?rel=0" title="${esc(ui("trailer"))}" allow="encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>`
                : m.trailer ? `<figure class="vid vid-wide"><video src="${esc(asset(m.trailer))}" poster="${esc(asset(m.cover))}" controls preload="none" playsinline></video><figcaption>${esc(ui("trailer"))}</figcaption></figure>` : ""}
              ${m.short ? `<figure class="vid vid-tall"><video src="${esc(asset(m.short))}" controls preload="none" playsinline></video><figcaption>${esc(ui("short_video"))}</figcaption></figure>` : ""}
            </div>
          </section>` : ""}

          ${shots.length ? `<section class="g-sec rv"><h2>${esc(ui("screenshots"))}</h2>
            <div class="shots">${shots.map((s, i) => `<button type="button" class="shot" data-i="${i}"><img src="${esc(s)}" alt="${esc(tr(g.title))} — ${i + 1}" loading="lazy"></button>`).join("")}</div>
          </section>` : ""}

          ${(g.controls || []).length ? `<section class="g-sec rv"><h2>${esc(ui("controls"))}</h2>
            <div class="controls">${g.controls.map(([k, v]) => `<div class="ctl"><span class="keys">${tr(k).split(/\s+\/\s+|\s+/).filter(Boolean).map(x => `<kbd>${esc(x)}</kbd>`).join("")}</span><span>${esc(tr(v))}</span></div>`).join("")}</div>
          </section>` : ""}

          ${(req.min || req.rec) ? `<section class="g-sec rv"><h2>${esc(ui("requirements"))}</h2>
            <div class="reqs">${[["min", "minimum"], ["rec", "recommended"]].filter(([k]) => req[k]).map(([k, label]) => `
              <div class="req"><h3>${esc(ui(label))}</h3><dl>${reqKeys.filter(r => req[k][r]).map(r => `<div><dt>${esc(ui(r))}</dt><dd>${esc(req[k][r])}</dd></div>`).join("")}</dl></div>`).join("")}
            </div>
          </section>` : ""}

          ${(g.credits || []).length ? `<section class="g-sec rv"><details class="credits"><summary>${esc(ui("credits"))}</summary><ul>${g.credits.map(c => `<li>${esc(tr(c))}</li>`).join("")}</ul></details></section>` : ""}

          ${others.length ? `<section class="g-sec rv"><h2>${esc(ui("more_games"))}</h2><div class="grid grid-small">${others.map((x, i) => cardHtml(x, i, false)).join("")}</div></section>` : ""}
        </div>
      </div>`;

    $$(".card[data-preview]", root).forEach(cardFx);

    // linki kopyala
    const cl = $(".copy-link", root);
    if (cl) cl.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(location.href); } catch (e) { /* köhnə brauzer */ }
      const sp = $("span", cl); sp.textContent = ui("copied");
      setTimeout(() => { sp.textContent = ui("copy_link"); }, 1800);
    });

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

  /* ---------- axtarış sistemləri üçün: bu səhifənin digər dillərdəki ünvanları ---------- */
  function langLinks() {
    if (!/^http/.test(location.protocol)) return;
    const id = new URLSearchParams(location.search).get("id");
    const url = l => new URL((ROOT || "./") + (l === "en" ? "" : l + "/") + (page === "game" ? "game.html" + (id ? "?id=" + encodeURIComponent(id) : "") : ""), location.href).href;
    const add = (rel, href, hl) => {
      const k = document.createElement("link");
      k.rel = rel; k.href = href;
      if (hl) k.hreflang = hl;
      document.head.appendChild(k);
    };
    add("canonical", url(lang));
    LANGS.forEach(l => add("alternate", url(l), l));
    add("alternate", url("en"), "x-default");
  }

  /* ---------- işə salma ---------- */
  function render() {
    renderChrome();
    langLinks();
    if (page === "home") renderHome();
    if (page === "game") renderGame();
    loadCheckout();
  }

  render();
  setupNav();
  setupModals();
  if (page === "home") {
    nightSky();
    runIntro(() => { document.body.classList.add("is-ready"); countUp($("#hero-stats")); });
  } else document.body.classList.add("is-ready");
})();
