/* Big Al's Kitchen: the family recipe box. Built-in recipes live in recipes.js and reach everyone.
   Favorites, the pit log, edits, and recipes added on a phone stay on that phone (photos in IndexedDB).
   Big Al mode (a GitHub key saved on Big Al's phone only) publishes edits, new recipes, and photos
   straight to the site, so the whole family gets them the next time they open the app. */
(() => {
  const KEY = "bigals.v1";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const view = $("#view");

  /* ---------- state ---------- */
  const fresh = () => ({ fav: {}, logs: {}, mine: [], edits: {}, del: {}, mult: {}, timer: null, ts: 1, eat: "18:00", lbs: 14, pub: null, alias: {} });
  let S = fresh();
  try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(fresh(), JSON.parse(raw)); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast("Your phone is out of space for the app"); } };
  document.documentElement.style.setProperty("--ts", S.ts);
  // Big Al mode: the publishing key lives in its own slot so backups never carry it.
  const BOSS = "bigals.boss";
  const boss = () => { try { return JSON.parse(localStorage.getItem(BOSS) || "null"); } catch (e) { return null; } };

  /* ---------- photos (IndexedDB) ---------- */
  let dbp = null;
  const db = () => dbp || (dbp = new Promise((res, rej) => {
    const r = indexedDB.open("bigals-photos", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("p");
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const idb = (mode, fn) => db().then(d => new Promise((res, rej) => {
    const tx = d.transaction("p", mode), st = tx.objectStore("p"), q = fn(st);
    tx.oncomplete = () => res(q && q.result); tx.onerror = () => rej(tx.error);
  }));
  const putPhoto = (k, blob) => idb("readwrite", st => st.put(blob, k));
  const getPhoto = k => idb("readonly", st => st.get(k));
  const delPhoto = k => idb("readwrite", st => st.delete(k));
  const urlCache = {};
  async function photoURL(ref) {
    if (!ref) return null;
    if (S.alias[ref]) ref = S.alias[ref]; // just published: show the phone's copy until the site catches up
    if (!ref.startsWith("idb:")) return ref;
    if (urlCache[ref]) return urlCache[ref];
    try { const b = await getPhoto(ref.slice(4)); return b ? (urlCache[ref] = URL.createObjectURL(b)) : null; } catch (e) { return null; }
  }
  // Shrink camera photos so they fit comfortably on the phone.
  function shrink(file, max = 1400) {
    return new Promise((res, rej) => {
      const img = new Image(), u = URL.createObjectURL(file);
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u);
        c.toBlob(b => b ? res(b) : rej(), "image/jpeg", 0.82);
      };
      img.onerror = () => { URL.revokeObjectURL(u); rej(); };
      img.src = u;
    });
  }
  // Fill every <img data-ref> once its photo is ready.
  function hydrate(root = view) {
    $$("[data-ref]", root).forEach(async el => { const u = await photoURL(el.dataset.ref); if (u) el.src = u; });
  }

  /* ---------- recipes ---------- */
  const CATS = [
    { id: "smoker", name: "Smoker", lbl: "Off the smoker" },
    { id: "apps", name: "Appetizers", lbl: "Party starter" },
    { id: "sauces", name: "Sauces and salsa", lbl: "Sauce and salsa" },
    { id: "holiday", name: "Holiday", lbl: "Holiday table" },
    { id: "sides", name: "Sides", lbl: "On the side" },
    { id: "desserts", name: "Desserts", lbl: "Something sweet" },
    { id: "other", name: "Other", lbl: "From the kitchen" }
  ];
  const catOf = id => CATS.find(c => c.id === id) || CATS.find(c => c.id === "other");
  // Right after Big Al publishes, his phone uses what he sent until the site has the same version.
  if (S.pub && !(S.pub.updated > (window.RECIPES_UPDATED || ""))) {
    Object.values(S.alias).forEach(ref => ref.startsWith("idb:") && delPhoto(ref.slice(4)).catch(() => {}));
    S.pub = null; S.alias = {}; save();
  }
  const base = () => S.pub ? S.pub.list : window.RECIPES;
  const all = () => [...base().filter(r => !S.del[r.id]).map(r => S.edits[r.id] ? Object.assign({}, r, S.edits[r.id], { edited: true }) : r), ...S.mine.map(r => Object.assign({ mine: true }, r))];
  const byId = id => all().find(r => r.id === id);
  const isBuiltIn = id => base().some(r => r.id === id);
  const pending = () => Object.keys(S.edits).length + S.mine.length + Object.keys(S.del).length;

  /* ---------- little drawings ---------- */
  const ICON = {
    flame: '<svg viewBox="0 0 24 24"><path d="M12 2c-1.3 2.6-4.5 5-4.5 9a4.5 4.5 0 0 0 9 0c0-1.6-.7-2.7-1.4-3.4 0 1.5-.7 2.4-1.6 2.6.6-2.6.2-5.6-1.5-8.2z"/></svg>',
    drop: '<svg viewBox="0 0 24 24"><path d="M12 2s-6 7.2-6 12a6 6 0 0 0 12 0c0-4.8-6-12-6-12z"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 16.9 5.9 20.4l1.5-6.8L2.2 9l6.9-.7z"/></svg>',
    leaf: '<svg viewBox="0 0 24 24"><path d="M5 19C5 9 11 4 21 3c-1 10-6 16-16 16zm0 0l8-8"/></svg>',
    pepper: '<svg viewBox="0 0 24 24"><path d="M15 3c-1 0-1.5 1-1.5 2-3 0-5 2-6 5-1.3 4-3.4 7-5.5 9 5 1 11-1 13.5-6 1.4-2.8 1-5.6-.5-7 0-1 .5-1.5 1.5-2z"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    therm: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0z"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
    chev: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    share: '<svg viewBox="0 0 24 24"><path d="M12 3v12M7 8l5-5 5 5M5 13v6h14v-6"/></svg>',
    edit: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4"/></svg>',
    book: '<svg viewBox="0 0 24 24"><path d="M6 3h11v18H6zM10 8h5M10 12h5"/></svg>',
    print: '<svg viewBox="0 0 24 24"><path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>'
  };
  const artFor = c => ({ smoker: ICON.flame, apps: ICON.pepper, sauces: ICON.drop, holiday: ICON.star, sides: ICON.leaf, desserts: ICON.heart }[c] || ICON.flame);
  const heatMeter = n => n ? `<span class="heat" aria-label="Heat ${n} of 3">${[1, 2, 3].map(i => ICON.pepper.replace("<svg", `<svg class="${i <= n ? "on" : ""}"`)).join("")}</span>` : "";
  const flames = n => `<span class="flames" aria-label="${n} of 5">${[1, 2, 3, 4, 5].map(i => ICON.flame.replace("<svg", `<svg class="${i <= n ? "on" : ""}"`)).join("")}</span>`;

  function hero(r, big) {
    const c = catOf(r.cat), ph = r.photo || (r.photos || [])[0];
    if (ph) return `<div class="hero photo ${big ? "lg" : ""} c-${c.id}"><img class="ph" alt="${esc(r.title)}" data-ref="${esc(ph)}"><span class="lbl">${esc(c.lbl)}</span></div>`;
    return `<div class="hero ${big ? "lg" : ""} c-${c.id}"><div class="art" aria-hidden="true">${artFor(c.id)}</div><span class="lbl">${esc(c.lbl)}</span></div>`;
  }
  function pills(r) {
    const out = [];
    if (r.target) out.push(`<span class="pill goal">${ICON.therm}Pull at ${r.target}°</span>`);
    if (r.smoker) out.push(`<span class="pill red">${r.smoker}° ${esc((r.tempLabel || "smoker").toLowerCase())}</span>`);
    if (r.badge && !r.secret) out.push(`<span class="pill mus">${esc(r.badge)}</span>`);
    if (r.heat) out.push(`<span class="pill">${heatMeter(r.heat)}</span>`);
    return `<div class="pills">${out.join("")}</div>`;
  }

  /* ---------- quantities ---------- */
  const FR = [[0, ""], [1 / 4, "¼"], [1 / 3, "⅓"], [1 / 2, "½"], [2 / 3, "⅔"], [3 / 4, "¾"], [1, ""]];
  function qty(n) {
    const w = Math.floor(n), f = n - w;
    let best = FR[0];
    FR.forEach(p => { if (Math.abs(p[0] - f) < Math.abs(best[0] - f)) best = p; });
    if (Math.abs(best[0] - f) > 0.07) return String(Math.round(n * 10) / 10);
    const whole = best[0] === 1 ? w + 1 : w;
    return (whole ? String(whole) : "") + best[1] || "0";
  }
  function parseQty(s) {
    s = s.trim().replace(/½/g, " 1/2").replace(/¼/g, " 1/4").replace(/¾/g, " 3/4").replace(/⅓/g, " 1/3").trim();
    let m = s.match(/^(\d+)\s+(\d+)\/(\d+)/); if (m) return [+m[1] + m[2] / m[3], s.slice(m[0].length)];
    m = s.match(/^(\d+)\/(\d+)/); if (m) return [m[1] / m[2], s.slice(m[0].length)];
    m = s.match(/^(\d+(?:\.\d+)?)/); if (m) return [+m[1], s.slice(m[0].length)];
    return [null, s];
  }
  const UNITS = /^(cups?|c\.|tbsps?|tablespoons?|tsps?|teaspoons?|lbs?|pounds?|oz|ounces?|cloves?|cans?|sticks?|pinch(?:es)?|dash(?:es)?|quarts?|qts?|pints?|gallons?|g|kg|ml|l)\b\.?/i;
  function parseIngredient(line) {
    const [q, rest] = parseQty(line);
    if (q == null) return { item: line.trim() };
    const r = rest.trim(), m = r.match(UNITS);
    return m ? { qty: q, unit: m[0].replace(/\.$/, ""), item: r.slice(m[0].length).trim() } : { qty: q, item: r };
  }
  const ingText = (i, k = 1) => i.qty != null ? `${qty(i.qty * k)}${i.unit ? " " + i.unit : ""} ${i.item}` : i.item;
  // Read timers and temperatures out of a plain-English step.
  function parseStep(text) {
    const s = { text: text.trim() };
    const h = text.match(/(\d+(?:\.\d+)?)\s*(?:-|–|to)?\s*(?:\d+(?:\.\d+)?)?\s*(?:hours?|hrs?)\b/i);
    const m = text.match(/(\d+)\s*(?:-|–|to)?\s*(?:\d+)?\s*(?:minutes?|mins?)\b/i);
    if (h) s.timer = Math.round(parseFloat(h[1]) * 60); else if (m) s.timer = parseInt(m[1], 10);
    const t = text.match(/\bat\s*\*?(\d{3})\b/i); if (t && +t[1] >= 150 && +t[1] <= 550) s.temp = +t[1];
    const g = text.match(/\b(?:until|to|reads|hits|reaches|internal)\b[^.\d]{0,28}?(\d{3})\b/i);
    if (g && +g[1] >= 120 && +g[1] <= 215 && +g[1] !== s.temp) s.target = +g[1];
    return s;
  }
  const dur = min => min >= 60 ? `${Math.floor(min / 60)} hr${min >= 120 ? "s" : ""}${min % 60 ? " " + (min % 60) + " min" : ""}` : `${min} min`;

  /* ---------- helpers ---------- */
  let tt;
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 2600); }
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const niceDate = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", year: "numeric" }); };
  const setTab = t => $$("#tabs a").forEach(a => a.classList.toggle("on", a.dataset.tab === t));
  function toggleFav(id, btn) {
    S.fav[id] = !S.fav[id]; if (!S.fav[id]) delete S.fav[id]; save();
    btn.classList.toggle("on", !!S.fav[id]);
    btn.setAttribute("aria-pressed", !!S.fav[id]);
    toast(S.fav[id] ? "Added to favorites" : "Removed from favorites");
  }
  const favBtn = id => `<button class="fav ${S.fav[id] ? "on" : ""}" data-fav="${esc(id)}" aria-label="Favorite" aria-pressed="${!!S.fav[id]}">${ICON.heart}</button>`;
  view.addEventListener("click", e => {
    const f = e.target.closest("[data-fav]");
    if (f) { e.preventDefault(); e.stopPropagation(); toggleFav(f.dataset.fav, f); }
  });

  /* ---------- home ---------- */
  let filter = "all", query = "";
  function home() {
    setTab("home");
    const greet = (() => { const h = new Date().getHours(); return h < 11 ? "Morning, pitmaster." : h < 16 ? "What's on the smoker?" : "What's for supper?"; })();
    const usedCats = CATS.filter(c => all().some(r => r.cat === c.id));
    view.innerHTML = `
      <header class="mast"><img src="icons/icon-180.png" alt=""><div><h1>Big Al's<br>Kitchen</h1><p>${greet}</p></div></header>
      ${boss() && pending() ? `<button class="pubbar" id="pubBar">${ICON.share}<span><b>${pending()} change${pending() > 1 ? "s" : ""} waiting</b>Tap to publish to the family</span></button>` : ""}
      <label class="search">${ICON.search}<span class="sr">Search recipes</span><input id="q" type="search" placeholder="Brisket, salsa, wings…" value="${esc(query)}" autocomplete="off"></label>
      <div class="chips" role="group" aria-label="Filter">
        <button class="chip ${filter === "all" ? "on" : ""}" data-f="all">All</button>
        <button class="chip ${filter === "fav" ? "on" : ""}" data-f="fav">Favorites</button>
        ${usedCats.map(c => `<button class="chip ${filter === c.id ? "on" : ""}" data-f="${c.id}">${esc(c.name)}</button>`).join("")}
        ${S.mine.length && !boss() ? `<button class="chip ${filter === "mine" ? "on" : ""}" data-f="mine">Added on this phone</button>` : ""}
      </div>
      <div id="list"></div>`;
    const draw = () => {
      const q = query.toLowerCase();
      let rs = all().filter(r => !q || [r.title, r.tagline, ...(r.ingredients || []).map(i => i.item)].join(" ").toLowerCase().includes(q));
      if (filter === "fav") rs = rs.filter(r => S.fav[r.id]);
      else if (filter === "mine") rs = rs.filter(r => r.mine);
      else if (filter !== "all") rs = rs.filter(r => r.cat === filter);
      const groups = filter === "all" && !q ? CATS.map(c => [c.name, rs.filter(r => r.cat === c.id)]).filter(g => g[1].length) : [[null, rs]];
      $("#list").innerHTML = rs.length ? groups.map(([name, list]) => `${name ? `<h2 class="sec">${esc(name)}</h2>` : `<div style="height:14px"></div>`}<div class="grid">${list.map(card).join("")}</div>`).join("")
        : filter === "fav" ? `<div class="empty"><span class="rye">No favorites yet</span>Tap the heart on any recipe to keep it here.</div>`
        : `<div class="empty"><span class="rye">Nothing on the grill</span>No recipes match "${esc(query)}".</div>`;
      hydrate();
    };
    $$(".chip", view).forEach(b => b.onclick = () => { filter = b.dataset.f; $$(".chip", view).forEach(x => x.classList.toggle("on", x === b)); draw(); });
    $("#q").oninput = e => { query = e.target.value; draw(); };
    if ($("#pubBar")) $("#pubBar").onclick = e => publish(e.currentTarget);
    draw();
  }
  function card(r) {
    const cooks = (S.logs[r.id] || []).length;
    return `<a class="card" href="#/r/${esc(r.id)}">
      ${r.secret ? `<span class="stamp">Top secret</span>` : ""}
      ${favBtn(r.id)}
      ${hero(r)}
      <div class="bd"><h3>${esc(r.title)}</h3><p>${esc(r.tagline || "")}</p>${pills(r)}
      ${cooks ? `<p class="small" style="margin:8px 0 0">Cooked ${cooks} time${cooks > 1 ? "s" : ""}</p>` : ""}</div></a>`;
  }

  /* ---------- recipe page ---------- */
  function recipe(id) {
    const r = byId(id); if (!r) return notFound();
    setTab("home");
    const k = S.mult[id] || 1, scalable = (r.ingredients || []).some(i => i.qty != null);
    const logs = (S.logs[id] || []).slice().sort((a, b) => b.date.localeCompare(a.date));
    const pair = r.pairs && byId(r.pairs);
    const timed = r.steps.filter(s => s.timer).reduce((n, s) => n + s.timer, 0);
    view.innerHTML = `
      <div class="rtop">
        <a class="back" href="#/">${ICON.back}Recipes</a>
        ${hero(r, true)}
        ${favBtn(r.id)}
        ${r.secret ? `<span class="stamp">Top secret</span>` : ""}
      </div>
      <div class="rhead"><h1>${esc(r.title)}</h1><p class="tag">${esc(r.tagline || "")}</p>${pills(r)}</div>
      ${(r.photos || []).length > 1 ? `<div class="gallery">${r.photos.slice(1).map(p => `<img alt="${esc(r.title)}" data-ref="${esc(p)}" loading="lazy">`).join("")}</div>` : ""}
      <div class="temps">
        ${r.target ? `<div class="temp goal"><span>Pull at (inside)</span><b>${r.target}°</b></div>` : ""}
        ${r.smoker ? `<div class="temp"><span>${esc(r.tempLabel || "Smoker")}</span><b>${r.smoker}°</b></div>` : ""}
        <div class="temp"><span>Time${r.target ? " (a guide)" : ""}</span><b style="font-size:16px;font-family:Inter,sans-serif;font-weight:600;color:var(--ink)">${esc(r.time || (timed ? "About " + dur(timed) : "—"))}</b></div>
      </div>
      ${r.target ? `<div class="rule">${ICON.therm}<p><b>Cook to temperature, not time.</b> Every cook is different. The times are just a guide. Trust the thermometer.</p></div>` : ""}
      ${planBox(r)}
      <a class="go" href="#/cook/${esc(id)}">${ICON.flame}Fire it up</a>
      <p class="muted small" style="text-align:center;margin:4px 0 0">Step by step with target temps and timers. Your screen stays on.</p>
      ${pair ? `<a class="pairs" href="#/r/${esc(pair.id)}">Goes great with ${esc(pair.title)}${ICON.chev}</a>` : ""}
      ${(r.ingredients || []).length ? `<section class="box"><h2>What you need
        ${scalable ? `<span class="scale" role="group" aria-label="Batch size">${[0.5, 1, 2, 3].map(m => `<button data-m="${m}" class="${m === k ? "on" : ""}">${m === 0.5 ? "½" : m}×</button>`).join("")}</span>` : ""}</h2>
        <ul class="ing">${r.ingredients.map((i, n) => `<li><label><input type="checkbox" data-i="${n}"><span>${i.qty != null ? `<span class="q">${esc(qty(i.qty * k))}${i.unit ? " " + esc(i.unit) : ""}</span> ${esc(i.item)}` : esc(i.item)}</span></label></li>`).join("")}</ul>
      </section>` : ""}
      <section class="box"><h2>How to do it</h2>
        <ol class="steps">${r.steps.map(s => `<li><div>${esc(s.text)}${(s.timer || s.temp || s.target || s.alert) ? `<div class="meta">
          ${s.target ? `<span class="pill goal">${ICON.therm}Pull at ${s.target}° inside</span>` : ""}
          ${s.alert ? `<span class="pill mus">${esc(s.alert)}</span>` : ""}
          ${s.temp ? `<span class="pill red">${esc(r.tempLabel || "Smoker")} ${s.temp}°</span>` : ""}
          ${s.timer ? `<span class="pill">${ICON.clock}${s.target ? "≈ " : ""}${dur(s.timer)}</span>` : ""}</div>` : ""}</div></li>`).join("")}</ol>
      </section>
      ${(r.says || []).length ? `<section class="says"><h2>Big Al says</h2>${r.says.map(t => `<p>“${esc(t)}”</p>`).join("")}</section>` : ""}
      <h2 class="sec">Pit log</h2>
      ${logs.length ? `<div class="logs">${logs.map(logCard).join("")}</div>` : `<div class="empty"><span class="rye">No cooks logged yet</span>After you make it, jot down the wood, the weather, and how it turned out.</div>`}
      <div class="row" style="margin-top:12px"><a class="btn dark" href="#/log/${esc(id)}">${ICON.book}Log a cook</a></div>
      <h2 class="sec">Share and tweak</h2>
      <div class="row">
        <button class="btn red" id="share">${ICON.share}Share to family</button>
        <a class="btn" href="#/edit/${esc(id)}">${ICON.edit}${boss() || r.mine ? "Edit" : "Tweak recipe"}</a>
        <a class="btn" href="#/print/${esc(id)}">${ICON.print}Print card</a>
      </div>
      ${boss() && (r.mine || r.edited) ? `<button class="go" id="pubHere" style="margin-top:12px">${ICON.share}Publish to the family</button>` : ""}
      <p class="muted small">${boss() ? (r.mine || r.edited ? "Saved on your phone. Publish sends it, with any new photos, to everyone." : "Edit it here, then publish. Share sends the recipe as a text message.") : r.mine ? "Added on this phone. Share it to the family so Big Al can add it for everyone." : r.edited ? "You've tweaked this recipe on this phone. Share it to send Big Al your version." : "Sends the recipe through your share sheet: Messages, Notes, or email."}</p>`;
    $$(".scale button", view).forEach(b => b.onclick = () => { S.mult[id] = +b.dataset.m; if (S.mult[id] === 1) delete S.mult[id]; save(); const y = scrollY; recipe(id); scrollTo(0, y); });
    $("#share").onclick = () => shareRecipe(r);
    if ($("#pubHere")) $("#pubHere").onclick = e => publish(e.currentTarget);
    bindPlan(r);
    bindLogDeletes(id);
    hydrate();
  }

  async function shareRecipe(r) {
    const k = S.mult[r.id] || 1;
    const lines = [`BIG AL'S KITCHEN: ${r.title.toUpperCase()}`, r.tagline || "", "",
      `Category: ${catOf(r.cat).name}`];
    if (r.smoker) lines.push(`${r.tempLabel || "Smoker"}: ${r.smoker}°`);
    if (r.target) lines.push(`Pull at: ${r.target}°`);
    if (r.time) lines.push(`Time: ${r.time}`);
    if ((r.ingredients || []).length) lines.push("", "WHAT YOU NEED", ...r.ingredients.map(i => "- " + ingText(i, k)));
    lines.push("", "HOW TO DO IT", ...r.steps.map((s, n) => `${n + 1}. ${s.text}`));
    if ((r.says || []).length) lines.push("", "BIG AL SAYS", ...r.says.map(t => "- " + t));
    const text = lines.join("\n");
    const data = { title: `Big Al's Kitchen: ${r.title}`, text };
    try {
      if (r.photo && r.photo.startsWith("idb:")) {
        const b = await getPhoto(r.photo.slice(4));
        if (b) { const f = new File([b], r.id + ".jpg", { type: "image/jpeg" }); if (navigator.canShare && navigator.canShare({ files: [f] })) data.files = [f]; }
      }
      if (navigator.share) { await navigator.share(data); return; }
    } catch (e) { if (e && e.name === "AbortError") return; }
    try { await navigator.clipboard.writeText(text); toast("Recipe copied. Paste it into a message."); }
    catch (e) { toast("Sharing isn't available here"); }
  }

  /* ---------- pit log ---------- */
  const GOOD = ["Best one yet", "Family fave", "Solid"];
  function logCard(l) {
    const stamp = l.stamp ? `<span class="lstamp ${GOOD.includes(l.stamp) ? "" : "bad"}">${esc(l.stamp)}</span>` : "";
    const bits = [l.pulled && `Pulled at ${esc(l.pulled)}°`, l.wood && `Wood: ${esc(l.wood)}`, l.weather && `Weather: ${esc(l.weather)}`, l.hours && `Took ${esc(l.hours)} hrs`].filter(Boolean);
    return `<article class="log">${stamp}
      <div class="d">${esc(niceDate(l.date))}${l.who ? " · " + esc(l.who) : ""}</div>
      ${l.rtitle ? `<div class="t">${esc(l.rtitle)}</div>` : ""}
      ${l.rating ? flames(l.rating) : ""}
      ${bits.length ? `<p>${bits.join(" · ")}</p>` : ""}
      ${l.notes ? `<p>${esc(l.notes)}</p>` : ""}
      ${l.photo ? `<img alt="" data-ref="${esc(l.photo)}">` : ""}
      <button class="del" data-del="${esc(l.id)}" data-rid="${esc(l.rid || "")}">Delete entry</button></article>`;
  }
  function bindLogDeletes(rid) {
    $$("[data-del]", view).forEach(b => b.onclick = async () => {
      if (!confirm("Delete this pit log entry? This can't be undone.")) return;
      const id = rid || b.dataset.rid, list = S.logs[id] || [], l = list.find(x => x.id === b.dataset.del);
      if (l && l.photo) delPhoto(l.photo.slice(4)).catch(() => {});
      S.logs[id] = list.filter(x => x.id !== b.dataset.del); if (!S.logs[id].length) delete S.logs[id];
      save(); route();
    });
  }
  function notebook() {
    setTab("notebook");
    const entries = [];
    Object.entries(S.logs).forEach(([rid, list]) => { const r = byId(rid); list.forEach(l => entries.push(Object.assign({}, l, { rid, rtitle: r ? r.title : "Old recipe" }))); });
    entries.sort((a, b) => b.date.localeCompare(a.date));
    const counts = {}; entries.forEach(e => counts[e.rtitle] = (counts[e.rtitle] || 0) + 1);
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 3);
    const best = entries.filter(e => e.rating === 5).length;
    view.innerHTML = `
      <header class="mast"><img src="icons/icon-180.png" alt=""><div><h1>Pit log</h1><p>Every cook, written down.</p></div></header>
      ${entries.length ? `<div class="tally"><div><b>${entries.length}</b><span>cooks logged</span></div><div><b>${best}</b><span>five-flame cooks</span></div>${top.map(([t, n]) => `<div><b>${n}×</b><span>${esc(t)}</span></div>`).join("")}</div>
        <h2 class="sec">Latest cooks</h2><div class="logs">${entries.map(logCard).join("")}</div>`
      : `<div class="empty" style="margin-top:20px"><span class="rye">The notebook's empty</span>Open a recipe and tap Log a cook after you make it. Over time this tells you what wood, temperature, and timing worked best.</div><a class="btn dark" href="#/">Pick a recipe</a>`}`;
    bindLogDeletes(null);
    hydrate();
  }
  function logForm(rid) {
    const r = byId(rid); if (!r) return notFound();
    setTab("notebook");
    const WOODS = ["Hickory", "Oak", "Cherry", "Apple", "Mesquite", "Pecan", "Maple", "Competition blend"];
    const STAMPS = ["Best one yet", "Family fave", "Solid", "Needs work", "Too much bark", "Dried out"];
    const f = { date: today(), wood: "", weather: "", hours: "", stamp: "", rating: 0, notes: "", who: S.who || "" };
    let photo = null;
    view.innerHTML = `<div class="form">
      <a class="btn ghost" href="#/r/${esc(rid)}" style="flex:none;display:inline-flex">${ICON.back.replace("<svg", '<svg style="stroke-width:2.4"')}${esc(r.title)}</a>
      <h1>Log a cook</h1><p class="muted">${esc(r.title)}. Saved on this phone.</p>
      ${r.target ? `<label class="field"><span>Pulled at (inside temp)</span><input type="number" id="fPulled" inputmode="numeric" placeholder="${r.target}"><small>The number that matters most. Big Al's target is ${r.target}°.</small></label>` : ""}
      <div class="two"><label class="field"><span>Date</span><input type="date" id="fDate" value="${f.date}"></label>
      <label class="field"><span>Hours it took</span><input type="number" id="fHours" inputmode="decimal" step="0.5" min="0" placeholder="12"></label></div>
      <div class="field"><span>How'd it turn out?</span><div class="rate" id="fRate">${[1, 2, 3, 4, 5].map(i => `<button type="button" data-r="${i}" aria-label="${i} flame${i > 1 ? "s" : ""}">${ICON.flame}</button>`).join("")}</div></div>
      <div class="field"><span>Stamp it</span><div class="pick" id="fStamp">${STAMPS.map(s => `<button type="button">${esc(s)}</button>`).join("")}</div></div>
      ${r.cat === "smoker" ? `<div class="field"><span>Wood</span><div class="pick" id="fWood">${WOODS.map(s => `<button type="button">${esc(s)}</button>`).join("")}</div></div>` : ""}
      <label class="field"><span>Weather</span><input type="text" id="fWeather" placeholder="45° and windy"></label>
      <label class="field"><span>Notes for next time</span><textarea id="fNotes" placeholder="Wrapped at 168°. Bark was perfect. Pull an hour earlier next time."></textarea></label>
      <label class="field"><span>Cooked by</span><input type="text" id="fWho" value="${esc(f.who)}" placeholder="Big Al"></label>
      <div class="field"><span>Photo</span><div class="photo"><img class="pv" id="fPv" alt="" hidden>
        <span class="btn filebtn" style="flex:none">Add photo<input type="file" accept="image/*" id="fPhoto"></span></div></div>
      <p class="err" id="fErr" role="alert"></p>
      <button class="go" id="fSave">Save to pit log</button></div>`;
    const single = (wrap, key) => wrap && $$("button", wrap).forEach(b => b.onclick = () => { const on = !b.classList.contains("on"); $$("button", wrap).forEach(x => x.classList.remove("on")); b.classList.toggle("on", on); f[key] = on ? b.textContent : ""; });
    single($("#fStamp"), "stamp"); single($("#fWood"), "wood");
    $$("#fRate button").forEach(b => b.onclick = () => { f.rating = +b.dataset.r; $$("#fRate button").forEach(x => x.classList.toggle("on", +x.dataset.r <= f.rating)); $("#fErr").textContent = ""; });
    $("#fPhoto").onchange = async e => { const file = e.target.files[0]; if (!file) return; try { photo = await shrink(file); const pv = $("#fPv"); pv.src = URL.createObjectURL(photo); pv.hidden = false; } catch (err) { toast("Couldn't read that photo"); } };
    $("#fSave").onclick = async () => {
      const notes = $("#fNotes").value.trim();
      if (!f.rating && !f.stamp && !notes && !photo) { $("#fErr").textContent = "Add a rating, a stamp, a note, or a photo first."; return; }
      const id = "l" + Date.now().toString(36);
      const entry = { id, date: $("#fDate").value || today(), pulled: $("#fPulled") ? $("#fPulled").value : "", hours: $("#fHours").value, rating: f.rating, stamp: f.stamp, wood: f.wood, weather: $("#fWeather").value.trim(), notes, who: $("#fWho").value.trim() };
      if (photo) { try { await putPhoto(id, photo); entry.photo = "idb:" + id; } catch (e) { toast("The photo couldn't be saved"); } }
      if (entry.who) S.who = entry.who;
      (S.logs[rid] = S.logs[rid] || []).push(entry); save();
      toast("Logged. Nice cook!"); location.hash = "#/r/" + rid;
    };
    const err = $("#fErr"); $$("textarea,input", view).forEach(el => el.addEventListener("input", () => err.textContent = ""));
  }

  /* ---------- add / tweak a recipe ---------- */
  function editForm(id) {
    const isNew = id === "new", base = isNew ? null : byId(id);
    if (!isNew && !base) return notFound();
    setTab(isNew ? "add" : "home");
    const r = base || { title: "", cat: "smoker", tagline: "", ingredients: [], steps: [], says: [] };
    const B = boss();
    let pics = (r.photos || []).slice(); if (r.photo && !pics.includes(r.photo)) pics.unshift(r.photo);
    const added = [];
    view.innerHTML = `<div class="form">
      ${isNew ? "" : `<a class="btn ghost" href="#/r/${esc(id)}" style="flex:none;display:inline-flex">${ICON.back.replace("<svg", '<svg style="stroke-width:2.4"')}${esc(r.title)}</a>`}
      <h1>${isNew ? "Add a recipe" : r.mine ? "Edit recipe" : "Tweak recipe"}</h1>
      <p class="muted">${B ? (isNew ? "Type it like you'd write it in Notes. It goes to the whole family when you tap Publish." : "Big Al mode: save here, then tap Publish to send it to the whole family.") : isNew ? "Type it like you'd write it in Notes. One ingredient per line, one step per line." : r.mine ? "Changes stay on this phone until you share them." : "Your changes stay on this phone. You can always go back to Big Al's original."}</p>
      <label class="field"><span>Name</span><input type="text" id="eTitle" value="${esc(r.title)}" placeholder="Smoked mac and cheese"></label>
      <label class="field"><span>One-line description</span><input type="text" id="eTag" value="${esc(r.tagline || "")}" placeholder="Creamy, smoky, gone in ten minutes"></label>
      <label class="field"><span>Category</span><select id="eCat">${CATS.map(c => `<option value="${c.id}" ${c.id === r.cat ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></label>
      <div class="two">
        <label class="field"><span>Smoker or oven °</span><input type="number" id="eTemp" inputmode="numeric" value="${r.smoker || ""}" placeholder="225"></label>
        <label class="field"><span>Pull at (inside) °</span><input type="number" id="eTarget" inputmode="numeric" value="${r.target || ""}" placeholder="203"></label>
      </div>
      <label class="field"><span>Total time</span><input type="text" id="eTime" value="${esc(r.time || "")}" placeholder="About 4 hrs"></label>
      <label class="field"><span>What you need</span><textarea id="eIng" placeholder="2 lb elbow macaroni&#10;1 stick butter&#10;4 cups shredded cheddar">${esc((r.ingredients || []).map(i => ingText(i)).join("\n"))}</textarea><small>Start a line with an amount (2 lb, 1/2 cup) and the batch buttons will scale it.</small></label>
      <label class="field"><span>How to do it</span><textarea id="eSteps" style="min-height:180px" placeholder="Smoke at 225 for 1 hour&#10;Stir and add more cheese&#10;Rest 10 minutes">${esc(r.steps.map(s => s.text).join("\n"))}</textarea><small>Write times and temps like "for 2 hours" or "at 250" and cook mode will set timers for you.</small></label>
      <label class="field"><span>Big Al says (tips)</span><textarea id="eSays" style="min-height:80px" placeholder="Don't open the lid!">${esc((r.says || []).join("\n"))}</textarea></label>
      <label class="check"><input type="checkbox" id="eSecret" ${r.secret ? "checked" : ""}>Top secret family recipe</label>
      <div class="field"><span>Photos</span><div class="pics" id="ePics"></div>
        <span class="btn filebtn" style="width:100%">＋ Add photos<input type="file" accept="image/*" multiple id="ePhoto"></span>
        <small>The first photo is the main one. Tap Make main to move a photo to the front.</small></div>
      <p class="err" id="eErr" role="alert"></p>
      <button class="go" id="eSave">${isNew ? "Add to the recipe box" : "Save changes"}</button>
      ${!isNew && r.mine ? `<button class="btn danger" id="eDel" style="width:100%;margin-top:10px">Delete this recipe</button>` : ""}
      ${!isNew && !r.mine && B ? `<button class="btn danger" id="eKill" style="width:100%;margin-top:10px">Remove from everyone's recipe box</button>` : ""}
      ${!isNew && r.edited ? `<button class="btn ghost" id="eReset" style="width:100%;margin-top:10px">Go back to Big Al's original</button>` : ""}
    </div>`;
    const drawPics = () => {
      const box = $("#ePics");
      box.innerHTML = pics.map((p, n) => `<figure><img alt="" data-ref="${esc(p)}">${n === 0 ? `<span class="main">Main</span>` : ""}
        <div>${n ? `<button type="button" data-main="${n}">Make main</button>` : ""}<button type="button" data-rm="${n}">Remove</button></div></figure>`).join("") || `<p class="muted small" style="margin:0">No photos yet.</p>`;
      $$("[data-main]", box).forEach(b => b.onclick = () => { const [x] = pics.splice(+b.dataset.main, 1); pics.unshift(x); drawPics(); });
      $$("[data-rm]", box).forEach(b => b.onclick = () => { pics.splice(+b.dataset.rm, 1); drawPics(); });
      hydrate(box);
    };
    drawPics();
    $("#ePhoto").onchange = async e => {
      for (const file of [...e.target.files]) {
        try { const blob = await shrink(file), k = "r-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); await putPhoto(k, blob); added.push("idb:" + k); pics.push("idb:" + k); }
        catch (err) { toast("Couldn't read one of those photos"); }
      }
      e.target.value = ""; drawPics();
    };
    const err = $("#eErr"); $$("textarea,input", view).forEach(el => el.addEventListener("input", () => err.textContent = ""));
    $("#eSave").onclick = async () => {
      const title = $("#eTitle").value.trim(), stepLines = $("#eSteps").value.split("\n").map(s => s.trim()).filter(Boolean);
      if (!title) { err.textContent = "Give the recipe a name."; $("#eTitle").focus(); return; }
      if (!stepLines.length) { err.textContent = "Add at least one step."; $("#eSteps").focus(); return; }
      const oldSteps = new Map((r.steps || []).map(s => [s.text, s]));
      const rec = {
        title, tagline: $("#eTag").value.trim(), cat: $("#eCat").value,
        smoker: +$("#eTemp").value || null, target: +$("#eTarget").value || null, time: $("#eTime").value.trim(),
        ingredients: $("#eIng").value.split("\n").map(s => s.trim()).filter(Boolean).map(parseIngredient),
        steps: stepLines.map(t => Object.assign(parseStep(t), oldSteps.get(t) || {})),
        says: $("#eSays").value.split("\n").map(s => s.trim()).filter(Boolean),
        secret: $("#eSecret").checked
      };
      if (rec.secret) rec.badge = "Top secret"; else if (r.badge && r.badge !== "Top secret") rec.badge = r.badge;
      if (r.tempLabel) rec.tempLabel = r.tempLabel;
      if (r.heat) rec.heat = r.heat;
      if (r.pairs) rec.pairs = r.pairs;
      rec.photos = pics.slice(); rec.photo = null;
      const before = new Set([...(r.photos || []), r.photo].filter(Boolean));
      before.forEach(p => { if (p.startsWith("idb:") && !pics.includes(p)) delPhoto(p.slice(4)).catch(() => {}); });
      const rid = isNew ? "my-" + Date.now().toString(36) : id;
      if (isNew) S.mine.push(Object.assign({ id: rid, added: today() }, rec));
      else if (r.mine) S.mine = S.mine.map(m => m.id === id ? Object.assign({}, m, rec) : m);
      else S.edits[id] = rec;
      saved = true;
      save(); toast(B ? "Saved. Tap Publish when you're ready." : isNew ? "Added to the recipe box" : "Saved"); location.hash = "#/r/" + rid;
    };
    // Photos picked but never saved shouldn't sit on the phone forever.
    let saved = false;
    addEventListener("hashchange", () => { if (!saved) added.forEach(p => delPhoto(p.slice(4)).catch(() => {})); }, { once: true });
    if ($("#eKill")) $("#eKill").onclick = () => {
      if (!confirm(`Remove "${r.title}" from everyone's recipe box? It disappears for the family when you publish.`)) return;
      delete S.edits[id]; S.del[id] = true; save(); toast("Removed. Tap Publish to send it out."); location.hash = "#/";
    };
    if ($("#eDel")) $("#eDel").onclick = () => {
      if (!confirm(`Delete "${r.title}" from this phone? This can't be undone.`)) return;
      [...(r.photos || []), r.photo].forEach(p => p && p.startsWith("idb:") && delPhoto(p.slice(4)).catch(() => {}));
      S.mine = S.mine.filter(m => m.id !== id); delete S.fav[id]; save(); toast("Recipe deleted"); location.hash = "#/";
    };
    if ($("#eReset")) $("#eReset").onclick = () => {
      if (!confirm("Throw away your tweaks and go back to Big Al's original?")) return;
      const e = S.edits[id], orig = (base().find(x => x.id === id) || {}).photos || [];
      if (e) [...(e.photos || []), e.photo].forEach(p => p && p.startsWith("idb:") && !orig.includes(p) && delPhoto(p.slice(4)).catch(() => {}));
      delete S.edits[id]; save(); toast("Back to the original"); location.hash = "#/r/" + id;
    };
  }

  /* ---------- cook mode ---------- */
  let wakeLock = null, tick = null, audio = null;
  async function keepAwake() {
    try { if ("wakeLock" in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request("screen"); wakeLock.addEventListener("release", () => { wakeLock = null; }); } } catch (e) {}
    const w = $("#wake"); if (w) w.hidden = !wakeLock;
  }
  function letSleep() { if (wakeLock) wakeLock.release().catch(() => {}); wakeLock = null; }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && document.body.classList.contains("cooking")) keepAwake(); });
  function ding() {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.35, 0.7].forEach(t => { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = 880; o.connect(g); g.connect(audio.destination); g.gain.setValueAtTime(0.0001, audio.currentTime + t); g.gain.exponentialRampToValueAtTime(0.4, audio.currentTime + t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + t + 0.3); o.start(audio.currentTime + t); o.stop(audio.currentTime + t + 0.32); });
    } catch (e) {}
    if (navigator.vibrate) navigator.vibrate([300, 150, 300]);
  }
  const clock = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return h ? `${h}:${String(m).padStart(2, "0")}:${String(x).padStart(2, "0")}` : `${m}:${String(x).padStart(2, "0")}`; };

  function cook(id, stepParam) {
    const r = byId(id); if (!r) return notFound();
    document.body.classList.add("cooking");
    keepAwake();
    const n = r.steps.length;
    let i = stepParam != null ? Math.min(+stepParam, n) : (S.timer && S.timer.rid === id ? S.timer.step : 0);
    const draw = () => {
      clearInterval(tick);
      if (i >= n) {
        view.innerHTML = `<div class="cook"><div class="cbar"><a class="x" href="#/r/${esc(id)}" aria-label="Close">${ICON.x}</a><h1>${esc(r.title)}</h1></div>
          <div class="finish"><div style="width:120px;margin:0 auto;color:var(--red)">${ICON.flame.replace("<svg", '<svg style="width:120px;height:120px;fill:currentColor"')}</div>
          <span class="rye">Dinner's ready!</span><p class="muted">Write down how it went while it's fresh. Future you will thank you.</p></div>
          <a class="go" href="#/log/${esc(id)}">${ICON.book.replace("<svg", '<svg style="fill:none;stroke:currentColor;stroke-width:2"')}Log this cook</a>
          <button class="btn ghost" id="cBack">Back to the last step</button></div>`;
        $("#cBack").onclick = () => { i = n - 1; draw(); };
        if (S.timer && S.timer.rid === id) { S.timer = null; save(); }
        return;
      }
      const s = r.steps[i];
      const smokerT = s.temp || r.smoker, targetT = s.target || r.target;
      const T = S.timer && S.timer.rid === id && S.timer.step === i ? S.timer : null;
      view.innerHTML = `<div class="cook">
        <div class="cbar"><a class="x" href="#/r/${esc(id)}" aria-label="Close cook mode">${ICON.x}</a><h1>${esc(r.title)}</h1><span class="wake" id="wake" hidden>Screen stays on</span></div>
        <div class="dots" aria-hidden="true">${r.steps.map((_, k) => `<i class="${k < i ? "done" : k === i ? "cur" : ""}"></i>`).join("")}</div>
        ${smokerT || targetT ? `<div class="dash">
          <div class="gauge ${s.temp || (smokerT && !s.target) ? "" : "off"}">${dial(smokerT, 150, 400)}<div><span>${esc(r.tempLabel || "Smoker")}</span><b>${smokerT ? smokerT + "°" : "—"}</b></div></div>
          <div class="gauge target ${s.target ? "" : "off"}">${dial(targetT, 100, 212)}<div><span>Inside</span><b>${targetT ? targetT + "°" : "—"}</b></div></div></div>` : ""}
        <div class="stepcard">${s.alert ? `<span class="stamp">${esc(s.alert)}</span>` : ""}<span class="n">Step ${i + 1} of ${n}</span><p>${esc(s.text)}</p></div>
        ${s.target ? `<div class="goalbar">${ICON.therm}<div><span>Go by the thermometer</span><b>Pull at ${s.target}° inside</b></div></div>` : ""}
        ${s.timer ? `<div class="timer ${s.target ? "guide" : ""}" id="tBox"><div class="ring"><svg viewBox="0 0 100 100"><circle class="bg" cx="50" cy="50" r="44"/><circle class="fg" id="tFg" cx="50" cy="50" r="44" stroke-dasharray="276.5" stroke-dashoffset="0"/></svg><span class="lbl" id="tLbl">${clock(s.timer * 60)}</span></div>
          <div class="ctl"><span class="muted small" id="tMsg">${s.target ? `About ${dur(s.timer)}. A guide to check the temp, not a deadline.` : `${dur(s.timer)} timer`}</span><div class="row"><button class="btn dark" id="tGo">Start</button><button class="btn" id="tPlus">+15 min</button></div><button class="btn ghost" id="tReset" style="min-height:38px">Reset</button></div></div>` : ""}
        <div class="cnav"><button class="btn" id="cPrev" ${i === 0 ? 'style="visibility:hidden"' : ""}>Back</button><button class="btn red" id="cNext">${s.target ? `It hit ${s.target}°` : i === n - 1 ? "All done" : "Next step"}</button></div>
      </div>`;
      keepAwake();
      $("#cPrev").onclick = () => { i--; draw(); scrollTo(0, 0); };
      $("#cNext").onclick = () => { i++; draw(); scrollTo(0, 0); };
      if (s.timer) bindTimer(id, i, s.timer, T, s.target);
    };
    draw();
  }
  function dial(v, lo, hi) {
    const p = v ? Math.max(0, Math.min(1, (v - lo) / (hi - lo))) : 0, a = Math.PI * (1 - p);
    const x = 23 + 17 * Math.cos(a), y = 27 - 17 * Math.sin(a);
    return `<svg viewBox="0 0 46 34" aria-hidden="true"><path d="M6 27a17 17 0 0 1 34 0" fill="none" stroke="currentColor" stroke-opacity=".3" stroke-width="4" stroke-linecap="round"/><path d="M6 27a17 17 0 0 1 ${(x - 6).toFixed(1)} ${(y - 27).toFixed(1)}" fill="none" stroke="var(--mustard)" stroke-width="4" stroke-linecap="round"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.5" fill="var(--mustard)"/></svg>`;
  }
  function bindTimer(rid, step, minutes, T, target) {
    let total = minutes * 60;
    const box = $("#tBox"), lbl = $("#tLbl"), fg = $("#tFg"), go = $("#tGo"), msg = $("#tMsg");
    const state = () => S.timer && S.timer.rid === rid && S.timer.step === step ? S.timer : null;
    const paint = () => {
      const t = state();
      if (t) total = t.total;
      const left = t ? (t.end ? (t.end - Date.now()) / 1000 : t.left) : total;
      lbl.textContent = clock(left);
      fg.style.strokeDashoffset = (276.5 * (1 - Math.max(0, left) / total)).toFixed(1);
      go.textContent = t && t.end ? "Pause" : t ? "Resume" : "Start";
      if (t && t.end && left <= 0) {
        clearInterval(tick); box.classList.add("done"); lbl.textContent = "0:00"; msg.textContent = target ? `Check the temp. Not at ${target}° yet? Add 15 min.` : "Time's up! Check it.";
        go.textContent = "Got it";
        if (!t.rang) { t.rang = true; save(); ding(); }
      } else if (t && t.end) msg.textContent = "Ready at " + new Date(t.end).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    };
    go.onclick = () => {
      if (audio && audio.state === "suspended") audio.resume();
      if (!audio) { try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} }
      const t = state();
      if (t && t.end && t.end <= Date.now()) { S.timer = null; box.classList.remove("done"); }
      else if (t && t.end) { t.left = (t.end - Date.now()) / 1000; t.end = null; }
      else if (t) { t.end = Date.now() + t.left * 1000; }
      else S.timer = { rid, step, total, end: Date.now() + total * 1000 };
      save(); clearInterval(tick); tick = setInterval(paint, 1000); paint();
    };
    $("#tPlus").onclick = () => {
      let t = state();
      if (!t) { S.timer = t = { rid, step, total, left: total, end: null }; }
      t.total += 900; if (t.end) t.end = Math.max(t.end, Date.now()) + 900 * 1000; else t.left += 900;
      t.rang = false; box.classList.remove("done"); save(); paint();
    };
    $("#tReset").onclick = () => { S.timer = null; total = minutes * 60; box.classList.remove("done"); msg.textContent = target ? `About ${dur(minutes)}. A guide to check the temp, not a deadline.` : dur(minutes) + " timer"; save(); clearInterval(tick); paint(); };
    paint(); if (T && T.end) tick = setInterval(paint, 1000);
  }

  /* ---------- supper-time planner ---------- */
  // Works backward from when you want to eat. Cooking goes by temperature, so it adds a cushion.
  function cookHours(r) {
    const t = (r.time || "").replace(/(\d)\s*½/g, "$1.5").replace(/½/g, ".5").replace(/(\d)\s*¼/g, "$1.25").replace(/(\d)\s*¾/g, "$1.75");
    const perLb = t.match(/(\d+)\s*min(?:utes)?\s*(?:per|a|\/)\s*(?:lb|pound)/i);
    if (perLb) return { perLb: +perLb[1] };
    let h = 0;
    const hr = t.match(/(\d+(?:\.\d+)?)(?:\s*(?:–|-|to)\s*(\d+(?:\.\d+)?))?\s*(?:hrs?|hours?)\b/i);
    if (hr) h += +(hr[2] || hr[1]);
    const mn = t.match(/(\d+)(?:\s*(?:–|-|to)\s*(\d+))?\s*(?:min|minutes)\b/i);
    if (mn && !/per/i.test(t)) h += +(mn[2] || mn[1]) / 60;
    if (!h) h = r.steps.filter(s => s.timer).reduce((n, s) => n + s.timer, 0) / 60;
    return { h };
  }
  function planBox(r) {
    const c = cookHours(r);
    if (!c.perLb && !(c.h >= 1)) return "";
    return `<section class="box plan"><h2>Supper-time planner</h2>
      <div class="two"><label class="field"><span>Eat at</span><input type="time" id="pEat" value="${esc(S.eat || "18:00")}"></label>
      ${c.perLb ? `<label class="field"><span>Pounds</span><input type="number" id="pLbs" inputmode="decimal" min="1" step="0.5" value="${S.lbs || 14}"></label>` : ""}</div>
      <div id="pOut"></div></section>`;
  }
  function bindPlan(r) {
    const eat = $("#pEat"); if (!eat) return;
    const c = cookHours(r), oven = /oven/i.test(r.tempLabel || "");
    const fmt = d => d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    const draw = () => {
      const [hh, mm] = (eat.value || "18:00").split(":").map(Number);
      const hrs = c.perLb ? (+($("#pLbs").value) || 0) * c.perLb / 60 : c.h;
      const cushion = r.target ? (hrs >= 6 ? 1.5 : hrs >= 3 ? 1 : 0.5) : 0.25;
      const at = new Date(); at.setHours(hh, mm, 0, 0);
      const start = new Date(at - (hrs + cushion) * 3600e3), prep = new Date(start - 30 * 60e3);
      const day = d => { const n = Math.round((new Date(at).setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 864e5); return n === 1 ? " the day before" : n > 1 ? ` ${n} days before` : ""; };
      const verb = r.smoker ? (oven ? "Oven in by" : "Light the smoker by") : "Start cooking by";
      $("#pOut").innerHTML = `<div class="planrow"><b>${fmt(prep)}${day(prep)}</b><span>Start prep${r.smoker ? (oven ? " and preheat to " : ", fire up to ") + r.smoker + "°" : ""}</span></div>
        <div class="planrow big"><b>${fmt(start)}${day(start)}</b><span>${verb}</span></div>
        <div class="planrow"><b>${fmt(at)}</b><span>Supper's on</span></div>
        <p class="muted small" style="margin:8px 0 0">About ${dur(Math.round(hrs * 60))} of cooking plus a ${dur(Math.round(cushion * 60))} cushion${r.target ? `, because it's done when it hits ${r.target}° inside, not when the clock says. Done early? Wrap it in a towel and rest it in a cooler.` : "."}</p>`;
    };
    eat.onchange = eat.oninput = () => { S.eat = eat.value; save(); draw(); };
    if ($("#pLbs")) $("#pLbs").oninput = () => { S.lbs = +$("#pLbs").value || 14; save(); draw(); };
    draw();
  }

  /* ---------- printable recipe card ---------- */
  function printCard(id) {
    const r = byId(id); if (!r) return notFound();
    const k = S.mult[id] || 1;
    document.body.classList.add("printing");
    view.innerHTML = `<div class="noprint row" style="margin:6px 0 14px"><a class="btn ghost" href="#/r/${esc(id)}">${ICON.back.replace("<svg", '<svg style="stroke-width:2.4"')}Back</a><button class="btn red" id="pGo">${ICON.print}Print</button></div>
      <article class="pcard">
        <div class="pc-top"><img src="icons/icon-180.png" alt=""><span>Big Al's Kitchen</span></div>
        <h1>${esc(r.title)}</h1>${r.tagline ? `<p class="tag">${esc(r.tagline)}</p>` : ""}
        <div class="pc-temps">${r.target ? `<div class="goal"><span>Pull at (inside)</span><b>${r.target}°</b></div>` : ""}${r.smoker ? `<div><span>${esc(r.tempLabel || "Smoker")}</span><b>${r.smoker}°</b></div>` : ""}${r.time ? `<div><span>Time${r.target ? " (a guide)" : ""}</span><b class="t">${esc(r.time)}</b></div>` : ""}</div>
        ${r.target ? `<p class="pc-rule">Cook to temperature, not time. Trust the thermometer.</p>` : ""}
        <div class="pc-cols">
          ${(r.ingredients || []).length ? `<section><h2>What you need${k !== 1 ? ` <small>(${k === 0.5 ? "½" : k}× batch)</small>` : ""}</h2><ul>${r.ingredients.map(i => `<li>${esc(ingText(i, k))}</li>`).join("")}</ul></section>` : ""}
          <section><h2>How to do it</h2><ol>${r.steps.map(s => `<li>${esc(s.text)}${s.target ? ` <b class="pc-goal">Pull at ${s.target}°</b>` : ""}</li>`).join("")}</ol></section>
        </div>
        ${(r.says || []).length ? `<section class="pc-says"><h2>Big Al says</h2>${r.says.map(t => `<p>“${esc(t)}”</p>`).join("")}</section>` : ""}
      </article>`;
    $("#pGo").onclick = () => window.print();
  }

  /* ---------- Big Al mode: publish to the family ---------- */
  const REPO = "pastoralanhannah/bigals-kitchen";
  const HEAD = "/* Big Al’s Kitchen recipes. Big Al mode on his phone rewrites this file when he publishes,\n   so keep everything after the next line as plain JSON. Step fields: timer (min), temp (smoker °F), target (inside °F), alert. */\n";
  async function gh(path, token, opts = {}) {
    const res = await fetch(`https://api.github.com/repos/${REPO}${path}`, Object.assign({ cache: "no-store" }, opts, {
      headers: Object.assign({ Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" }, token ? { Authorization: "Bearer " + token } : {}, opts.body ? { "Content-Type": "application/json" } : {})
    }));
    if (!res.ok) { const e = new Error("GitHub " + res.status); e.status = res.status; throw e; }
    return res.json();
  }
  const b64 = async blob => (await toData(blob)).split(",")[1];
  const unb64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, "")), c => c.charCodeAt(0)));
  const slug = t => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "recipe";
  let publishing = false;
  async function publish(btn) {
    const B = boss(); if (!B || publishing) return;
    const n = pending(); if (!n) { toast("Nothing new to publish"); return; }
    if (!confirm(`Publish ${n} change${n > 1 ? "s" : ""} to the whole family?`)) return;
    publishing = true;
    const label = btn ? btn.innerHTML : "", say = t => { if (btn) btn.textContent = t; };
    try {
      say("Getting the latest…");
      // Start from what's on the site now, so nothing published elsewhere gets overwritten.
      const cur = await gh("/contents/recipes.js?ref=main", B.token), text0 = unb64(cur.content);
      const live = JSON.parse(text0.slice(text0.indexOf("window.RECIPES = ") + 17, text0.trimEnd().lastIndexOf(";")));
      const taken = new Set(live.map(r => r.id)), rename = {}, names = { edited: [], added: [], removed: [] };
      const strip = r => { const o = JSON.parse(JSON.stringify(r)); delete o.mine; delete o.edited; delete o.added;
        if (o.photo && !(o.photos || []).includes(o.photo)) o.photos = [o.photo, ...(o.photos || [])];
        delete o.photo; return o; };
      const list = live.filter(r => !(S.del[r.id] && names.removed.push(r.title)))
        .map(r => S.edits[r.id] ? (names.edited.push(r.title), strip(Object.assign({}, r, S.edits[r.id]))) : r);
      S.mine.forEach(m => { const o = strip(m); let id = slug(o.title), i = 2; while (taken.has(id)) id = slug(o.title) + "-" + i++;
        taken.add(id); rename[m.id] = id; o.id = id; names.added.push(o.title); list.push(o); });
      const ups = []; list.forEach(o => (o.photos || []).forEach((p, i) => p.startsWith("idb:") && ups.push([o, i, p])));
      const alias = {};
      for (let i = 0; i < ups.length; i++) {
        const [o, j, ref] = ups[i]; say(`Uploading photo ${i + 1} of ${ups.length}…`);
        const blob = await getPhoto(ref.slice(4)).catch(() => null); if (!blob) { o.photos[j] = null; continue; }
        const path = `photos/${o.id}-${Date.now().toString(36)}.jpg`;
        await gh(`/contents/${path}`, B.token, { method: "PUT", body: JSON.stringify({ message: `Add a photo to ${o.title}`, content: await b64(blob), branch: "main" }) });
        o.photos[j] = path; alias[path] = ref;
      }
      list.forEach(o => { if (o.photos) { o.photos = o.photos.filter(Boolean); if (!o.photos.length) delete o.photos; } });
      say("Publishing…");
      const stamp = new Date().toISOString();
      const text = HEAD + `window.RECIPES_UPDATED = ${JSON.stringify(stamp)};\nwindow.RECIPES = ${JSON.stringify(list, null, 2)};\n`;
      const msg = "Big Al published from his phone: " + [names.added.length && "added " + names.added.join(", "), names.edited.length && "updated " + names.edited.join(", "), names.removed.length && "removed " + names.removed.join(", ")].filter(Boolean).join("; ");
      await gh("/contents/recipes.js", B.token, { method: "PUT", body: JSON.stringify({ message: msg, content: await b64(new Blob([text], { type: "text/plain" })), sha: cur.sha, branch: "main" }) });
      Object.entries(rename).forEach(([a, b]) => ["fav", "logs", "mult"].forEach(f => { if (S[f][a] != null) { S[f][b] = S[f][a]; delete S[f][a]; } }));
      if (S.timer && rename[S.timer.rid]) S.timer.rid = rename[S.timer.rid];
      S.pub = { updated: stamp, list }; S.alias = Object.assign(S.alias || {}, alias);
      S.edits = {}; S.mine = []; S.del = {}; save();
      publishing = false;
      toast("Published! The family gets it next time they open the app.");
      const m = location.hash.match(/^#\/r\/([^/]+)/), old = m && decodeURIComponent(m[1]);
      if (old && rename[old]) location.hash = "#/r/" + rename[old]; else route();
    } catch (e) {
      publishing = false; if (btn && document.body.contains(btn)) btn.innerHTML = label;
      toast(!navigator.onLine ? "You're offline. Publish when you have signal." : e.status === 401 || e.status === 403 || e.status === 404 ? "GitHub didn't accept your key. Check it under More." : e.status === 409 ? "The site changed a moment ago. Tap Publish again." : "Publishing didn't work. Nothing was lost. Try again.");
    }
  }

  /* ---------- more ---------- */
  function more() {
    setTab("more");
    const standalone = navigator.standalone || matchMedia("(display-mode: standalone)").matches;
    view.innerHTML = `
      <header class="mast"><img src="icons/icon-180.png" alt=""><div><h1>More</h1><p>Settings and how-tos.</p></div></header>
      ${standalone ? "" : `<section class="box how"><h2>Put it on your Home Screen</h2><ol><li>In Safari, tap the Share button.</li><li>Tap <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>. Big Al's Kitchen opens like an app, even with no signal.</li></ol></section>`}
      <section class="box how"><h2>Adding a recipe for everyone</h2><ol><li>Tap <b>Add</b> and type it in. You can cook from it on your phone right away.</li><li>Open it and tap <b>Share to family</b>, then send it to Big Al.</li><li>Big Al adds it to the app, and everyone has it the next time they open it.</li></ol></section>
      <section class="box"><h2>Text size</h2><div class="scale" role="group" aria-label="Text size">${[[0.9, "Small"], [1, "Regular"], [1.15, "Large"], [1.3, "Huge"]].map(([v, l]) => `<button data-ts="${v}" class="${S.ts === v ? "on" : ""}" style="padding:6px 12px">${l}</button>`).join("")}</div></section>
      <h2 class="sec">Your data</h2>
      <p class="muted">Favorites, the pit log, your tweaks, and recipes you add are saved on this phone only.</p>
      <div class="list"><button id="mBackup"><span class="grow">Back up this phone</span>${ICON.share.replace("<svg", '<svg style="width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2"')}</button>
      <label style="position:relative;cursor:pointer"><span class="grow">Restore from a backup</span><input type="file" accept="application/json,.json" id="mRestore" style="position:absolute;inset:0;opacity:0"></label></div>
      <h2 class="sec">Big Al mode</h2>
      ${boss() ? `<section class="box"><p style="margin-top:0"><b>On.</b> Edits, new recipes, and photos you save on this phone go to the whole family when you publish.</p>
        <p>${pending() ? `<b>${pending()} change${pending() > 1 ? "s" : ""} waiting.</b>` : "Nothing waiting. Everything's published."}</p>
        ${pending() ? `<button class="go" id="mPub">${ICON.share}Publish to the family</button>` : ""}
        <button class="btn ghost" id="mOff" style="width:100%;margin-top:10px">Turn off Big Al mode</button></section>`
      : `<section class="box"><p class="muted" style="margin-top:0">For Big Al's phone only. Paste the GitHub key once and you can publish recipe edits and photos to the family yourself.</p>
        <label class="field"><span>GitHub key</span><input type="password" id="mKey" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="github_pat_…"></label>
        <p class="err" id="mErr" role="alert"></p>
        <button class="btn dark" id="mOn" style="width:100%">Turn on Big Al mode</button></section>`}
      <p class="muted small" style="text-align:center;margin-top:30px">Big Al's Kitchen · ${all().length} recipes · Made for the family</p>`;
    $$("[data-ts]", view).forEach(b => b.onclick = () => { S.ts = +b.dataset.ts; save(); document.documentElement.style.setProperty("--ts", S.ts); $$("[data-ts]", view).forEach(x => x.classList.toggle("on", x === b)); });
    $("#mBackup").onclick = backup;
    if ($("#mPub")) $("#mPub").onclick = e => publish(e.currentTarget);
    if ($("#mOff")) $("#mOff").onclick = () => {
      if (pending() && !confirm("You have changes that aren't published. They stay on this phone. Turn off anyway?")) return;
      localStorage.removeItem(BOSS); toast("Big Al mode is off"); more();
    };
    if ($("#mOn")) $("#mOn").onclick = async () => {
      const token = $("#mKey").value.trim(), err = $("#mErr");
      if (!/^(github_pat_|ghp_)/.test(token)) { err.textContent = "That doesn't look like a GitHub key. It starts with github_pat_."; return; }
      $("#mOn").textContent = "Checking…";
      try {
        const repo = await gh("", token);
        if (repo.permissions && !repo.permissions.push) throw Object.assign(new Error(), { status: 403 });
        localStorage.setItem(BOSS, JSON.stringify({ token })); toast("Big Al mode is on"); more();
      } catch (e) { $("#mOn").textContent = "Turn on Big Al mode"; err.textContent = !navigator.onLine ? "You're offline. Try again with signal." : "GitHub didn't accept that key. Check that you copied all of it."; }
    };
    $("#mRestore").onchange = restore;
  }
  const toData = b => new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(b); });
  async function backup() {
    const refs = new Set();
    Object.values(S.logs).flat().forEach(l => l.photo && refs.add(l.photo));
    [...S.mine, ...Object.values(S.edits)].forEach(m => [m.photo, ...(m.photos || [])].forEach(p => p && refs.add(p)));
    const photos = {};
    for (const ref of refs) if (ref.startsWith("idb:")) { const b = await getPhoto(ref.slice(4)).catch(() => null); if (b) photos[ref.slice(4)] = await toData(b); }
    const blob = new Blob([JSON.stringify({ app: "bigals", v: 1, state: S, photos })], { type: "application/json" });
    const file = new File([blob], `big-als-kitchen-backup-${today()}.json`, { type: "application/json" });
    try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: "Big Al's Kitchen backup" }); return; } } catch (e) { if (e.name === "AbortError") return; }
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
  }
  async function restore(e) {
    const f = e.target.files[0]; if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (data.app !== "bigals" || !data.state) throw new Error();
      if (!confirm("Replace what's on this phone with this backup?")) return;
      for (const [k, d] of Object.entries(data.photos || {})) await putPhoto(k, await (await fetch(d)).blob());
      S = Object.assign(fresh(), data.state, { timer: null }); save(); toast("Backup restored"); location.hash = "#/";
    } catch (err) { toast("That file isn't a Big Al's Kitchen backup"); }
  }

  function notFound() { view.innerHTML = `<div class="empty" style="margin-top:40px"><span class="rye">Recipe not found</span>It may have been deleted from this phone.</div><a class="btn dark" href="#/">Back to recipes</a>`; }

  /* ---------- router ---------- */
  function route() {
    const h = location.hash.replace(/^#\/?/, ""), [p, a, b] = h.split("/");
    if (p !== "cook") { document.body.classList.remove("cooking"); letSleep(); clearInterval(tick); }
    document.body.classList.toggle("printing", p === "print");
    if (p === "r") recipe(decodeURIComponent(a));
    else if (p === "cook") cook(decodeURIComponent(a), b);
    else if (p === "log") logForm(decodeURIComponent(a));
    else if (p === "edit") editForm(decodeURIComponent(a || "new"));
    else if (p === "print") printCard(decodeURIComponent(a));
    else if (p === "notebook") notebook();
    else if (p === "more") more();
    else home();
  }
  let lastHash = location.hash;
  addEventListener("hashchange", () => { const goingHome = !location.hash.replace(/^#\/?/, ""); route(); if (!goingHome || lastHash.includes("/r/")) scrollTo(0, 0); lastHash = location.hash; });
  route();

  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
})();
