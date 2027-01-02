(function () {
  const $ = s => document.querySelector(s), { esc } = IW, main = $("#main");
  let D = null, tab = "stats", days = 30, src = "", raw = null, sorting = false, holding = false, find = "";
  const P = {
    chart: "M4 20V11M10 20V4M16 20v-7M21 20H3", grid: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
    gear: "M4 7h9M19 7h1M4 17h1M11 17h9M16 4.6a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8zM8 14.6a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8z",
    open: "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5", exit: "M10 4H5v16h5M14 8l4 4-4 4M18 12H9",
    plus: "M12 5v14M5 12h14", edit: "M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19z", trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5", check: "M5 13l4.5 4.5L19 7", back: "M11 5l-7 7 7 7M4 12h16",
    up: "M12 19V5M6 11l6-6 6 6", down: "M12 5v14M6 13l6 6 6-6", chev: "M6 9l6 6 6-6", sort: "M7 4v16M3.5 7.5L7 4l3.5 3.5M17 20V4M13.5 16.5L17 20l3.5-3.5",
    eye: "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6z", eyeoff: "M4 4l16 16M9.5 5.8A9.6 9.6 0 0 1 12 5.5c6 0 9.500 6.500 9.500 6.500a17 17 0 0 1-3 3.700M6.200 7.500A16.500 16.500 0 0 0 2.500 12S6 18.500 12 18.500a9 9 0 0 0 3.800-.8",
    star: "M12 4l2.500 5.200 5.700.7-4.200 3.900 1.100 5.700-5.100-2.800-5.100 2.800L8 13.800 3.800 9.900l5.700-.7z", play: "M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM10 9l5 3-5 3z",
    copy: "M9 9h11v11H9zM15 9V4H4v11h5", link: "M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.700-5.700l-1.300 1.300M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.700 5.700l1.300-1.300", users: "M9 5a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7zM2.500 20c.5-3.500 3-5.500 6.500-5.500s6 2 6.500 5.500M16 5.500a3.300 3.300 0 0 1 0 6.200M18.500 15c1.700.8 2.700 2.500 3 5",
    search: "M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM15.500 15.500L20 20", save: "M12 4v11M7 10.500l5 5 5-5M5 20h14", img: "M4 5h16v14H4zM4 16l4.500-4.500 4 4 2.500-2.500 5 5M15.500 8.500h.01", tag: "M4 4h7l9 9-7 7-9-9zM8 8h.01", list: "M9 6h11M9 12h11M9 18h11M4.500 6h.01M4.500 12h.01M4.500 18h.01",
    x: "M6 6l12 12M18 6L6 18", pin: "M12 21s7-6.200 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21zM12 7a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z", phone: "M7 3h10v18H7zM11 18h2", globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c5 5.500 5 12.500 0 18M12 3c-5 5.500-5 12.500 0 18", hand: "M9 11V5a1.700 1.700 0 0 1 3.400 0v5l5 1.200a2 2 0 0 1 1.500 2.300L18 20H10l-4.500-6a1.600 1.600 0 0 1 2.400-2.100z", share: "M12 15V4M8 7.500L12 4l4 3.500M5 12v8h14v-8", chat: "M4 5h16v11H10l-5 4v-4H4z", info: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 8h.01", type: "M5 7V5h14v2M12 5v14M9 19h6", lock: "M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3"
  };
  const ic = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
  const brand = n => `<img src="img/${n}.jpg" alt="">`;
  P.ring = "M12 3a9 9 0 0 1 8.500 6M21 12a9 9 0 0 1-9 9M9 20.500A9 9 0 0 1 6.500 5M12 8.500v7M8.500 12h7"; P.heart = "M12 20.500S3.500 15.600 3.500 9.400A4.700 4.700 0 0 1 12 6.700a4.700 4.700 0 0 1 8.500 2.700C20.500 15.600 12 20.500 12 20.500z"; P.bell = "M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 20.500h4"; P.warn = "M12 4L2.800 20h18.400zM12 10v4.500M12 17.300h.01"; P.bulb = "M9 18h6M10 21h4M8.500 15a6 6 0 1 1 7 0c-.7.600-1 1.200-1 2h-5c0-.8-.3-1.400-1-2z"; P.vote = "M6 14l6-6 6 6"; P.clock = "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3.500 2";
  const demo = IW.remote ? "" : `<div class="info">${ic("info")}<span><b>Mod cubaan.</b> Perubahan hanya disimpan dalam pelayar ini.</span></div>`;
  const toast = (m, bad) => { const t = $("#toast"); t.className = bad ? "bad" : ""; t.innerHTML = ic(bad ? "info" : "check") + esc(m); clearTimeout(t.t); t.t = setTimeout(() => (t.textContent = ""), 3000); };
  const num = n => n.toLocaleString("ms-MY");
  const ask = (m, yes) => new Promise(r => { const d = $("#ask"); d.querySelector("p").textContent = m; d.querySelector("[value=y]").innerHTML = ic(yes === "Pulihkan" ? "check" : yes === "Keluar" ? "exit" : "trash") + esc(yes); d.returnValue = ""; d.showModal(); d.onclick = e => { const b = e.target.closest("button"); if (b) d.close(b.value); }; d.onclose = () => r(d.returnValue === "y"); });
  const fail = (e, retry) => { if (!IW.loggedIn()) return login(e.message); main.innerHTML = `<div class="panel empty">${ic("info")}<p>${esc(e.message)}</p><button class="btn">Cuba lagi</button></div>`; main.querySelector("button").onclick = retry; };
  $("#view").innerHTML = ic("eye") + "<span>Preview</span>"; $("#view").setAttribute("aria-label", "Preview laman");
  // Link laman: salin, atau buka menu kongsi telefon. Jika menu itu tiada, link disalin.
  P.share = "M18 3a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM6 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM18 16a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM8.200 10.800l7.600-4.100M8.200 13.200l7.600 4.100";
  $("#web").querySelectorAll("button").forEach(b => (b.innerHTML = ic(b.dataset.w)));
  $("#web").onclick = e => {
    const b = e.target.closest("button"), u = IW.home + "/"; if (!b) return; const copy = () => copyTo(u, "Link laman disalin");
    if (b.dataset.w === "copy" || !navigator.share) return copy();
    navigator.share({ title: "ImranWafi", text: "Kod referral dan link app dari video Imran Wafi", url: u }).catch(x => { if (x.name !== "AbortError") copy(); });
  };
  $("#tabs").innerHTML = [["stats", "chart", "Statistik"], ["apps", "grid", "App"], ["story", "ring", "Story"], ["asks", "chat", "Penonton"], ["settings", "gear", "Tetapan"]].map(([t, i, n]) => `<button role="tab" data-t="${t}">${ic(i)}${n}<i hidden></i></button>`).join("");
  const fresh = () => D.replies.filter(r => !r.seen).length; // balasan story yang belum dibaca
  const count = () => { const n = D.requests.filter(r => r.status === "menunggu").length + D.questions.filter(q => q.status === "menunggu").length, i = $("#tabs [data-t=asks] i"); i.textContent = n; i.hidden = !n; const m = fresh(), j = $("#tabs [data-t=story] i"); j.textContent = m; j.hidden = !m; };
  // Link rosak, kecuali yang admin sudah sahkan okay
  const broken = a => { const k = D.links[a.id]; return k && k.state === "rosak" && k.url === a.link && a.link_ok !== a.link ? k : null; };

  function login(msg) {
    $("#tabs").hidden = $("#view").hidden = $("#web").hidden = true;
    main.innerHTML = `<form id="f" class="panel" style="max-width:420px;padding:22px"><h1 style="margin-bottom:18px">Log masuk</h1><label>E-mel<span class="with">${ic("users")}<input name="e" type="email" autocomplete="username" required></span></label><label>Kata laluan<span class="with">${ic("lock")}<input name="p" type="password" autocomplete="current-password" required></span></label><p class="err" role="alert" style="margin:14px 0">${esc(msg || "")}</p><button class="btn" style="width:100%">${ic("exit")}Log masuk</button></form>`;
    $("#f").onsubmit = async e => {
      e.preventDefault(); const f = e.target, b = f.querySelector("button"); b.disabled = true;
      try { await IW.login(f.e.value.trim(), f.p.value); start(); } catch (x) { f.querySelector(".err").textContent = x instanceof TypeError ? "Tiada sambungan ke database. Semak internet anda." : x.message; b.disabled = false; }
    };
  }
  async function start() {
    if (!IW.loggedIn()) return login();
    $("#tabs").hidden = $("#web").hidden = false; main.innerHTML = `<p class="soft" style="padding:20px 0">Memuatkan…</p>`;
    try { D = await IW.load(true); D.links = D.links || {}; D.requests = D.requests || []; D.works = D.works || {}; D.vlinks = D.vlinks || []; D.questions = D.questions || []; D.stories = D.stories || []; D.replies = D.replies || []; D.collections = D.collections || []; count(); const pic = IW.img((D.social || {}).logo); if (pic) $("#ava").src = pic; go(tab); } catch (e) { fail(e, start); }
  }
  /* Halaman dalaman (edit app, link video) ada tempat sendiri dalam sejarah pelayar, supaya butang back telefon kembali ke senarai */
  let sub = null; history.scrollRestoration = "manual"; if (history.state && (history.state.sub || history.state.pv)) history.replaceState(null, "");
  const enter = to => { if (!sub) history.pushState({ sub: 1 }, ""); sub = { to, y: sub ? sub.y : scrollY, dirty: false }; draft = null; };
  const leave = () => { const { to, y } = sub; sub = null; main.innerHTML = ""; go(to); scrollTo(0, y); };
  /* Preview laman di dalam Admin. Semasa edit, app yang belum disimpan turut dipaparkan. */
  let draft = null, pv = null;
  function preview() {
    if (pv) return; window.IW_PV = true; window.IW_DRAFT = sub && draft ? draft() : null;
    pv = document.createElement("div"); pv.id = "pv"; pv.setAttribute("role", "dialog"); pv.setAttribute("aria-modal", "true"); pv.setAttribute("aria-label", "Preview laman");
    pv.innerHTML = `<div class="bar"><span><b>Preview</b>${window.IW_DRAFT ? `<small>Belum disimpan</small>` : ""}</span><button class="btn red">${ic("x")}Tutup</button></div><iframe title="Laman ImranWafi" allow="clipboard-write" src="${esc($("#view").href)}"></iframe>`;
    document.body.append(pv); document.documentElement.classList.add("pvon"); history.pushState({ ...history.state, pv: 1 }, "");
    const x = pv.querySelector("button"); x.onclick = () => { shutPv(); history.back(); }; x.focus({ preventScroll: true });
  }
  const shutPv = () => { if (!pv) return; pv.remove(); pv = null; window.IW_PV = false; window.IW_DRAFT = null; document.documentElement.classList.remove("pvon"); $("#view").focus({ preventScroll: true }); };
  $("#view").onclick = e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); preview(); };
  addEventListener("keydown", e => { if (pv && e.key === "Escape") { shutPv(); history.back(); } });
  addEventListener("popstate", e => {
    if (e.state && e.state.pv) { if (!pv) history.back(); e.stopImmediatePropagation(); }   // kembali di dalam preview sahaja
    else if (pv) { shutPv(); e.stopImmediatePropagation(); }
  });
  addEventListener("popstate", async () => {
    if (!sub || (history.state && history.state.sub)) return;
    const at = sub; if (at.asking) return;
    if (at.dirty) { at.asking = true; const ok = await ask("Perubahan belum disimpan. Keluar tanpa simpan?", "Keluar"); at.asking = false; if (sub !== at) return; if (!ok) return history.pushState({ sub: 1 }, ""); }
    leave();
  });
  const back = () => history.back();
  function go(t) {
    window.IW_PASANG = null;
    if (sub) { sub = null; if (history.state && history.state.sub) history.back(); }
    tab = t; $("#view").hidden = false; document.querySelectorAll("#tabs button").forEach(b => b.setAttribute("aria-selected", b.dataset.t === t));
    ({ stats, apps, story, asks, settings })[t](); scrollTo(0, 0);
  }

  /* ---------- Statistik ---------- */
  const ACT = { both: "Salin & buka app", copy: "Salin kod", link: "Buka link app", detail: "Buka butiran app", video_youtube: "Tonton di YouTube", video_tiktok: "Tonton di TikTok", share: "Kongsi app", youtube: "Profil YouTube", tiktok: "Profil TikTok", telegram: "Telegram", whatsapp: "WhatsApp", collab: "E-mel iklan" };
  const PLACE = { featured: "Pemilih app (atas)", list: "Senarai app", chip: "Butang pada tiket", detail: "Dalam butiran app", header: "Menu atas", collab: "Jalur iklan", story: "Story", search: "Carian video", koleksi: "Koleksi" };
  const kolOf = p => (/^k:/.test(p || "") ? D.collections.find(k => k.id === p.slice(2)) : null), placeOf = p => (/^k:/.test(p || "") ? "Koleksi" : PLACE[p]);
  const SRC = { youtube: "YouTube", tiktok: "TikTok", instagram: "Instagram", facebook: "Facebook", threads: "Threads", telegram: "Telegram", whatsapp: "WhatsApp", carian: "Carian Google dan lain-lain", "laman lain": "Laman web lain", terus: "Terus atau tidak diketahui" };
  const ICON = { "Salin & buka app": "link", "Salin kod": "copy", "Buka link app": "link", "Buka butiran app": "eye", "Tonton di YouTube": "play", "Tonton di TikTok": "play", "Kongsi app": "share", "Kongsi laman": "share", "Profil YouTube": "@youtube", "Profil TikTok": "@tiktok", "YouTube": "@youtube", "TikTok": "@tiktok", "Telegram": "chat", "WhatsApp": "chat", "Pemilih app (atas)": "star", "Senarai app": "list", "Butang pada tiket": "copy", "Dalam butiran app": "eye", "Menu atas": "grid", "Carian Google dan lain-lain": "search", "Terus atau tidak diketahui": "link", "Android": "phone", "iPhone / iPad": "phone" };
  const mark = (k, d) => { const i = ICON[k] || d; return i[0] === "@" ? brand(i.slice(1)) : ic(i); };
  const vars = a => `--c:${IW.hex(a.color)};--ci:${IW.ink(a.color)}`;
  const byId = id => D.apps.find(x => x.id === id) || D.collections.flatMap(k => k.items).find(i => !i.app && i.id === id), appName = id => { const a = byId(id); return a ? a.name : id + " (dibuang)"; };
  let region; try { region = new Intl.DisplayNames(["ms"], { type: "region" }); } catch (e) {}
  const land = c => { try { return c && c !== "XX" && c !== "T1" ? region.of(c) : "Tidak diketahui"; } catch (e) { return c; } };
  const sum = (rows, key) => { const m = new Map(); rows.forEach(r => { const k = key(r); m.set(k, (m.get(k) || 0) + r.n); }); return [...m].sort((a, b) => b[1] - a[1]); };
  const bars = (title, icon, list, d) => { const mx = Math.max(1, ...list.map(x => x[1])); return `<section class="panel"><h2>${ic(icon)}${title}</h2>${list.slice(0, 8).map(([k, n]) => `<div class="hbar"><div>${mark(k, d)}<span>${esc(k)}</span><b>${num(n)}</b></div><i style="width:${n / mx * 100}%"></i></div>`).join("") || `<p class="soft">Belum ada data.</p>`}</section>`; };

  // Tajuk halaman: nama, jumlah, dan satu butang utama. Sama di semua bahagian.
  const top = (t, n, btn) => demo + `<div class="top"><h1>${t}${n ? `<small>${n}</small>` : ""}</h1>${btn || ""}</div>`;
  // Senarai panjang: 5 teratas dahulu
  const five = l => `<ol class="rank${l.length > 6 ? " pendek" : ""}">${l.join("")}</ol>${l.length > 6 ? `<button type="button" class="btn putih lagi" data-lagi>${ic("chev")}Tunjuk semua (${num(l.length)})</button>` : ""}`;
  main.addEventListener("click", e => { const b = e.target.closest("[data-lagi]"); if (b) { b.previousElementSibling.classList.remove("pendek"); b.remove(); } });
  /* Perlu tindakan: semua perkara yang menunggu admin, yang paling penting di atas */
  function todo() {
    const on = D.apps.filter(a => a.published), t = [], q = wait(D.questions), c = wait(D.requests), app = a => () => { go("apps"); edit(a); }, col = k => () => { part = "kol"; go("apps"); editKol(k); }, sv = a => a.name;
    on.filter(broken).forEach(a => t.push(["warn", `Link ${sv(a)} mungkin rosak`, app(a), 1]));
    on.filter(a => IW.failing(D.works[a.id])).forEach(a => t.push(["warn", `Kod ${sv(a)} mungkin gagal`, app(a), 1]));
    on.filter(a => IW.expired(a)).forEach(a => t.push(["warn", `Promosi ${sv(a)} sudah tamat`, app(a), 1]));
    const kad = (f, m, w) => D.collections.filter(k => k.published).forEach(k => k.items.filter(i => i.stat && f({ expires: i.until })).forEach(i => t.push([w ? "warn" : "clock", `Kadar ${look(i).name} ${m(i)}`, col(k), w])));
    kad(IW.expired, () => "sudah tamat", 1);
    if (q) t.push(["chat", `${num(q)} soalan belum dijawab`, () => { box = "soal"; go("asks"); }]);
    if (fresh()) t.push(["ring", `${num(fresh())} balasan story baru`, () => { sbox = "balas"; go("story"); }]);
    if (c) t.push(["bulb", `${num(c)} cadangan app menunggu semakan`, () => { box = "app"; go("asks"); }]);
    on.filter(a => IW.soon(a)).forEach(a => t.push(["clock", `Promosi ${sv(a)} ${IW.soon(a).toLowerCase()}`, app(a)])); kad(IW.soon, i => IW.soon({ expires: i.until }).toLowerCase());
    return t;
  }
  const todoBox = t => `<section class="panel todo"><h2>${ic(t.length ? "bell" : "check")}${t.length ? "Perlu tindakan" : "Semua beres"}${t.length ? `<i>${t.length}</i>` : ""}</h2>${t.length ? five(t.map(([i, m, , w], n) => `<li><button type="button" data-todo="${n}"${w ? ` class="w"` : ""}>${ic(i)}<span>${esc(m)}</span>${ic("chev")}</button></li>`)) : `<p class="soft small">Tiada promosi hampir tamat, link rosak atau soalan yang menunggu.</p>`}</section>`;
  let sview = "sum";
  async function stats() {
    if (!raw) main.innerHTML = demo + `<h1>Statistik</h1><p class="soft" style="margin-top:12px">Mengira statistik…</p>`;
    try { raw = await IW.stats(days); if (tab === "stats" && !$("#have")) drawStats(); } catch (e) { fail(e, stats); }
  }
  function drawStats() {
    const rows = raw.rows.filter(r => !src || r.source === src), clicks = rows.filter(r => r.action !== "view"), T = a => a.reduce((s, r) => s + r.n, 0);
    const total = T(clicks), only = a => T(clicks.filter(r => r.action === a || r.action === "both")), diff = raw.prev_clicks ? Math.round((total - raw.prev_clicks) / raw.prev_clicks * 100) : null;
    const per = days === 1 ? "hari ini" : days === 365 ? "setahun lepas" : days + " hari lepas";
    const ids = [...new Set(clicks.filter(r => r.app).map(r => r.app))].map(id => { const r = clicks.filter(x => x.app === id), g = a => T(r.filter(x => x.action === a)); return { id, d: g("detail"), c: g("copy") + g("both"), l: g("link") + g("both"), v: g("video_youtube") + g("video_tiktok"), t: T(r) }; }).sort((a, b) => b.t - a.t);
    const todos = todo(), none = `<div class="panel empty">${ic("chart")}<p>Belum ada klik dalam tempoh ini. Letak link laman anda dalam penerangan video dan bio TikTok, kemudian semak semula di sini.</p></div>`, any = raw.rows.length;
    const V = {
      sum: () => `${todoBox(todos)}
      <div class="total"><b>${num(total)}</b>jumlah klik ${per}${!src && diff !== null ? `<br><span class="diff">${diff ? ic(diff > 0 ? "up" : "down") : ""}${diff === 0 ? "Sama dengan tempoh lepas" : (diff > 0 ? "Naik " : "Turun ") + num(Math.abs(diff)) + "% dari tempoh lepas"}</span>` : ""}</div>
      <dl class="facts"><div>${ic("users")}<dd>${num(src ? T(rows.filter(r => r.action === "view")) : raw.visitors)}</dd><dt>${src ? "Lawatan" : "Pengunjung"}</dt></div><div>${ic("copy")}<dd>${num(only("copy"))}</dd><dt>Kod disalin</dt></div><div>${ic("link")}<dd>${num(only("link"))}</dd><dt>Link app dibuka</dt></div></dl>
      ${!any ? none : `${days > 1 ? `<section class="panel"><h2>${ic("chart")}Klik setiap ${days > 90 ? "minggu" : "hari"}</h2><div class="chart" id="ch"></div></section>` : ""}<p style="margin-top:14px"><button class="btn putih" id="csv">${ic("save")}Muat turun CSV</button></p>`}`,
      app: () => !any ? none : `<section class="panel"><h2>${ic("grid")}Klik mengikut app</h2>${ids.length ? five(ids.map(x => { const a = byId(x.id) || { name: x.id, color: "#B9CDD6" }; return `<li style="${vars(a)}">${IW.logo(a)}<div class="g"><b><span>${esc(appName(x.id))}</span><span>${num(x.t)}</span></b><div class="m"><span>${ic("eye")}${num(x.d)} lihat</span><span>${ic("copy")}${num(x.c)} salin</span><span>${ic("link")}${num(x.l)} link</span>${x.v ? `<span>${ic("play")}${num(x.v)} video</span>` : ""}</div></div></li>`; })) : `<p class="soft">Belum ada klik pada app.</p>`}</section>${kolPanel(rows)}`,
      vid: () => vidPanel(rows),
      who: () => !any ? none : `<div class="split">${bars("Datang dari mana", "globe", sum(clicks, r => SRC[r.source] || r.source || "Tidak diketahui"), "globe")}${bars("Peranti", "phone", sum(clicks, r => r.device || "Tidak diketahui"), "phone")}${IW.remote ? bars("Negara", "globe", sum(clicks, r => land(r.country)), "pin") : ""}
      ${bars("Butang yang diklik", "hand", sum(clicks, r => r.action === "share" && !r.app ? "Kongsi laman" : r.action === "detail" && !r.app ? "Buka koleksi" : ACT[r.action] || r.action), "link")}${bars("Kedudukan klik di laman", "pin", sum(clicks, r => placeOf(r.place) || "Lain-lain"), "grid")}</div>`
    };
    main.innerHTML = top("Statistik") + `<div class="seg four" role="group" aria-label="Jenis statistik">${[["sum", "Ringkasan"], ["app", "App"], ["vid", "Video"], ["who", "Pengunjung"]].map(([k, n]) => `<button data-v="${k}" aria-pressed="${k === sview}">${n}</button>`).join("")}</div>
      <div class="picks"><label class="pick">${ic("clock")}<select id="d" aria-label="Tempoh">${[[1, "Hari ini"], [7, "7 hari"], [30, "30 hari"], [90, "90 hari"], [365, "Setahun"]].map(([v, n]) => `<option value="${v}"${v === days ? " selected" : ""}>${n}</option>`).join("")}</select>${ic("chev")}</label>
      <label class="pick">${ic("pin")}<select id="s" aria-label="Sumber pengunjung"><option value="">Semua sumber</option>${Object.entries(SRC).map(([k, n]) => `<option value="${k}"${k === src ? " selected" : ""}>${n}</option>`).join("")}</select>${ic("chev")}</label></div>${V[sview]()}`;
    main.querySelector(".seg").onclick = e => { const b = e.target.closest("button"); if (b) { sview = b.dataset.v; drawStats(); } };
    $("#d").onchange = e => { days = +e.target.value; stats(); }; $("#s").onchange = e => { src = e.target.value; drawStats(); };
    main.querySelectorAll("[data-todo]").forEach(b => (b.onclick = () => todos[b.dataset.todo][2]()));
    if ($("#csv")) $("#csv").onclick = () => {
      const cell = v => { v = String(v ?? ""); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
      const t = [["Tarikh", "Tindakan", "App", "Kedudukan", "Sumber", "Peranti", "Negara", "Bilangan"], ...rows.map(r => [r.d, r.action === "view" ? "Lawatan" : ACT[r.action], r.app ? appName(r.app) : "", kolOf(r.place) ? "Koleksi: " + kolOf(r.place).title : placeOf(r.place) || "", SRC[r.source] || r.source, r.device, r.country, r.n])].map(r => r.map(cell).join(",")).join("\n");
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + t], { type: "text/csv" })); a.download = `statistik-imranwafi-${days}-hari.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5e3);
    };
    if ($("#vl")) $("#vl").onclick = () => vlinks();
    if ($("#ch")) chart($("#ch"), clicks);
  }
  /* ---------- Link video: klik mengikut video ---------- */
  const PLAT = { youtube: "YouTube", tiktok: "TikTok", lain: "Lain-lain" }, plat = k => k === "lain" ? ic("link") : brand(k), bare = u => u.replace(/^https?:\/\//, "");
  const linkOf = l => IW.short(l.app_id && byId(l.app_id), l.code);
  const per = (rows, l) => { const r = rows.filter(x => x.via === l.code), t = f => r.filter(f).reduce((s, x) => s + x.n, 0); return { l, v: t(x => x.action === "view"), c: t(x => x.action === "copy" || x.action === "both"), k: t(x => x.action === "link" || x.action === "both"), n: t(x => x.action !== "view") }; };
  const vrow = (x, act) => `<li><span class="pl">${plat(x.l.platform)}</span><div class="g"><b><span>${esc(x.l.title)}</span>${act ? "" : `<span>${num(x.n)}</span>`}</b><div class="m">${act ? `<span class="u">${esc(bare(linkOf(x.l))).replaceAll("/", "/<wbr>")}</span>` : `<span>${ic("users")}${num(x.v)} lawatan</span><span>${ic("copy")}${num(x.c)} salin</span><span>${ic("link")}${num(x.k)} link</span>`}</div></div>${act || ""}</li>`;
  // Dibuka = kad koleksi ditekan, atau orang masuk terus ke halaman koleksi. Selebihnya klik di dalam halaman itu.
  function kolPanel(rows) {
    if (!D.collections.length) return "";
    const l = D.collections.map(k => { const r = rows.filter(x => x.place === "k:" + k.id), t = f => r.filter(f).reduce((s, x) => s + x.n, 0); return { k, o: t(x => x.action === "view" || (x.action === "detail" && !x.app)), c: t(x => x.action === "copy" || x.action === "both"), u: t(x => x.action === "link" || x.action === "both"), v: t(x => /^video_/.test(x.action)) }; }).filter(x => x.k.published || x.o).sort((a, b) => b.o - a.o);
    return `<section class="panel"><h2>${ic("list")}Klik mengikut koleksi</h2>${five(l.map(x => `<li style="${vars({ color: x.k.color || "#007A86" })}"><span class="logo" aria-hidden="true">${esc(x.k.title[0])}</span><div class="g"><b><span>${esc(x.k.title)}</span><span>${num(x.o)} dibuka</span></b><div class="m"><span>${ic("copy")}${num(x.c)} salin</span><span>${ic("link")}${num(x.u)} link</span><span>${ic("play")}${num(x.v)} video</span></div></div></li>`))}</section>`;
  }
  function vidPanel(rows) {
    const l = D.vlinks.map(x => per(rows, x)).sort((a, b) => b.n - a.n);
    return `<section class="panel"><h2>${ic("play")}Klik mengikut video</h2>${l.length ? `${five(l.map(x => vrow(x)))}` : `<p class="soft">Beri setiap video link sendiri untuk tahu video mana yang bawa paling banyak klik.</p>`}<p style="margin-top:14px"><button class="btn" id="vl">${ic("link")}${l.length ? "Urus link video" : "Buat link video"}</button></p></section>`;
  }
  const copyTo = (t, m) => navigator.clipboard.writeText(t).then(() => toast(m || "Link disalin"), () => toast("Tekan lama link untuk salin", true));
  function vlinks(preset) {
    enter("stats");
    let p = "tiktok", made = null; const apps = D.apps.filter(a => a.published);
    main.innerHTML = demo + `<div class="title"><button type="button" class="key biru" id="back" aria-label="Kembali ke statistik">${ic("back")}</button><h1>Link video</h1></div>
      <form id="f" class="panel" novalidate style="max-width:none"><h2>${ic("plus")}Buat link baru</h2>
        <div class="seg three" role="group" aria-label="Platform">${Object.entries(PLAT).map(([k, n]) => `<button type="button" data-k="${k}">${plat(k)}${n}</button>`).join("")}</div>
        <label style="margin-top:15px">App dalam video<span class="pick wide"><select name="app"><option value="">Semua app (laman utama)</option>${apps.map(a => `<option value="${esc(a.id)}"${a.id === preset ? " selected" : ""}>${esc(a.name)}</option>`).join("")}</select>${ic("chev")}</span></label>
        <label>Nama video<small>Untuk anda sahaja, penonton tidak nampak</small><input name="title" maxlength="90"></label><div id="sug"></div>
        <p class="err" role="alert" style="margin-top:10px"></p><button class="btn" style="width:100%;margin-top:12px">${ic("link")}Buat link</button></form>
      <section class="panel" id="have"></section>`;
    const f = $("#f"), sug = () => {
      const a = byId(f.app.value), used = new Set(D.vlinks.map(l => l.title)), v = p === "youtube" && a && a.vids ? a.vids.data.filter(x => !used.has(x.t)).slice(0, 4) : [];
      $("#sug").innerHTML = v.length ? `<p class="soft small" style="margin:12px 0 6px">Atau pilih video terbaru</p>${v.map(x => `<button type="button" class="vsug" data-v="${esc(x.t)}">${ic("play")}<span>${esc(x.t)}</span></button>`).join("")}` : "";
      main.querySelectorAll("[data-k]").forEach(b => b.setAttribute("aria-pressed", b.dataset.k === p));
    };
    const have = () => { $("#have").innerHTML = `<h2>${ic("list")}Link anda</h2>` + (D.vlinks.length ? `<ol class="rank">${D.vlinks.map(l => vrow({ l }, `<span class="act"><button class="key biru" data-c="${l.id}" aria-label="Salin link ${esc(l.title)}">${ic("copy")}</button><button class="ico merah" data-del="${l.id}" aria-label="Buang link ${esc(l.title)}">${ic("trash")}</button></span>`).replace("<li>", l.id === made ? `<li class="new">` : "<li>")).join("")}</ol>` : `<p class="soft">Belum ada link video.</p>`); };
    sug(); have(); scrollTo(0, 0);
    $("#back").onclick = back; f.app.onchange = sug;
    f.onclick = e => { const k = e.target.closest("[data-k]"), v = e.target.closest("[data-v]"); if (k) { p = k.dataset.k; sug(); } if (v) { f.elements.title.value = v.dataset.v; f.elements.title.focus({ preventScroll: true }); } };
    f.onsubmit = async e => {
      e.preventDefault(); const t = f.elements.title.value.trim(), err = f.querySelector(".err"); err.textContent = ""; if (!t) { err.textContent = "Isi nama video."; return f.elements.title.focus(); }
      try { const l = await IW.addLink({ app_id: f.app.value || null, platform: p, title: t }); D.vlinks.unshift(l); made = l.id; f.elements.title.value = ""; sug(); have(); $("#have").scrollIntoView({ behavior: "smooth", block: "start" }); copyTo(linkOf(l), "Link siap dan disalin"); } catch (x) { err.textContent = x.message; }
    };
    $("#have").onclick = async e => {
      const b = e.target.closest("button"); if (!b) return; const l = D.vlinks.find(x => x.id === +(b.dataset.c || b.dataset.del));
      if (b.dataset.c) return copyTo(linkOf(l));
      if (!await ask(`Buang link untuk “${l.title}”? Link itu masih membuka app, tetapi klik barunya tidak lagi dikira untuk video ini.`, "Buang link")) return;
      try { await IW.removeLink(l.id); D.vlinks = D.vlinks.filter(x => x !== l); have(); toast("Link dibuang"); } catch (x) { toast(x.message, true); }
    };
  }

  function chart(el, clicks) {
    const m = {}; clicks.forEach(r => (m[r.d] = (m[r.d] || 0) + r.n));
    let pts = IW.lastDays(days).map(d => ({ d, n: m[d] || 0 }));
    if (days > 90) { const w = []; while (pts.length) { const c = pts.splice(-7); w.unshift({ d: c[0].d, n: c.reduce((s, x) => s + x.n, 0) }); } pts = w; }
    const W = el.clientWidth, H = 180, b = 24, mx = Math.max(1, ...pts.map(p => p.n)), step = W / pts.length, bw = Math.max(1.5, Math.min(26, step - 2)), h = n => n / mx * (H - b - 22);
    const f = d => new Date(d + "T00:00:00").toLocaleDateString("ms-MY", { day: "numeric", month: "short" }), pk = pts.reduce((a, p, i) => p.n > pts[a].n ? i : a, 0);
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Klik paling tinggi ${mx} pada ${f(pts[pk].d)}"><rect x="0" y="${H - b}" width="${W}" height="1" fill="#D8E5EA"/>${pts.map((p, i) => {
      const x = i * step + (step - bw) / 2, y = H - b - h(p.n), r = Math.min(4, bw / 2, h(p.n));
      return `<g data-i="${i}">${p.n ? `<path class="bar1" d="M${x} ${H - b}V${y + r}Q${x} ${y} ${x + r} ${y}H${x + bw - r}Q${x + bw} ${y} ${x + bw} ${y + r}V${H - b}Z"/>` : ""}<rect class="hit" x="${i * step}" y="0" width="${step}" height="${H}"/></g>`; }).join("")}
      ${pts[pk].n ? `<text x="${Math.min(W - 14, Math.max(14, pk * step + step / 2))}" y="${H - b - h(mx) - 6}" text-anchor="middle">${num(mx)}</text>` : ""}<text x="0" y="${H - 4}">${f(pts[0].d)}</text><text x="${W}" y="${H - 4}" text-anchor="end">${f(pts[pts.length - 1].d)}</text></svg>`;
    const tip = document.createElement("div"); tip.className = "tip"; tip.hidden = true; el.append(tip);
    const on = e => { const g = e.target.closest("g[data-i]"); if (!g) return; const i = +g.dataset.i; tip.hidden = false; tip.textContent = `${f(pts[i].d)}: ${num(pts[i].n)} klik`; tip.style.left = Math.min(W - 62, Math.max(62, i * step + step / 2)) + "px"; };
    el.onpointermove = on; el.onpointerdown = on; el.onpointerleave = () => (tip.hidden = true);
  }

  /* ---------- App ---------- */
  // App yang disembunyikan sentiasa di bawah. Nombor susunan asal kekal, jadi ia kembali ke tempatnya bila ditunjukkan.
  const settle = () => (D.apps = [...D.apps].sort((a, b) => !!b.published - !!a.published || (a.sort ?? 0) - (b.sort ?? 0)));
  // Kadar dalam koleksi yang sudah tamat, dan yang tamat dalam 7 hari
  const due = k => [k.items.filter(i => i.stat && IW.expired({ expires: i.until })).length, k.items.filter(i => i.stat && IW.soon({ expires: i.until })).length];
  let part = "apps"; const parts = () => `<div class="seg two2 parts" role="group" aria-label="Bahagian app"><button data-part="apps" aria-pressed="${part === "apps"}">Semua app</button><button data-part="kol" aria-pressed="${part === "kol"}">Koleksi${D.collections.some(k => k.published && due(k)[0]) ? `<i class="titik" role="img" aria-label="Ada kadar yang sudah tamat"></i>` : ""}</button></div>`;
  main.addEventListener("click", e => { const b = e.target.closest("[data-part]"); if (b && b.dataset.part !== part) { part = b.dataset.part; sorting = false; apps(); } });
  function apps() {
    holding = false; settle(); if (part === "kol") return kols();
    const bad = D.apps.filter(broken), done = Object.values(D.links).map(k => Date.parse(k.checked_at)).filter(Boolean), when = done.length ? new Date(Math.max(...done)).toLocaleString("ms-MY", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : "";
    const tidy = `<div class="health${bad.length ? " bad" : done.length ? "" : " belum"}">${ic(bad.length ? "warn" : done.length ? "check" : "info")}<span><b>${bad.length ? bad.length + " link mungkin rosak" : done.length ? "Tiada link rosak dijumpai" : "Link belum disemak"}</b><small>${when ? "Disemak " + when : ""}</small></span><button class="btn putih" id="chk">${ic("link")}Semak</button></div>`;
    main.innerHTML = top("App", D.apps.length + " app", `<button class="btn" id="new">${ic("plus")}Tambah app</button>`) + (sorting ? "" : parts() + tidy) + `
      <div class="tools"><label class="find">${ic("search")}<input id="q" type="search" placeholder="Cari app" aria-label="Cari app" value="${esc(find)}"${sorting ? " disabled" : ""}></label><button class="btn ${sorting ? "hijau" : "putih"}" id="sort">${ic(sorting ? "check" : "sort")}${sorting ? "Siap" : "Susun"}</button></div>${sorting ? "" : `<p class="hint">${ic("hand")}<span>Tekan app untuk edit. Tekan lama untuk seret atau buang.</span></p>`}<ul class="list"></ul>`;
    const rows = () => {
      let cut = false; const off = D.apps.filter(a => !a.published).length;
      main.querySelector(".list").innerHTML = D.apps.map((a, i) => { if (!sorting && find && !(a.name + " " + a.category + " " + a.code).toLowerCase().includes(find.toLowerCase())) return ""; const n = esc(a.name), first = !a.published && !cut; if (first) cut = true;
        const k = broken(a), w = D.works[a.id], tags = [k && ["warn", k.note, 1], IW.failing(w) && ["warn", "Kod mungkin gagal (" + w.no14 + " tidak berjaya)", 1], IW.soon(a) && ["clock", IW.soon(a), 1], a.featured && ["star", "Kad utama"], IW.expired(a) && ["info", "Promosi tamat"], w && +w.yes > 0 && !IW.failing(w) && ["check", w.yes + " berjaya"], a.vids ? ["play", a.vids.total + " video"] : a.playlist && ["play", "Playlist sedang dibaca"]].filter(Boolean);
        return `<li data-i="${i}" class="${a.published ? "" : "off"}${first ? " first" : ""}"${first ? ` data-h="Disembunyikan (${off})"` : ""} style="${vars(a)}">${IW.logo(a)}<button class="t" data-e="${i}"><b>${n}</b><span>${esc(a.code || a.reward || "Tiada kod")}</span>${tags.length ? `<span class="tags">${tags.map(([k, t, w]) => `<em${w ? ` class="w"` : ""}>${ic(k)}${esc(t)}</em>`).join("")}</span>` : ""}</button><span class="act">${sorting
          ? `<button class="ico ungu" data-u="${i}" aria-label="Naikkan ${n}"${i && D.apps[i - 1].published === a.published ? "" : " disabled"}>${ic("up")}</button><button class="ico ungu" data-n="${i}" aria-label="Turunkan ${n}"${i < D.apps.length - 1 && D.apps[i + 1].published === a.published ? "" : " disabled"}>${ic("down")}</button>`
          : `<button class="suis" role="switch" aria-checked="${!!a.published}" data-p="${i}" aria-label="Tunjuk ${n} di laman"></button><button class="kill" data-x="${i}" aria-label="Buang ${n}">${ic("x")}</button>`}</span></li>`; }).join("")
        || `<li style="--c:#fff;border:0" class="empty">${ic("search")}<span>${D.apps.length ? "Tiada app yang sepadan." : "Belum ada app. Tekan “Tambah app” untuk mula."}</span></li>`;
    };
    rows();
    $("#new").onclick = () => edit(null); $("#q").oninput = e => { find = e.target.value.trim(); rows(); };
    if ($("#chk")) $("#chk").onclick = async e => {
      const b = e.currentTarget; b.disabled = true; b.innerHTML = "Menyemak…";
      try { D.links = await IW.checkLinks(); if (tab === "apps") apps(); toast("Semakan link siap"); } catch (x) { toast(x.message, true); if (tab === "apps") apps(); }
    };
    // Tekan lama: setiap app tunjuk pangkah. Hanya kelas yang bertukar, supaya app di bawah jari tidak hilang.
    const hold = on => { holding = on; main.querySelector(".list").classList.toggle("holding", on); const b = $("#sort"); b.className = "btn " + (on ? "hijau" : "putih"); b.innerHTML = ic(on ? "check" : "sort") + (on ? "Siap" : "Susun"); main.querySelector(".hint span").textContent = on ? "Seret untuk susun, atau tekan pangkah." : "Tekan app untuk edit. Tekan lama untuk seret atau buang."; };
    $("#sort").onclick = () => { if (holding) return hold(false); sorting = !sorting; find = ""; apps(); };
    drag(main.querySelector(".list"), () => !sorting, () => { if (!holding) hold(true); return !find; }, async (from, to) => {
      const old = D.apps, n = [...old]; const m = n.splice(from, 1)[0]; n.splice(to, 0, m); n.sort((a, b) => !!b.published - !!a.published); n.forEach((a, k) => (a.sort = k)); D.apps = n; rows();
      try { await IW.reorder(n); toast(m.published ? m.name + " kini di tempat " + (n.indexOf(m) + 1) : m.name + " masih disembunyikan"); } catch (x) { D.apps = old; old.forEach((a, k) => (a.sort = k)); rows(); toast(x.message, true); }
    });
    main.querySelector(".list").onclick = async e => {
      if (dragged) return;
      const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
      if (d.x) {
        const a = D.apps[d.x]; if (!await ask(`Buang ${a.name}? App ini akan hilang dari laman dan tidak boleh dikembalikan.`, "Buang app")) return;
        try { await IW.removeApp(a.id); D.apps = D.apps.filter(x => x !== a); if (tab !== "apps" || !main.querySelector(".list")) return; rows(); main.querySelector("h1 small").textContent = D.apps.length + " app"; toast(a.name + " dibuang"); } catch (x) { toast(x.message, true); } return;
      }
      if (holding) return hold(false);
      if (d.e) { if (!sorting) edit(D.apps[d.e]); return; }
      if (d.p) {
        const a = D.apps[d.p]; a.published = !a.published; settle(); rows();
        try { await IW.saveApp(a); toast(a.published ? a.name + " ditunjukkan" : a.name + " disembunyikan"); } catch (x) { a.published = !a.published; settle(); rows(); toast(x.message, true); } return;
      }
      const i = +(d.u ?? d.n), j = d.u ? i - 1 : i + 1, old = D.apps, n = [...old]; [n[i], n[j]] = [n[j], n[i]]; n.forEach((a, k) => (a.sort = k));
      D.apps = n; rows(); try { await IW.reorder(n); } catch (x) { D.apps = old; rows(); toast(x.message, true); }
    };
  }
  /* Tekan lama untuk angkat, seret, lepas. Senarai menatal sendiri bila jari hampir ke tepi. */
  let dragged = false;
  function drag(ul, can, held, done) {
    let timer = 0, d = null, sx = 0, sy = 0, y = 0;
    const off = () => { clearTimeout(timer); timer = 0; }, page = () => y + scrollY;
    function lift(li) {
      timer = 0; dragged = true; if (!held()) { if (navigator.vibrate) navigator.vibrate(18); return; }
      const L = [...ul.children], r = L.map(x => { const b = x.getBoundingClientRect(); return { top: b.top + scrollY, h: b.height }; }), i = L.indexOf(li);
      d = { li, L, r, i, to: i, from: page(), gap: L.length > 1 ? r[1].top - r[0].top - r[0].h : 0 }; dragged = true;
      ul.classList.add("moving"); li.classList.add("lift"); if (navigator.vibrate) navigator.vibrate(18); d.raf = requestAnimationFrame(step);
    }
    function step() {
      if (!d) return; const top = 80 - y, bot = y - (innerHeight - 150);
      if (top > 0) scrollBy(0, -Math.min(16, top / 5 + 1)); else if (bot > 0) scrollBy(0, Math.min(16, bot / 5 + 1));
      const { r, i, L, gap } = d, dy = Math.max(r[0].top - r[i].top - 12, Math.min(r.at(-1).top + r.at(-1).h - r[i].top - r[i].h + 12, page() - d.from)), up = r[i].top + dy, low = up + r[i].h;
      let to = i; r.forEach((q, k) => { const c = q.top + q.h / 2; if (k < i && up < c) to = Math.min(to, k); if (k > i && low > c) to = Math.max(to, k); });
      if (to !== d.to) { d.to = to; L.forEach((x, k) => { if (k !== i) x.style.transform = k > i && k <= to ? `translateY(${-r[i].h - gap}px)` : k < i && k >= to ? `translateY(${r[i].h + gap}px)` : ""; }); }
      d.li.style.transform = `translateY(${dy}px) scale(1.03)`; d.raf = requestAnimationFrame(step);
    }
    function drop(ok) {
      off(); if (!d) { if (dragged) setTimeout(() => { if (!d) dragged = false; }, 60); return; } const { li, i, to, r } = d; cancelAnimationFrame(d.raf); d = null;
      const t = ok ? to : i, dest = t > i ? r[t].top + r[t].h - r[i].h - r[i].top : r[t].top - r[i].top;
      li.classList.add("land"); li.style.transform = `translateY(${dest}px)`;
      setTimeout(() => { ul.classList.remove("moving"); if (t !== i) done(i, t); else [...ul.children].forEach(x => { x.style.transform = ""; x.classList.remove("lift", "land"); }); dragged = false; }, 170);
    }
    ul.addEventListener("pointerdown", e => { const li = e.target.closest("li[data-i]"); if (!li || !can() || d || dragged || e.button || e.target.closest(".act")) return; sx = e.clientX; sy = y = e.clientY; off(); timer = setTimeout(() => lift(li), holding ? 200 : 380); });
    const move = e => { y = e.clientY; if (timer && !d && Math.hypot(e.clientX - sx, y - sy) > 9) off(); };
    if (drag.end) drag.end(); const up = () => drop(true), no = () => drop(false);
    addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", no);
    drag.end = () => { off(); removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", no); };
    ul.addEventListener("touchmove", e => { if (d) e.preventDefault(); }, { passive: false });
    ul.addEventListener("contextmenu", e => e.preventDefault()); ul.addEventListener("dragstart", e => e.preventDefault());
  }
  /* Pemilih warna sendiri, ganti tetingkap warna telefon: palet siap, atau laras dengan jari. 10 lajur warna x 7 baris, dari cerah ke gelap. */
  const PALET = "FED2CDFFD4BCFCF0B2D9E5B1BFEBC4A9EEE4B8E6FECEDFFDE0D8FFFDCFE3FFA098FFA571FEDC52B5CA4E73D8851ADAC960CBFF9BBEFDC3B0FDFE99CAFF645FF4750DF8C21896AB0503BE4D0CB6A806ACE7689CFDA884FEFF4FB2EE0B2AC75E08D9A00F798A00069A3E0B94880C8BBB3075FE904FFEE00794B1061C93440694690058650007712C026D6406668A024DD66C2DC9A7016D6E000C5B2700583D01353D0101451704413C003E56032E84411B7B680042FFFFFFE8EEF1CED8DEACB9C28695A06474804857632E3B4618222C000000".match(/.{6}/g).map(x => "#" + x.toLowerCase()), NAMA = ["Merah", "Oren", "Kuning", "Hijau limau", "Hijau", "Teal", "Biru langit", "Biru", "Ungu", "Merah jambu"], TONA = ["sangat cerah", "cerah", "terang", "pekat", "gelap", "sangat gelap"];
  const hsv = x => { const [r, g, b] = [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16) / 255), hi = Math.max(r, g, b), d = hi - Math.min(r, g, b); return [!d ? 0 : 60 * (hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4), hi ? d / hi : 0, hi]; };
  const unhsv = ([h, s, v]) => "#" + [5, 3, 1].map(n => { const k = (n + h / 60) % 6; return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))).toString(16).padStart(2, "0"); }).join("");
  const warna = (label, c) => `<div class="lab">${label}<input type="hidden" name="color" value="${c}"><button type="button" class="wbtn" aria-haspopup="dialog"><i style="background:${c}"></i><span>${c.toUpperCase()}</span>${ic("chev")}</button></div>`;
  // look(c) pulangkan kad contoh, sug ialah senarai warna cadangan
  function pickColor(f, { look, sug = [], sugName }) {
    const inp = f.elements.color, btn = f.querySelector(".wbtn"), d = document.createElement("dialog"); d.id = "kd"; d.className = "wp"; d.setAttribute("aria-label", "Pilih warna");
    let c = inp.value.toLowerCase(), [h, s, v] = hsv(c); sug = [...new Set(sug.map(x => x.toLowerCase()))];
    const cell = (x, n) => `<button type="button" data-c="${x}" style="--c:${x};--ci:${IW.ink(x)}" aria-label="${n}">${ic("check")}</button>`;
    d.innerHTML = `<form novalidate><div class="title"><h2>Pilih warna</h2><button type="button" class="ico kelabu" data-close aria-label="Tutup">${ic("x")}</button></div><div class="wlook" aria-hidden="true"></div>
      <div class="wtab" role="group" aria-label="Cara pilih"><button type="button" data-w="0">Palet</button><button type="button" data-w="1">Laras sendiri</button></div>
      <div class="wpane">${sug.length ? `<p>${sugName}</p><div class="wsug">${sug.map(x => cell(x, "Guna warna " + x)).join("")}</div>` : ""}<div class="wgrid">${PALET.map((x, i) => cell(x, i < 60 ? NAMA[i % 10] + " " + TONA[i / 10 | 0] : i === 60 ? "Putih" : i === 69 ? "Hitam" : "Kelabu " + (i - 60))).join("")}</div></div>
      <div class="wpane"><div class="wsv" tabindex="0" role="slider" aria-label="Kepekatan dan kecerahan. Guna anak panah."><i></i></div><input type="range" class="whue" min="0" max="359" aria-label="Warna"></div>
      <label class="whex">Kod warna<span><i></i><input value="" maxlength="7" autocapitalize="characters" autocorrect="off" autocomplete="off" spellcheck="false" aria-label="Kod warna, contohnya #EB0029"></span></label>
      <div class="row"><button class="btn hijau">${ic("check")}Guna warna ini</button><button type="button" class="btn kelabu" data-close>Batal</button></div></form>`;
    document.body.append(d); const q = x => d.querySelector(x), sv = q(".wsv"), hue = q(".whue"), hex = q(".whex input");
    const paint = from => {
      q(".wlook").innerHTML = look(c); q(".whex i").style.background = c; if (from !== "hex") { hex.value = c.toUpperCase(); hex.removeAttribute("aria-invalid"); }
      sv.style.setProperty("--h", `hsl(${h} 100% 50%)`); sv.firstChild.style.cssText = `left:${s * 100}%;top:${(1 - v) * 100}%;background:${c}`; sv.setAttribute("aria-valuenow", Math.round(v * 100)); sv.setAttribute("aria-valuetext", `Pekat ${Math.round(s * 100)}, cerah ${Math.round(v * 100)}`); if (from !== "hue") hue.value = Math.round(h) % 360;
      d.querySelectorAll("[data-c]").forEach(b => b.setAttribute("aria-pressed", b.dataset.c === c));
    };
    const set = (x, from) => { c = x; const n = hsv(x); if (n[1] && n[2]) h = n[0]; [, s, v] = n; paint(from); }, mix = from => { c = unhsv([h, s, v]); paint(from); };
    const tab = n => { d.querySelectorAll("[data-w]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.w === n)); d.querySelectorAll(".wpane").forEach((p, i) => p.classList.toggle("off", i !== n)); };
    const drag2 = e => { const r = sv.getBoundingClientRect(), k = x => Math.max(0, Math.min(1, x)); s = k((e.clientX - r.left) / r.width); v = 1 - k((e.clientY - r.top) / r.height); mix(); };
    sv.onpointerdown = e => { sv.setPointerCapture(e.pointerId); sv.focus({ preventScroll: true }); drag2(e); e.preventDefault(); }; sv.onpointermove = e => { if (sv.hasPointerCapture(e.pointerId)) drag2(e); };
    sv.onkeydown = e => { const m = { ArrowLeft: [-.02, 0], ArrowRight: [.02, 0], ArrowUp: [0, .02], ArrowDown: [0, -.02] }[e.key]; if (!m) return; e.preventDefault(); s = Math.max(0, Math.min(1, s + m[0])); v = Math.max(0, Math.min(1, v + m[1])); mix(); };
    hue.oninput = () => { h = +hue.value; if (s < .05) s = .8; if (v < .1) v = .8; mix("hue"); };
    hex.oninput = () => { const m = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(hex.value.trim()); hex.setAttribute("aria-invalid", !m); if (m) set("#" + (m[1].length === 3 ? m[1].replace(/./g, "$&$&") : m[1]).toLowerCase(), "hex"); };
    d.onclick = e => { const b = e.target.closest("button"); if (e.target === d || (b && "close" in b.dataset)) return d.close(); if (b && b.dataset.w) tab(+b.dataset.w); else if (b && b.dataset.c) set(b.dataset.c); };
    d.onclose = () => { d.remove(); btn.focus({ preventScroll: true }); };
    d.querySelector("form").onsubmit = e => { e.preventDefault(); e.stopPropagation(); if (hex.getAttribute("aria-invalid") === "true") return hex.focus(); inp.value = c; inp.dispatchEvent(new Event("input", { bubbles: true })); d.close(); };
    tab(PALET.includes(c) || sug.includes(c) ? 0 : sug.length ? 0 : 1); paint(); d.showModal(); d.scrollTop = 0;
  }
  const swatch = f => { const c = f.elements.color.value, b = f.querySelector(".wbtn"); b.querySelector("i").style.background = c; b.querySelector("span").textContent = c.toUpperCase(); };
  /* Tiga warna paling kuat dalam logo: kumpul piksel mengikut warna, warna terang dan pekat diberi berat lebih */
  async function hues(src) {
    try {
      const im = new Image(); im.src = src; await im.decode(); const N = 64, c = document.createElement("canvas"); c.width = c.height = N; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0, N, N);
      const p = x.getImageData(0, 0, N, N).data, m = new Map(); let seen = 0;
      for (let i = 0; i < p.length; i += 4) {
        const r = p[i], g = p[i + 1], b = p[i + 2]; if (p[i + 3] < 200) continue; seen++;
        const hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo; if (lo > 225) continue;
        const h = !d ? 0 : hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4;
        const k = d < 26 ? "n" + (hi >> 6) : Math.round(h * 4) % 24 + "/" + (hi >> 6), w = d < 26 ? (hi < 90 ? .35 : .04) : .25 + d / 255, z = .02 + (d / 255) ** 3;
        const q = m.get(k) || [0, 0, 0, 0, 0]; q[0] += r * z; q[1] += g * z; q[2] += b * z; q[3] += w; q[4] += z; m.set(k, q);
      }
      const out = []; for (const q of [...m.values()].sort((a, b) => b[3] - a[3])) {
        if (q[3] < seen * .012 || out.length === 3) break; const v = q.slice(0, 3).map(z => Math.round(z / q[4]));
        if (out.every(o => Math.hypot(...o.map((z, i) => z - v[i])) > 70)) out.push(v);
      }
      return out.map(v => "#" + v.map(z => z.toString(16).padStart(2, "0")).join(""));
    } catch (e) { return []; }
  }
  // Logo dari link app. Link kedai didahulukan; link lain diikut oleh pelayan sehingga sampai ke kedai.
  async function logoFrom(...links) {
    const l = links.map(x => x.trim()).filter(Boolean).map(x => (/^[a-z][a-z0-9+.-]*:/i.test(x) ? x : "https://" + x)).filter(x => IW.url(x)).sort((a, b) => !!IW.store(b) - !!IW.store(a));
    if (!l.length) throw new Error("Isi link App Store atau Google Play dahulu.");
    let err; for (const u of l) try { const r = await IW.appLogo(u); return { from: r.from, icon: await logoOf(r.image) }; } catch (x) { err = err || (x instanceof TypeError ? new Error("Tiada sambungan. Semak internet anda.") : x); }
    throw err;
  }
  const logoNote = a => { const k = (D.icons || {})[a.id], at = k && new Date(k.checked_at).toLocaleString("ms-MY", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }); return !k ? "Disemak dari kedai app setiap pagi" : k.state === "ok" ? "Disemak " + at : k.note + ", " + at; };
  /* Kategori: pilih dari senarai, atau taip yang baru. Ejaan yang sama tetapi berlainan huruf besar dikira satu. */
  const KAT = ["Bank", "Crypto", "E-wallet", "Insurans", "Jana duit", "Makan & beli", "Pelaburan", "Simpanan", "Travel"], low = x => x.trim().replace(/\s+/g, " ").toLowerCase();
  const kats = () => { const m = new Map(); for (const x of [...D.apps.filter(a => a.category).map(a => [a.category.trim(), a.published ? 2 : 1]), ...KAT.map(k => [k, 0])]) { const g = m.get(low(x[0])) || new Map(); g.set(x[0], (g.get(x[0]) || 0) + x[1]); m.set(low(x[0]), g); } return [...m.values()].map(g => [...g].sort((a, b) => b[1] - a[1])[0][0]).sort((a, b) => a.localeCompare(b, "ms")); };
  const katBox = c => { const l = kats(), on = l.find(x => low(x) === low(c || "")); return `<div class="lab kat">Kategori<small>Pilih, atau tambah yang baru</small><input type="hidden" name="category" value="${esc(c || "")}"><span class="pick wide"><select id="kat" aria-label="Kategori"><option value="">Pilih kategori</option>${l.map(x => `<option${x === on ? " selected" : ""}>${esc(x)}</option>`).join("")}<option value="*">+ Kategori baru</option></select>${ic("chev")}</span><input id="katb" maxlength="24" placeholder="Nama kategori baru" aria-label="Nama kategori baru" hidden></div>`; };
  const katOn = f => { const s = f.querySelector("#kat"), n = f.querySelector("#katb"), h = f.elements.category; s.oninput = () => { const b = s.value === "*"; n.hidden = !b; h.value = b ? "" : s.value; if (b) { n.value = ""; n.focus(); } }; n.oninput = () => { h.value = kats().find(x => low(x) === low(n.value)) || n.value.trim(); }; };
  // Medan tarikh dengan butang kosongkan, kerana pemilih tarikh sesetengah telefon tiada butang itu
  const tarikh = (n, v) => `<span class="dx"><input name="${n}" type="date" value="${v}"><button type="button" class="btn putih"${v ? "" : " hidden"}>${ic("x")}Kosongkan</button></span>`;
  for (const t of ["input", "change"]) document.addEventListener(t, e => { const d = e.target.closest && e.target.closest(".dx"); if (d) d.querySelector("button").hidden = !d.firstElementChild.value; });
  document.addEventListener("click", e => { const b = e.target.closest(".dx button"); if (!b) return; e.preventDefault(); const i = b.previousElementSibling; i.value = ""; i.dispatchEvent(new Event("input", { bubbles: true })); i.focus({ preventScroll: true }); });
  // Logo dikecilkan kepada 160px segi empat sama
  async function logoOf(file) {
    const u = typeof file === "string" ? file : URL.createObjectURL(file), im = new Image(); im.src = u; await im.decode();
    const c = document.createElement("canvas"); c.width = c.height = 160; const x = c.getContext("2d"), s = Math.min(im.naturalWidth, im.naturalHeight);
    x.imageSmoothingQuality = "high"; x.drawImage(im, (im.naturalWidth - s) / 2, (im.naturalHeight - s) / 2, s, s, 0, 0, 160, 160); URL.revokeObjectURL(u);
    const d = c.toDataURL("image/webp", .88); return d.startsWith("data:image/webp") ? d : c.toDataURL("image/png");
  }

  /* ---------- Koleksi: senarai app mengikut fungsi ---------- */
  const look = i => (i.app ? D.apps.find(a => a.id === i.app) || { name: "App dibuang", color: "#B9CDD6", gone: true } : i);
  function kols() {
    main.innerHTML = top("App", D.collections.length + " koleksi", `<button class="btn" id="new">${ic("plus")}Koleksi baru</button>`) + parts() + `<p class="hint">${ic("info")}<span>Tekan koleksi untuk edit. Setiap satu ada halaman sendiri, contohnya ${esc(bare(IW.home))}/tabung.</span></p><ul class="list klist"></ul>`;
    const rows = () => { main.querySelector(".klist").innerHTML = D.collections.map((k, i) => { const l = k.items.map(look), [x, y] = due(k); return `<li class="${k.published ? "" : "off"}" style="--c:${IW.hex(k.color || TEMA[0])}"><button class="t" data-e="${i}"><b>${esc(k.title)}</b><span>/${esc(k.slug)}, ${l.length} app${k.published ? "" : ", disembunyikan"}</span><span class="logos">${l.slice(0, 7).map(a => `<i style="${vars(a)}">${IW.logo(a)}</i>`).join("")}</span>${x || y ? `<span class="tags">${x ? `<em class="w">${ic("warn")}${x} kadar sudah tamat</em>` : ""}${y ? `<em>${ic("clock")}${y} kadar hampir tamat</em>` : ""}</span>` : ""}</button><span class="act"><button class="suis" role="switch" aria-checked="${!!k.published}" data-p="${i}" aria-label="Tunjuk ${esc(k.title)} di laman"></button></span></li>`; }).join("") || `<li class="empty">${ic("list")}<span>Belum ada koleksi. Tekan “Koleksi baru” untuk mula.</span></li>`; };
    rows(); $("#new").onclick = () => editKol(null);
    main.querySelector(".klist").onclick = async e => {
      const b = e.target.closest("button"); if (!b) return; const k = D.collections[b.dataset.e ?? b.dataset.p]; if (b.dataset.e) return editKol(k);
      if (!k.published && !k.items.length) return toast("Tambah app dahulu", true);
      k.published = !k.published; rows(); try { await IW.saveCollections(D.collections); toast(k.published ? "Koleksi ditunjukkan" : "Koleksi disembunyikan"); } catch (x) { k.published = !k.published; rows(); toast(x.message, true); }
    };
  }
  const TEMA = ["#007A86", "#6A3FB5", "#E9AE2B", "#2B5FD9", "#C2356B", "#2E7D4F"];
  function editKol(kol) {
    enter("apps"); const k = JSON.parse(JSON.stringify(kol || { title: "", slug: "", intro: "", foot: "", color: TEMA.find(c => !D.collections.some(x => (x.color || TEMA[0]) === c)) || TEMA[0], published: true, items: [] })), v = n => esc(k[n] || ""); let own = !!kol;
    main.innerHTML = `<form id="f" novalidate><div class="title"><button type="button" class="key biru" id="back" aria-label="Kembali ke koleksi">${ic("back")}</button><h1>${kol ? "Edit koleksi" : "Koleksi baru"}</h1></div>
      <section class="panel"><h2>${ic("tag")}Maklumat koleksi</h2><label>Tajuk<small>Contohnya Bank yang ada fungsi tabung</small><input name="title" value="${v("title")}" maxlength="50"></label>
        <label>Alamat halaman<span class="addr"><i>${esc(bare(IW.home))}/</i><input name="slug" value="${v("slug")}" maxlength="40" placeholder="tabung" autocapitalize="off" autocorrect="off" spellcheck="false">${kol ? `<button type="button" class="key biru" id="cs" aria-label="Salin alamat halaman">${ic("copy")}</button>` : ""}</span></label>
        <label>Ayat pembuka<small>Satu ayat di bawah tajuk</small><input name="intro" value="${v("intro")}" maxlength="120"></label>
        <label>Nota di bawah senarai<small>Contohnya tarikh anda semak fungsi app</small><input name="foot" value="${v("foot")}" maxlength="140"></label></section>
      ${fold("eye", "Warna dan paparan", k.published ? "Ditunjuk di laman" : "Disembunyikan", `${warna("Warna kad", IW.hex(k.color || TEMA[0]))}<div id="shade"><div>${TEMA.map(c => `<button type="button" data-c="${c}" style="--c:${c}" aria-label="Guna warna ${c}">${ic("check")}</button>`).join("")}</div></div>
        <label class="sw" style="margin-top:8px!important">${ic("eye")}<span>Tunjuk di laman</span><input type="checkbox" role="switch" name="published"${k.published ? " checked" : ""}></label>`)}
      <div class="row kh"><h2>${ic("grid")}<span></span></h2><button type="button" class="btn" id="add">${ic("plus")}Tambah app</button></div><p class="hint">${ic("hand")}<span>Tekan lama app untuk seret.</span></p><ul class="list ilist"></ul>
      <div class="row vh"><h2>${ic("play")}<span></span></h2><button type="button" class="btn" id="addv">${ic("plus")}Pilih video</button></div><ul class="list kvl"></ul>
      ${kol ? `<p style="margin-top:16px"><button type="button" class="btn red" id="del">${ic("trash")}Buang koleksi</button></p>` : ""}<p class="err" role="alert" style="margin-top:12px"></p>
      <div class="save"><button class="btn hijau">${ic("check")}Simpan koleksi</button><button type="button" class="key teal" id="peek" aria-label="Preview koleksi ini">${ic("eye")}</button><button type="button" class="btn kelabu" id="cancel">Batal</button></div></form>`;
    scrollTo(0, 0); const f = $("#f"), err = f.querySelector(".err"), ul = main.querySelector(".ilist"), g = n => f.elements[n].value.trim();
    const rows = () => {
      main.querySelector(".kh h2 span").textContent = k.items.length + " app";
      ul.innerHTML = k.items.map((i, n) => { const a = look(i), t = [i.pick && ["star", "Pilihan Imran"], i.stat && IW.expired({ expires: i.until }) && ["warn", "Kadar tamat " + IW.date(i.until).replace(/\s*\d{4}$/, ""), 1], i.stat && IW.soon({ expires: i.until }) && ["clock", "Kadar: " + IW.soon({ expires: i.until }).toLowerCase(), 1], i.app && !a.gone && !a.published && ["eyeoff", "Tidak keluar, app disembunyikan", 1], a.gone && ["warn", "Tidak keluar, app sudah dibuang", 1], !i.note && ["info", "Belum ada penerangan", 1]].filter(Boolean);
        return `<li data-i="${n}" style="${vars(a)}">${IW.logo(a)}<button type="button" class="t" data-e="${n}"><b>${esc(a.name)}</b><span>${esc([i.tag, a.code].filter(Boolean).join(", ") || "Tiada kod")}</span>${t.length ? `<span class="tags">${t.map(([q, x, w]) => `<em${w ? ` class="w"` : ""}>${ic(q)}${esc(x)}</em>`).join("")}</span>` : ""}</button><span class="act"><button type="button" class="ico biru" data-e="${n}" aria-label="Edit ${esc(a.name)}">${ic("edit")}</button><button type="button" class="ico merah" data-x="${n}" aria-label="Keluarkan ${esc(a.name)}">${ic("trash")}</button></span></li>`; }).join("") || `<li class="empty">${ic("grid")}<span>Belum ada app dalam koleksi ini.</span></li>`;
    };
    rows(); drag(ul, () => true, () => true, (from, to) => { const m = k.items.splice(from, 1)[0]; k.items.splice(to, 0, m); sub.dirty = true; rows(); });
    ul.onclick = async e => { if (dragged) return; const b = e.target.closest("button"); if (!b) return; if (b.dataset.e) return itemForm(k, k.items[b.dataset.e], rows); const n = +b.dataset.x; if (await ask(`Keluarkan ${look(k.items[n]).name} dari koleksi ini?`, "Keluarkan")) { k.items.splice(n, 1); sub.dirty = true; rows(); } };
    $("#add").onclick = () => itemForm(k, null, rows);
    // Video berkaitan: dipilih daripada video dalam playlist app
    k.videos = k.videos || []; const vrow = () => { main.querySelector(".vh h2 span").textContent = k.videos.length ? k.videos.length + " video" : "Video berkaitan"; main.querySelector(".kvl").innerHTML = k.videos.map((x, n) => `<li><span class="t"><b>${esc(x.t)}</b><span>${esc(x.d || "")}</span></span><span class="act"><button type="button" class="ico merah" data-v="${n}" aria-label="Keluarkan ${esc(x.t)}">${ic("trash")}</button></span></li>`).join(""); };
    vrow(); main.querySelector(".kvl").onclick = e => { const b = e.target.closest("[data-v]"); if (b) { k.videos.splice(+b.dataset.v, 1); sub.dirty = true; vrow(); } };
    $("#addv").onclick = () => videoForm(k, vrow);
    const hue = () => { main.querySelectorAll("#shade [data-c]").forEach(b => b.setAttribute("aria-pressed", b.dataset.c.toLowerCase() === f.elements.color.value.toLowerCase())); swatch(f); }; hue();
    $("#shade").onclick = e => { const b = e.target.closest("[data-c]"); if (b) { f.elements.color.value = b.dataset.c.toLowerCase(); sub.dirty = true; hue(); } }; f.elements.color.addEventListener("input", hue);
    f.querySelector(".wbtn").onclick = () => pickColor(f, { sug: TEMA, sugName: "Warna koleksi", look: c => `<div class="wkol" style="--c:${c};--ci:${IW.ink(c)}"><b>${esc(g("title") || "Tajuk koleksi")}</b><span>${k.items.length} app${ic("chev")}</span></div>` });
    f.oninput = e => { if (!sub) return; sub.dirty = true; if (e.target.name === "slug") own = true; if (e.target.name === "title" && !own) f.elements.slug.value = e.target.value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\b(app|yang|ada|fungsi|untuk|dan)\b/g, " ").trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40); };
    const take = () => { for (const n of ["title", "slug", "intro", "foot", "color"]) k[n] = g(n); k.published = f.elements.published.checked; return k; };
    draft = () => ({ kol: JSON.parse(JSON.stringify({ ...take(), title: g("title") || "Tajuk koleksi" })) });
    if ($("#cs")) $("#cs").onclick = () => copyTo(IW.home + "/" + g("slug"));
    $("#peek").onclick = preview; $("#back").onclick = back; $("#cancel").onclick = () => { sub.dirty = false; back(); };
    if (kol) $("#del").onclick = async () => { if (!await ask(`Buang koleksi “${kol.title}”? App dalam “Semua app” tidak terjejas.`, "Buang koleksi")) return; try { await IW.removeCollection(kol.id); D.collections = D.collections.filter(x => x !== kol); go("apps"); toast("Koleksi dibuang"); } catch (x) { err.textContent = x.message; } };
    f.onsubmit = async e => {
      e.preventDefault(); take(); const bad = (n, m) => { err.textContent = m; f.elements[n].focus(); toast(m, true); }; k.slug = k.slug.toLowerCase().replace(/^\/+|\/+$/g, ""); f.elements.slug.value = k.slug;
      if (!k.title) return bad("title", "Isi tajuk koleksi.");
      if (!/^[a-z0-9][a-z0-9-]*$/.test(k.slug) || TAKEN.includes(k.slug) || IW.CODE.test(k.slug)) return bad("slug", "Alamat hanya boleh ada huruf kecil, nombor dan sempang.");
      if (D.apps.some(a => IW.slug(a) === k.slug || a.id === k.slug) || D.collections.some(x => x !== kol && x.slug === k.slug)) return bad("slug", "Alamat ini sudah digunakan.");
      if (k.published && !k.items.length) { err.textContent = "Tambah sekurang-kurangnya satu app, atau matikan “Tunjuk di laman”."; return toast("Belum ada app dalam koleksi", true); }
      const b = f.querySelector(".save .btn"); b.disabled = true; if (!k.id) k.id = "k" + Date.now().toString(36);
      const l = kol ? D.collections.map(x => (x === kol ? k : x)) : [...D.collections, k];
      try { await IW.saveCollections(l); D.collections = l; sub.dirty = false; go("apps"); toast("Koleksi disimpan"); } catch (x) { err.textContent = x.message; b.disabled = false; }
    };
  }
  async function videoForm(k, done) {
    const d = document.createElement("dialog"), on = new Map(k.videos.map(x => [x.id, x])), MAX = 8; d.id = "kd"; let all = null, q = "";
    d.innerHTML = `<form novalidate><div class="title"><h2>Pilih video</h2><button type="button" class="ico kelabu" data-close aria-label="Tutup">${ic("x")}</button></div><input type="search" placeholder="Cari tajuk video" aria-label="Cari tajuk video"><div class="vpick"><p>Memuatkan video…</p></div><p class="err" role="alert"></p><div class="row"><button class="btn hijau">${ic("check")}Siap</button><button type="button" class="btn kelabu" data-close>Batal</button></div></form>`;
    document.body.append(d); const box = d.querySelector(".vpick"), err = d.querySelector(".err");
    const paint = () => { if (!all) return; const w = q.split(/\s+/), l = all.filter(x => w.every(y => (x.t + " " + x.n).toLowerCase().includes(y))).sort((a, b) => on.has(b.id) - on.has(a.id)).slice(0, 40); box.innerHTML = l.map(x => `<label class="sw"><span>${esc(x.t)}<small>${esc([x.n, x.d].filter(Boolean).join(", "))}</small></span><input type="checkbox" value="${esc(x.id)}"${on.has(x.id) ? " checked" : ""}></label>`).join("") || "<p>Tiada video yang sepadan.</p>"; };
    d.querySelector("[type=search]").oninput = e => { q = e.target.value.trim().toLowerCase(); paint(); }; d.querySelector("[type=search]").onkeydown = e => { if (e.key === "Enter") e.preventDefault(); };
    box.onchange = e => { const x = all.find(y => y.id === e.target.value); err.textContent = ""; if (!e.target.checked) return on.delete(x.id); if (on.size >= MAX) { e.target.checked = false; err.textContent = `Paling banyak ${MAX} video.`; return; } on.set(x.id, { id: x.id, t: x.t, d: x.d, ...(x.x ? { x: x.x } : {}) }); };
    d.onclick = e => { if (e.target.closest("[data-close]")) d.close(); }; d.onclose = () => d.remove();
    d.querySelector("form").onsubmit = e => { e.preventDefault(); k.videos = [...on.values()]; sub.dirty = true; d.close(); done(); }; d.showModal();
    try { const seen = new Set(); all = [...k.videos.map(x => ({ ...x, n: "" })), ...(await IW.titles()).flatMap(r => (r.titles || []).map(x => ({ ...x, n: (D.apps.find(a => a.id === r.app_id) || {}).name || "" })))].reverse().filter(x => /^[\w-]{11}$/.test(x.id) && !seen.has(x.id) && seen.add(x.id)).reverse(); paint(); } catch (x) { box.innerHTML = "<p>Video tidak dapat dimuatkan. Tutup dan cuba lagi.</p>"; }
  }
  /* Satu app dalam koleksi: pilih dari laman, atau isi sendiri untuk app luar */
  function itemForm(k, it, done) {
    const i = it ? { ...it } : { id: "", app: "", tag: k.items[0] ? "" : "" }, used = new Set(k.items.filter(x => x !== it).map(x => x.app)), v = n => esc(i[n] || ""); let icon = i.icon || "", color = i.color || "#5B7083", auto = i.icon_auto !== false;
    const on = D.apps.filter(a => a.published && !used.has(a.id)), off = D.apps.filter(a => !a.published), d = document.createElement("dialog"); d.id = "kd";
    d.innerHTML = `<form novalidate><div class="title"><h2>${it ? esc(look(it).name) : "Tambah app"}</h2><button type="button" class="ico kelabu" data-close aria-label="Tutup">${ic("x")}</button></div>
      ${it ? "" : `<label>App<span class="pick wide"><select name="app"><option value="">App luar, isi sendiri</option><optgroup label="Dalam laman">${on.map(a => `<option value="${esc(a.id)}">${esc(a.name)}</option>`).join("")}</optgroup>${off.length ? `<optgroup label="Disembunyikan, maklumat disalin">${off.map(a => `<option value="*${esc(a.id)}">${esc(a.name)}</option>`).join("")}</optgroup>` : ""}</select>${ic("chev")}</span></label>`}
      <div class="own"><div class="lg2"><span class="pvw"></span><button type="button" class="btn ungu" data-grab>${ic("save")}Dari link</button><button type="button" class="btn ungu" data-pic>${ic("img")}Pilih logo</button><input type="file" accept="image/*" hidden></div>
        <label>Nama app<input name="name" value="${v("name")}" maxlength="40"></label><label>Kod referral<small>Kosongkan jika tiada kod</small><input name="code" value="${v("code")}" maxlength="40" autocapitalize="off" autocorrect="off" spellcheck="false"></label>
        <label>Link app<input name="link" type="url" inputmode="url" value="${v("link")}" placeholder="https://"></label><label>Link App Store<small>Untuk pengguna iPhone</small><input name="link_ios" type="url" inputmode="url" value="${v("link_ios")}" placeholder="https://apps.apple.com/my/app/"></label></div>
      <label>Nama fungsi dalam app<small>Contohnya Savings Pot</small><input name="tag" value="${v("tag")}" maxlength="28"></label>
      <label>Angka di hujung tiket<small>Contohnya 3.00% setahun atau hingga 20 pot</small><input name="stat" value="${v("stat")}" maxlength="24"></label>
      <label>Tarikh tamat kadar<small>Kosongkan jika tiada tarikh. Lepas tarikh ini, angka disorok dari laman.</small>${tarikh("until", v("until"))}</label>
      <label>Penerangan<small>Satu ayat tentang fungsi itu</small><textarea name="note" maxlength="140">${v("note")}</textarea></label>
      <label class="sw" style="margin-top:8px!important">${ic("star")}<span>Label “Pilihan Imran”</span><input type="checkbox" role="switch" name="pick"${i.pick ? " checked" : ""}></label>
      <p class="err" role="alert"></p><div class="row"><button class="btn hijau">${ic("check")}${it ? "Siap" : "Tambah"}</button><button type="button" class="btn kelabu" data-close>Batal</button></div></form>`;
    document.body.append(d); const f = d.querySelector("form"), E = f.elements, err = f.querySelector(".err"), file = f.querySelector("[type=file]");
    const paint = () => { const a = { name: E.name.value || "?", icon, color }; f.querySelector(".pvw").style.cssText = vars(a); f.querySelector(".pvw").innerHTML = IW.logo(a); f.querySelector(".own").hidden = it ? !!it.app : !!E.app.value && E.app.value[0] !== "*"; };
    paint(); E.name.addEventListener("input", paint);
    if (E.app) E.app.onchange = () => { const x = E.app.value; if (x[0] === "*") { const a = D.apps.find(y => y.id === x.slice(1)); icon = a.icon || ""; color = a.color; for (const n of ["name", "code", "link", "link_ios"]) E[n].value = a[n] || ""; } paint(); };
    f.querySelector("[data-pic]").onclick = () => file.click();
    f.querySelector("[data-grab]").onclick = async e => { const b = e.currentTarget, was = icon; b.disabled = true; b.innerHTML = ic("clock") + "Mengambil…"; err.textContent = ""; try { const r = await logoFrom(i.icon_link || "", E.link.value, E.link_ios.value); if (!d.isConnected || icon !== was) return; icon = r.icon; auto = true; color = (await hues(icon))[0] || color; paint(); } catch (x) { err.textContent = x.message; } finally { b.disabled = false; b.innerHTML = ic("save") + "Dari link"; } };
    file.onchange = async () => { if (!file.files[0]) return; try { icon = await logoOf(file.files[0]); auto = false; color = (await hues(icon))[0] || color; err.textContent = ""; paint(); } catch (x) { err.textContent = "Gambar ini tidak dapat dibaca. Cuba fail PNG atau JPG."; } file.value = ""; };
    d.onclick = e => { if (e.target.closest("[data-close]")) d.close(); }; d.onclose = () => d.remove();
    f.onsubmit = e => {
      e.preventDefault(); const t = n => E[n].value.trim(), linked = it ? it.app : E.app.value[0] === "*" ? "" : E.app.value, n = { id: i.id };
      if (linked) { n.app = linked; n.id = n.id || "k-" + linked; } else {
        if (!t("name")) { err.textContent = "Isi nama app."; return E.name.focus(); }
        for (const q of ["link", "link_ios"]) { if (t(q) && !/^[a-z][a-z0-9+.-]*:/i.test(t(q))) E[q].value = "https://" + t(q); if (t(q) && !IW.url(t(q))) { err.textContent = "Link tidak sah. Salin link penuh yang bermula dengan https://"; return E[q].focus(); } }
        if (!t("link") && !t("link_ios")) { err.textContent = "Isi link app."; return E.link.focus(); }
        Object.assign(n, { name: t("name"), code: t("code"), link: t("link"), link_ios: t("link_ios"), icon, icon_auto: auto, icon_link: i.icon_link || "", color });
        if (!n.id) { const b = "k-" + (t("name").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 36) || "app"), all = new Set([...D.collections, k].flatMap(x => x.items).map(x => x.id)); let q = b, c = 2; while (all.has(q)) q = b + "-" + c++; n.id = q; }
      }
      Object.assign(n, { tag: t("tag"), stat: t("stat"), note: t("note"), until: t("until"), pick: E.pick.checked });
      if (n.pick) k.items.forEach(x => (x.pick = false)); it ? (k.items[k.items.indexOf(it)] = n) : k.items.push(n); sub.dirty = true; d.close(); done();
    };
    d.showModal(); d.scrollTop = 0;
  }
  const TAKEN = ["admin", "css", "js", "img", "fonts", "supabase", "alat", "index", "sw", "404"];
  const slug = n => { const b = n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\+/g, "-plus").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "app"; let s = b, i = 2; while (D.apps.some(a => a.id === s)) s = b + "-" + i++; return s; };
  // Bahagian borang yang boleh dilipat, dengan ringkasan isi di sebelah tajuk
  const fold = (i, t, sum, inner, open) => `<details class="panel"${open ? " open" : ""}><summary><h2>${ic(i)}<span>${t}<small>${esc(sum)}</small></span></h2>${ic("chev")}</summary><div class="isi">${inner}</div></details>`;
  function edit(app) {
    enter("apps");
    const a = app || { published: true, color: "#FFC93C", cta: "Buka app", terms: [], steps: [] }, v = k => esc(a[k] || ""); let icon = a.icon || "";
    const pre = (i, inner) => `<span class="with">${i}${inner}</span>`;
    main.innerHTML = `<form id="f" novalidate><div class="title"><button type="button" class="key biru" id="back" aria-label="Kembali ke senarai app">${ic("back")}</button><h1>${app ? "Edit app" : "Tambah app"}</h1></div>
      <div id="tick" aria-hidden="true"></div>
      <section class="panel"><h2>${ic("tag")}Maklumat app</h2>
        <label>Nama app<input name="name" value="${v("name")}" maxlength="60" required></label>
        <label>Ganjaran<small>Keluar di bawah nama app, contohnya RM10 percuma</small><input name="reward" value="${v("reward")}" maxlength="90"></label>
        <label>Tarikh tamat promosi<small>Kosongkan jika tiada tarikh</small>${tarikh("expires", v("expires"))}</label>
        <div class="two"><label>Kod referral<small>Kosongkan jika tiada kod</small>${pre(ic("copy"), `<input name="code" value="${v("code")}" maxlength="40" autocapitalize="off" autocorrect="off" spellcheck="false">`)}</label>
        ${katBox(a.category)}</div>
        <label>Link app${pre(ic("link"), `<input name="link" type="url" inputmode="url" value="${v("link")}" placeholder="https://">`)}</label>${app && broken(app) ? `<div class="info" style="margin:12px 0 0">${ic("warn")}<span><b>${esc(broken(app).note)}.</b> Cuba buka link ini di telefon anda. Jika ia berfungsi, sahkan supaya amaran hilang.<br><span class="row" style="margin-top:10px"><a class="btn" href="${esc(IW.url(app.link))}" target="_blank" rel="noopener">${ic("open")}Buka link</a><button type="button" class="btn hijau" id="okay">${ic("check")}Link ini okay</button></span></span></div>` : ""}</section>
      ${fold("link", "Link lain", app ? bare(IW.home) + "/" + IW.slug(app) : "Link pendek dan App Store", `<label>Link pendek<small>Untuk disebut dalam video atau diletak dalam caption</small><span class="addr"><i>${esc(bare(IW.home))}/</i><input name="slug" value="${app ? esc(IW.slug(app)) : ""}" maxlength="40" placeholder="nama-app" autocapitalize="off" autocorrect="off" spellcheck="false">${app ? `<button type="button" class="key biru" id="cs" aria-label="Salin link pendek">${ic("copy")}</button>` : ""}</span></label>
        <label>Link App Store<small>Untuk pengguna iPhone. Isi hanya jika link di atas membuka Google Play.</small>${pre(ic("phone"), `<input name="link_ios" type="url" inputmode="url" value="${v("link_ios")}" placeholder="https://apps.apple.com/my/app/">`)}</label>
        <label>Teks butang link<small>Untuk app tanpa kod. App yang ada kod guna butang “Salin & buka app”.</small><input name="cta" value="${v("cta")}" maxlength="18"></label>`)}
      ${fold("img", "Rupa tiket", "Logo, warna dan label", `<div class="lab">Logo<small>Ambil dari link App Store atau Google Play, atau dari galeri telefon</small><div class="row logos"><button type="button" class="btn ungu" id="grab">${ic("save")}Dari link</button><button type="button" class="btn ungu" id="pick">${ic("img")}Dari galeri</button><button type="button" class="ico merah" id="nopic" aria-label="Buang logo">${ic("trash")}</button><input type="file" id="file" accept="image/*" hidden></div><p class="lmsg" role="status"></p><label class="sw lauto">${ic("clock")}<span>Ikut logo terkini<small>${esc(logoNote(a))}</small></span><input type="checkbox" role="switch" name="icon_auto"${a.icon_auto === false ? "" : " checked"}></label><label class="ikl" hidden>Link kedai app<small>Link app ini bukan App Store atau Google Play. Tampal link kedai di sini supaya logo boleh diambil.</small><input name="icon_link" type="url" inputmode="url" value="${v("icon_link")}" placeholder="https://play.google.com/store/apps/"></label></div>
        <div class="two" style="margin-top:15px"><div>${warna("Warna tiket", IW.hex(a.color))}<div id="shade" hidden><span>Cadangan ikut logo</span><div></div></div></div>
        <label>Label<small>Contohnya Baru atau Terhad</small><input name="badge" value="${v("badge")}" maxlength="16"></label></div>`, !app)}
      ${fold("list", "Syarat dan cara", `${(a.terms || []).length} syarat, ${(a.steps || []).length} langkah`, `<label>Syarat<small>Satu syarat setiap baris</small><textarea name="terms">${esc((a.terms || []).join("\n"))}</textarea></label>
        <label>Cara dapatkan ganjaran<small>Satu langkah setiap baris</small><textarea name="steps">${esc((a.steps || []).join("\n"))}</textarea></label>`)}
      ${fold("play", "Video", a.playlist ? "Playlist YouTube" : a.youtube || a.tiktok ? "Satu video" : "Belum ada video", `<label>Playlist YouTube<small>Video terbaru dalam playlist ini keluar sendiri pada tiket</small>${pre(brand("youtube"), `<input name="playlist" type="url" inputmode="url" value="${v("playlist")}" placeholder="https://www.youtube.com/playlist?list=">`)}</label>
        <label>Satu video YouTube<small>Jika tiada playlist</small>${pre(brand("youtube"), `<input name="youtube" type="url" inputmode="url" value="${v("youtube")}" placeholder="https://">`)}</label>
        <label>Video TikTok${pre(brand("tiktok"), `<input name="tiktok" type="url" inputmode="url" value="${v("tiktok")}" placeholder="https://">`)}</label>`)}
      ${fold("eye", "Paparan", (a.published ? "Ditunjuk di laman" : "Disembunyikan") + (a.featured ? ", kad utama" : ""), `<label class="sw">${ic("eye")}<span>Tunjuk di laman</span><input type="checkbox" role="switch" name="published"${a.published ? " checked" : ""}></label>
        <label class="sw">${ic("star")}<span>Jadikan kad utama di atas laman</span><input type="checkbox" role="switch" name="featured"${a.featured ? " checked" : ""}></label>`)}
      ${app && D.works[app.id] ? `<section class="panel" id="wk"><h2>${ic("chat")}Maklum balas penonton</h2><div class="yn"><p><b>${num(+D.works[app.id].yes)}</b>berjaya</p><p class="${IW.failing(D.works[app.id]) ? "bad" : ""}"><b>${num(+D.works[app.id].no14)}</b>tidak berjaya, 14 hari lepas</p></div><p class="soft small">Bila anda tukar kod, kiraan bermula semula.</p></section>` : ""}
      ${app ? `<p style="margin-top:16px"><button type="button" class="btn red" id="del">${ic("trash")}Buang app</button></p>` : ""}
      <p class="err" role="alert" style="margin-top:12px"></p>
      <div class="save"><button class="btn hijau">${ic("check")}Simpan app</button><button type="button" class="key teal" id="peek" aria-label="Preview app ini" title="Preview">${ic("eye")}</button><button type="button" class="btn kelabu" id="cancel">Batal</button></div></form>`;
    scrollTo(0, 0);
    const f = $("#f"), err = f.querySelector(".err"), pic = () => { const c = { color: f.color.value, name: f.elements.name.value, icon }; $("#tick").innerHTML = `<div class="tick" style="${vars(c)}">${IW.logo(c)}<span class="w"><b>${esc(c.name || "Nama app")}</b><span>${esc(f.reward.value || f.category.value || "Ganjaran")}</span></span><i>${ic("chev")}</i></div>`; $("#nopic").hidden = !icon; $("#shade").querySelectorAll("[data-c]").forEach(b => b.setAttribute("aria-pressed", b.dataset.c === f.color.value)); swatch(f); };
    pic(); f.oninput = pic; f.addEventListener("input", e => { if (sub) sub.dirty = true; if (e.target.name === "color") picked = true; });
    // Cadangan warna tiket daripada logo. App baru terus guna cadangan pertama, kecuali warna sudah dipilih sendiri.
    let picked = !!app; const shades = async src => {
      const box = $("#shade"), list = src ? await hues(src) : []; if (!box.isConnected) return; box.hidden = !list.length;
      box.lastElementChild.innerHTML = list.map(c => `<button type="button" data-c="${c}" style="--c:${c}" aria-label="Guna warna ${c}">${ic("check")}</button>`).join("");
      if (list.length && !picked) f.color.value = list[0]; pic();
    };
    $("#shade").onclick = e => { const b = e.target.closest("[data-c]"); if (!b) return; f.color.value = b.dataset.c; picked = true; sub.dirty = true; pic(); }; $("#pick").onclick = () => $("#file").click(); $("#nopic").onclick = () => { icon = ""; f.elements.icon_auto.checked = false; f.querySelector(".ikl").hidden = true; sub.dirty = true; shades(""); };
    f.querySelector(".wbtn").onclick = () => pickColor(f, { sug: [...$("#shade").querySelectorAll("[data-c]")].map(b => b.dataset.c), sugName: "Ikut logo", look: c => { const a = { name: f.elements.name.value, color: c, icon }; return `<div class="tick" style="${vars(a)}">${IW.logo(a)}<span class="w"><b>${esc(a.name || "Nama app")}</b><span>${esc(f.reward.value || f.category.value || "Ganjaran")}</span></span><i>${ic("chev")}</i></div>`; } });
    if (icon) shades(IW.img(icon));
    $("#file").onchange = async e => {
      const file = e.target.files[0]; if (!file) return;
      try {
        icon = await logoOf(file); const au = f.elements.icon_auto, ms = f.querySelector(".lmsg"); ms.className = "lmsg"; ms.textContent = au.checked ? "“Ikut logo terkini” dimatikan supaya gambar ini kekal." : ""; au.checked = false; f.querySelector(".ikl").hidden = true;
        sub.dirty = true; await shades(icon); err.textContent = "";
      } catch (x) { err.textContent = "Gambar ini tidak dapat dibaca. Cuba fail PNG atau JPG."; }
      e.target.value = "";
    };
    /* Logo dari link: tekan butang, atau terus diambil bila link kedai ditampal dan app belum ada logo */
    katOn(f); const grab = $("#grab"), msg = f.querySelector(".lmsg"), E = f.elements; let turn = 0;
    const take = async auto => {
      const n = ++turn, was = icon; grab.disabled = true; grab.innerHTML = ic("clock") + "Mengambil…"; msg.className = "lmsg"; msg.textContent = "";
      try { const r = await logoFrom(E.icon_link.value, E.link.value, E.link_ios.value); if (n !== turn || !f.isConnected || icon !== was) return; icon = r.icon; E.icon_auto.checked = true; sub.dirty = true; await shades(icon); msg.textContent = "Logo diambil dari " + r.from + "."; toast("Logo diambil dari " + r.from); }
      catch (x) { if (n === turn && f.isConnected) { msg.className = "lmsg err"; msg.textContent = x.message; if (!auto) toast(x.message, true); } }
      finally { if (n === turn && f.isConnected) { grab.disabled = false; grab.innerHTML = ic("save") + "Dari link"; } }
    };
    grab.onclick = () => take(false); const need = () => { f.querySelector(".ikl").hidden = !E.icon_auto.checked || (!E.icon_link.value && (!E.link.value.trim() || !!IW.store(E.link.value.trim()) || !!IW.store(E.link_ios.value.trim()))); }; need(); f.addEventListener("input", need); for (const k of ["link", "link_ios", "icon_link"]) { let last = E[k].value.trim(); const go = () => { const u = E[k].value.trim(); if (u === last) return; last = u; if (!icon && IW.store(u)) take(true); }; E[k].addEventListener("change", go); E[k].addEventListener("paste", () => setTimeout(go)); }
    if ($("#cs")) $("#cs").onclick = () => copyTo(IW.short({ slug: f.elements.slug.value.trim() || app.id }));
    if ($("#okay")) $("#okay").onclick = async e => { const o = app.link_ok; app.link_ok = app.link; a.link_ok = app.link; try { await IW.saveApp(app); main.querySelector(".info:has(#okay)").remove(); toast("Amaran link dibuang"); } catch (x) { app.link_ok = o; toast(x.message, true); } };
    $("#peek").onclick = preview; $("#back").onclick = back; $("#cancel").onclick = () => { sub.dirty = false; back(); };
    if (app) $("#del").onclick = async () => {
      if (!await ask(`Buang ${app.name}? App ini akan hilang dari laman dan tidak boleh dikembalikan.`, "Buang app")) return;
      try { await IW.removeApp(app.id); D.apps = D.apps.filter(x => x !== app); go("apps"); toast("App dibuang"); } catch (x) { err.textContent = x.message; }
    };
    draft = () => {
      const n = { ...a, id: a.id || "baru", name: f.elements.name.value.trim() || "Nama app", icon, published: true };
      for (const k of ["reward", "code", "category", "link", "link_ios", "cta", "color", "youtube", "tiktok", "playlist", "expires", "badge"]) n[k] = f.elements[k].value.trim();
      for (const k of ["terms", "steps"]) n[k] = f.elements[k].value.split("\n").map(x => x.trim()).filter(Boolean);
      n.icon_auto = f.elements.icon_auto.checked; n.icon_link = f.elements.icon_link.value.trim(); n.featured = f.featured.checked; if (IW.listId(n.playlist) !== IW.listId(a.playlist)) delete n.vids; return n;
    };
    f.onsubmit = async e => {
      e.preventDefault(); const g = k => f.elements[k].value.trim(), lines = k => g(k).split("\n").map(x => x.trim()).filter(Boolean);
      const bad = (k, m) => { err.textContent = m; const w = f.elements[k].closest("details"); if (w) w.open = true; f.elements[k].focus(); toast(m, true); };
      if (!g("name")) return bad("name", "Isi nama app.");
      for (const [k, n] of [["link", "Link app"], ["link_ios", "Link App Store"], ["icon_link", "Link kedai app"], ["youtube", "Link YouTube"], ["tiktok", "Link TikTok"]]) {
        if (g(k) && !/^[a-z][a-z0-9+.-]*:/i.test(g(k))) f.elements[k].value = "https://" + g(k);
        if (g(k) && !IW.url(g(k))) return bad(k, n + " tidak sah. Salin link penuh yang bermula dengan https://");
      }
      if (g("playlist") && !IW.listId(g("playlist"))) return bad("playlist", "Link playlist tidak sah. Buka playlist di YouTube, tekan Share dan salin linknya.");
      if (!g("code") && !g("link")) return bad("link", "Isi kod referral atau link app.");
      const sl = g("slug").toLowerCase().replace(/^.*\//, "").replace(/\s+/g, "-");
      if (sl && (!/^[a-z0-9][a-z0-9-]{1,39}$/.test(sl) || TAKEN.includes(sl) || IW.CODE.test(sl))) return bad("slug", "Link pendek ini tidak boleh digunakan. Guna huruf kecil, nombor dan tanda - sahaja.");
      const same = sl && D.apps.find(x => x !== app && (IW.slug(x) === sl || x.id === sl)); if (same) return bad("slug", "Link pendek ini sudah digunakan oleh " + same.name + "."); if (D.collections.some(k => k.slug === (sl || (app ? app.id : slug(g("name")))))) return bad("slug", "Alamat ini sudah digunakan oleh satu koleksi.");
      const n = { ...a, id: a.id || slug(g("name")), sort: app ? a.sort : Math.max(-1, ...D.apps.map(x => x.sort ?? 0)) + 1, icon, terms: lines("terms"), steps: lines("steps"), published: f.published.checked, featured: f.featured.checked, icon_auto: f.elements.icon_auto.checked, icon_link: g("icon_link") };
      for (const k of ["name", "reward", "code", "category", "link", "link_ios", "cta", "color", "youtube", "tiktok", "playlist", "expires", "badge"]) n[k] = g(k);
      if (sl && sl !== n.id) n.slug = sl; else delete n.slug;
      const b = f.querySelector(".save .btn"); b.disabled = true; err.textContent = "";
      if (IW.listId(n.playlist) !== IW.listId(a.playlist)) delete n.vids;
      try { await IW.saveApp(n); if (app && D.works[n.id] && (n.code || n.link) !== (a.code || a.link)) { delete D.works[n.id]; IW.clearVotes(n.id).catch(() => {}); } if (!n.vids && n.playlist) IW.syncVideos().catch(() => {}); const i = D.apps.indexOf(app); i < 0 ? D.apps.push(n) : (D.apps[i] = n); const y = sub ? sub.y : 0; go("apps"); if (i >= 0) scrollTo(0, y); toast("App disimpan"); } catch (x) { err.textContent = x.message; toast(x.message, true); b.disabled = false; }
    };
  }

  /* ---------- Soalan penonton ---------- */
  let box = "soal", shut = null;
  const wait = l => l.filter(x => x.status === "menunggu").length;
  const head = () => top("Penonton") + `<div class="seg two2" role="group" aria-label="Jenis">${[["soal", "Soalan", D.questions], ["app", "Cadangan app", D.requests]].map(([k, n, l]) => `<button data-box="${k}" aria-pressed="${box === k}">${n}${wait(l) ? `<i>${wait(l)}</i>` : ""}</button>`).join("")}</div>`;
  const flip = e => { const b = e.target.closest("[data-box]"); if (!b) return false; box = b.dataset.box; shut = null; asks(); return true; };
  function soal() {
    const Q = D.questions, A = Q.filter(q => q.status === "menunggu"), B = Q.filter(q => q.status === "tunjuk"), on = d => new Date(d).toLocaleDateString("ms-MY", { day: "numeric", month: "short" });
    const qtop = q => { const a = byId(q.app_id) || { name: q.app_id, color: "#B9CDD6" }; return `<div class="qh" style="${vars(a)}">${IW.logo(a)}<span>${esc(a.name)}<small>${esc(on(q.created_at))}</small></span></div>`; };
    const form = q => `<form data-q="${+q.id}"><label><span class="sr2">Jawapan</span><textarea name="answer" maxlength="800" placeholder="Tulis jawapan">${esc(q.answer)}</textarea></label><p class="err" role="alert"></p><div class="row"><button class="btn hijau">${ic("check")}${q.status === "tunjuk" ? "Simpan" : "Jawab dan tunjuk"}</button><button type="button" class="ico merah" data-qdel="${+q.id}" aria-label="Buang soalan">${ic("trash")}</button></div></form>`;
    main.innerHTML = head() + `${A.map(q => `<section class="panel qp">${qtop(q)}<p class="qt">${esc(q.body)}</p>${form(q)}</section>`).join("") || `<div class="panel empty">${ic("chat")}<p>${B.length ? "Semua soalan sudah dijawab." : "Belum ada soalan. Soalan dari bahagian “Soal jawab” setiap app akan masuk di sini."}</p></div>`}
      <section class="panel"><h2>${ic("check")}Sudah dijawab</h2>${B.length ? `<ul class="done">${B.map(q => `<li>${shut === q.id ? `${qtop(q)}<p class="qt">${esc(q.body)}</p>${form(q)}` : `<button data-open="${+q.id}"><small>${esc((byId(q.app_id) || {}).name || q.app_id)}</small><b>${esc(q.body)}</b><span>${esc(q.answer)}</span></button>`}</li>`).join("")}</ul>` : `<p class="soft">Belum ada jawapan.</p>`}</section>
      ${fold("plus", "Tambah soal jawab sendiri", "Untuk soalan yang selalu ditanya", `<form id="own"><label>App<span class="pick wide"><select name="app">${D.apps.filter(a => a.published).map(a => `<option value="${esc(a.id)}">${esc(a.name)}</option>`).join("")}</select>${ic("chev")}</span></label><label>Soalan<input name="body" maxlength="200"></label><label>Jawapan<textarea name="answer" maxlength="800"></textarea></label><p class="err" role="alert" style="margin-top:8px"></p><button class="btn" style="margin-top:8px">${ic("plus")}Tambah</button></form>`)}`;
    main.onclick = async e => {
      if (tab !== "asks" || flip(e)) return; const o = e.target.closest("[data-open]"), d = e.target.closest("[data-qdel]");
      if (o) { shut = +o.dataset.open; soal(); const t = main.querySelector(`[data-q="${shut}"] textarea`); t.focus({ preventScroll: true }); t.closest("li").scrollIntoView({ block: "center" }); }
      if (d) { const q = Q.find(x => x.id === +d.dataset.qdel); if (!await ask("Buang soalan ini? Ia tidak boleh dikembalikan.", "Buang")) return; try { await IW.removeQuestion(q.id); D.questions = Q.filter(x => x !== q); count(); soal(); toast("Soalan dibuang"); } catch (x) { toast(x.message, true); } }
    };
    main.querySelectorAll("[data-q]").forEach(f => (f.onsubmit = async e => {
      e.preventDefault(); const q = Q.find(x => x.id === +f.dataset.q), t = f.answer.value.trim(), b = f.querySelector(".btn"); if (!t) { f.querySelector(".err").textContent = "Tulis jawapan dahulu."; return f.answer.focus(); } b.disabled = true;
      try { await IW.saveQuestion({ id: q.id, answer: t, status: "tunjuk" }); q.answer = t; q.status = "tunjuk"; shut = null; count(); soal(); toast("Jawapan kini di laman"); } catch (x) { f.querySelector(".err").textContent = x.message; b.disabled = false; }
    }));
    $("#own").onsubmit = async e => {
      e.preventDefault(); const f = e.target, q = { app_id: f.app.value, body: f.elements.body.value.trim(), answer: f.answer.value.trim(), status: "tunjuk" }, err = f.querySelector(".err"); if (q.body.length < 5 || !q.answer) { err.textContent = "Isi soalan dan jawapan."; return; }
      try { const n = await IW.saveQuestion(q); D.questions = D.questions.filter(x => x.id !== n.id); D.questions.unshift({ ...q, id: n.id, created_at: new Date().toISOString() }); soal(); toast("Soal jawab ditambah"); } catch (x) { err.textContent = x.message; }
    };
  }

  /* ---------- Cadangan app ---------- */
  function asks() {
    const g = [["menunggu", "Menunggu semakan", "clock"], ["tunjuk", "Boleh diundi di laman", "vote"], ["siap", "Sudah siap", "check"]], R = D.requests;
    if (box === "soal") return soal(); main.innerHTML = head() + `<p class="soft small" style="margin-top:12px">Penonton nampak cadangan hanya selepas anda luluskan.</p>` + (R.length ? g.map(([s, t, i]) => { const l = R.filter(r => r.status === s).sort((a, b) => b.votes - a.votes); return l.length ? `<section class="panel"><h2>${ic(i)}${t}</h2><ul class="asks">${l.map(r => `<li><b class="n">${num(+r.votes)}<small>undi</small></b><span>${esc(r.name)}</span><span class="act">${s === "menunggu" ? `<button class="key hijau" data-s="tunjuk" data-i="${+r.id}" aria-label="Luluskan ${esc(r.name)}">${ic("check")}</button>` : ""}${s === "tunjuk" ? `<button class="key biru" data-add="${esc(r.name)}" aria-label="Tambah ${esc(r.name)} sebagai app">${ic("plus")}</button><button class="key hijau" data-s="siap" data-i="${+r.id}" aria-label="Tandakan ${esc(r.name)} siap">${ic("check")}</button>` : ""}<button class="ico merah" data-del="${+r.id}" aria-label="Buang ${esc(r.name)}">${ic("trash")}</button></span></li>`).join("")}</ul></section>` : ""; }).join("") : `<div class="panel empty">${ic("bulb")}<p>Belum ada cadangan. Cadangan penonton dari bahagian “Tak jumpa app?” akan masuk di sini.</p></div>`);
    main.onclick = async e => {
      if (tab !== "asks" || flip(e)) return; const b = e.target.closest("[data-s],[data-del],[data-add]"); if (!b) return; const d = b.dataset;
      if (d.add) { tab = "apps"; $("#view").hidden = false; document.querySelectorAll("#tabs button").forEach(x => x.setAttribute("aria-selected", x.dataset.t === "apps")); edit(null); $("#f").elements.name.value = d.add; $("#f").oninput(); return; }
      const r = R.find(x => x.id === +(d.i ?? d.del));
      try {
        if (d.s) { await IW.setRequest(r.id, d.s); r.status = d.s; toast(d.s === "tunjuk" ? r.name + " kini boleh diundi" : r.name + " ditandakan siap"); }
        else { if (!await ask(`Buang cadangan ${r.name}? Undiannya turut dipadam.`, "Buang")) return; await IW.removeRequest(r.id); D.requests = R.filter(x => x !== r); toast("Cadangan dibuang"); }
        count(); asks();
      } catch (x) { toast(x.message, true); }
    };
  }

  /* ---------- Story: gambar yang hilang sendiri selepas 24 jam ---------- */
  let sbox = "story"; const shead = btn => top("Story", "", btn) + `<div class="seg two2" role="group" aria-label="Bahagian story">${[["story", "Story", 0], ["balas", "Balasan", fresh()]].map(([k, n, c]) => `<button data-sb="${k}" aria-pressed="${sbox === k}">${n}${c ? `<i>${num(c)}</i>` : ""}</button>`).join("")}</div>`;
  main.addEventListener("click", e => { const b = e.target.closest("[data-sb]"); if (b && b.dataset.sb !== sbox) { sbox = b.dataset.sb; story(); } });
  // Balasan penonton, dikumpul mengikut story. Dibuka = dianggap sudah dibaca.
  function balas() {
    const R = D.replies, g = [...new Set(R.map(r => r.story_id))], on = d => new Date(d).toLocaleString("ms-MY", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
    main.innerHTML = shead() + (R.length ? `<p class="soft small" style="margin-top:12px">Hanya anda nampak balasan ini. Ia dipadam sendiri selepas 30 hari.</p>${g.map(id => { const l = R.filter(r => r.story_id === id), s = D.stories.find(x => x.id === id), pic = s && IW.img(s.thumb || s.img); return `<section class="panel balas"><h2>${pic ? `<img src="${esc(pic)}" alt="">` : ic("ring")}<span>${esc(l[0].about)}<small>${num(l.length)} balasan${s ? "" : ", story sudah tamat"}</small></span></h2><ul>${l.map(r => `<li${r.seen ? "" : ` class="baru"`}><div><p>${esc(r.body)}</p><small>${esc(on(r.created_at))}${r.seen ? "" : " <b>Baru</b>"}</small></div><button class="ico merah" data-rdel="${+r.id}" aria-label="Buang balasan">${ic("trash")}</button></li>`).join("")}</ul></section>`; }).join("")}` : `<div class="panel empty">${ic("chat")}<p>Belum ada balasan. Bila penonton balas story anda, ia akan masuk di sini.</p></div>`);
    if (fresh()) { IW.seeReplies().then(() => { R.forEach(r => (r.seen = true)); count(); const i = main.querySelector("[data-sb=balas] i"); if (i) i.remove(); }).catch(() => {}); }
    main.querySelectorAll("[data-rdel]").forEach(b => (b.onclick = async () => {
      if (!await ask("Buang balasan ini? Ia tidak boleh dikembalikan.", "Buang")) return;
      try { await IW.removeReply(+b.dataset.rdel); D.replies = D.replies.filter(x => x.id !== +b.dataset.rdel); count(); if (tab === "story") story(); toast("Balasan dibuang"); } catch (x) { toast(x.message, true); }
    }));
  }
  function story() {
    if (sbox === "balas") return balas();
    const now = Date.now(), L = D.stories.filter(x => Date.parse(x.expires_at) > now).sort((a, b) => b.id - a.id);
    const left = x => { const m = Math.max(1, Math.round((Date.parse(x.expires_at) - now) / 6e4)); return m < 60 ? `Tinggal ${m} minit` : `Tinggal ${Math.floor(m / 60)} jam`; };
    main.innerHTML = shead() + `<div class="sadd"><button class="btn" id="add"${L.length >= 10 ? " disabled" : ""}>${ic("img")}Story gambar</button><button class="btn" id="addt"${L.length >= 10 ? " disabled" : ""}>${ic("type")}Story teks</button></div><input type="file" id="sfile" accept="image/*" hidden>
      <p class="soft small" style="margin-top:8px">Keluar pada gambar profil di laman, dan hilang sendiri selepas 24 jam.</p>${L.length
        ? `<ul class="slist">${L.map(x => { const a = byId(x.app_id); return `<li><img src="${esc(IW.img(x.thumb || x.img))}" alt=""><div><b>${esc(x.caption || x.teks || (a ? a.name : "Tanpa ayat"))}</b><span>${ic("clock")}${left(x)}</span><span>${ic("eye")}<i data-n="${+x.id}">0</i> orang tengok</span><span>${ic("heart")}<i data-h="${+x.id}">0</i> suka</span>${(n => (n ? `<span>${ic("chat")}${num(n)} balasan</span>` : ""))(D.replies.filter(r => r.story_id === x.id).length)}${a ? `<span>${ic("tag")}${esc(a.name)}</span>` : ""}</div><span class="sact"><button class="ico" data-share="${+x.id}" aria-label="Kongsi story">${ic("share")}</button><button class="ico merah" data-del="${+x.id}" aria-label="Buang story">${ic("trash")}</button></span></li>`; }).join("")}</ul>`
        : `<div class="panel empty">${ic("ring")}<p>Tiada story sekarang. Kongsi gambar promosi, atau tulis teks atas latar yang sedia ada.</p></div>`}`;
    if (L.length) IW.storyLikes().then(c => main.querySelectorAll("[data-h]").forEach(i => (i.textContent = num(c[i.dataset.h] || 0)))).catch(() => {});
    if (L.length) IW.storyCounts().then(c => main.querySelectorAll("[data-n]").forEach(i => (i.textContent = num(c[i.dataset.n] || 0)))).catch(() => {});
    $("#add").onclick = () => $("#sfile").click(); $("#addt").onclick = textForm;
    $("#sfile").onchange = async e => {
      const file = e.target.files[0]; if (!file) return; const b = $("#add"); b.disabled = true; b.innerHTML = "Menyediakan…";
      try { storyForm(await shrink(file)); } catch (x) { toast("Gambar ini tidak dapat dibaca. Cuba JPG atau PNG.", true); story(); }
    };
    const list = main.querySelector(".slist"); if (list) list.onclick = async e => {
      const q = e.target.closest("[data-share]"); if (q) return kongsi(D.stories.find(x => x.id === +q.dataset.share));
      const b = e.target.closest("[data-del]"); if (!b || !await ask("Buang story ini? Penonton tidak akan nampak lagi.", "Buang story")) return;
      try { await IW.removeStory(+b.dataset.del); D.stories = D.stories.filter(x => x.id !== +b.dataset.del); if (tab === "story") story(); toast("Story dibuang"); } catch (x) { toast(x.message, true); }
    };
  }
  // Helaian kongsi yang sama seperti di laman (js/kongsi.js)
  function kongsi(x) {
    const d = document.createElement("dialog"), logo = IW.img((D.social || {}).logo); d.id = "ksd"; d.setAttribute("aria-label", "Kongsi story"); document.body.append(d); d.onclose = () => d.remove(); d.showModal();
    IW.story.sheet(x, { host: d, apps: D.apps, logo, pic: () => (x.img ? Promise.resolve(x.img) : IW.storyImg(x.id)).then(u => IW.img(u) || Promise.reject(new Error("gambar"))), closed: () => d.close() });
  }
  // Kecilkan gambar dalam telefon sebelum dihantar, supaya laju dan jimat data penonton
  async function shrink(file) {
    const u = URL.createObjectURL(file), im = new Image(); im.src = u; try { await im.decode(); return pack(im, im.naturalWidth, im.naturalHeight, 1600); } finally { URL.revokeObjectURL(u); }
  }
  function pack(im, W, H, big) {
    const draw = (max, q, cap) => {
      for (let m = max; ; m *= .85) {
        const k = Math.min(1, m / Math.max(W, H)), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(W * k)); c.height = Math.max(1, Math.round(H * k));
        const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = "high"; x.drawImage(im, 0, 0, c.width, c.height);
        for (let j = q; j >= .5; j -= .08) { let d = c.toDataURL("image/webp", j); if (!d.startsWith("data:image/webp")) d = c.toDataURL("image/jpeg", j); if (d.length <= cap) return d; }
        if (m < 200) throw new Error("besar");
      }
    };
    return { img: draw(big, .82, 420000), thumb: draw(200, .7, 26000) };
  }
  /* Story teks: teks besar di atas latar. Ikut jenis app yang dipilih, atau pilih sendiri. Hasilnya satu gambar biasa, jadi paparan, balas dan kongsi tidak berubah. */
  const LATAR = { laman: "Tiket", ewallet: "E-wallet", bank: "Bank", tabung: "Tabung", emas: "Emas", pelaburan: "Pelaburan", crypto: "Crypto", travel: "Travel", insurans: "Insurans", makan: "Makan & beli", ganjaran: "Hadiah", minyak: "Minyak" };
  const tema = a => (/emas|gold|dinar/i.test(a.name) ? "emas" : /setel|petronas|petron|caltex|minyak/i.test(a.name) ? "minyak" : { bank: "bank", simpanan: "tabung", "e-wallet": "ewallet", pelaburan: "pelaburan", crypto: "crypto", travel: "travel", insurans: "insurans", "makan & beli": "makan", "jana duit": "ganjaran" }[low(a.category || "")] || "ganjaran");
  const pics = new Map(), pic1 = src => { if (!pics.has(src)) pics.set(src, new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { pics.delete(src); no(new Error("Latar tidak dapat dimuatkan. Semak internet anda.")); }; i.src = src; })); return pics.get(src); };
  async function drawText(c, { text, app, bg, gaya }) {
    const W = 1080, H = 1920, logo = app && IW.img(app.icon) ? await pic1(IW.img(app.icon)).catch(() => null) : null, im = bg === "app" ? null : await pic1(`img/latar/${bg}.webp`);
    try { await document.fonts.load("800 90px Gabarito"); } catch (e) {}
    return () => {
      const x = c.getContext("2d");
      const box = (a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
      const tile = (q, cx, cy, s, rot, al) => { x.save(); x.translate(cx, cy); x.rotate(rot * Math.PI / 180); x.globalAlpha = al; if (al === 1) { x.shadowColor = "#0007"; x.shadowBlur = s * .14; x.shadowOffsetY = s * .07; } x.fillStyle = "#fff"; box(-s / 2, -s / 2, s, s, s * .24); x.fill(); x.shadowColor = "#0000"; x.clip(); x.drawImage(q, -s / 2, -s / 2, s, s); x.restore(); };
      if (im) x.drawImage(im, 0, 0, W, H); else {
        // Latar ikut app: warna app digelapkan secukupnya supaya teks putih sentiasa jelas
        let [h, s, v] = hsv(IW.hex(app.color)), a = IW.hex(app.color); while (v > .12 && (IW.ink(a) !== "#FFFFFF" || v > .62)) { v -= .04; a = unhsv([h, s, v]); }
        const g = x.createLinearGradient(0, 0, W * .6, H); g.addColorStop(0, a); g.addColorStop(1, unhsv([h, Math.min(1, s * 1.1), v * .42])); x.fillStyle = g; x.fillRect(0, 0, W, H);
        const r = x.createRadialGradient(W / 2, 1400, 0, W / 2, 1400, 760); r.addColorStop(0, "#ffffff44"); r.addColorStop(1, "#ffffff00"); x.fillStyle = r; x.fillRect(0, 0, W, H);
        if (logo) { for (const [cx, cy, z, t] of [[110, 1190, 150, -18], [960, 1130, 190, 14], [70, 1610, 210, 12], [1000, 1640, 170, -12]]) tile(logo, cx, cy, z, t, .32); tile(logo, W / 2, 1400, 430, -8, 1); }
      }
      // Logo kecil di atas teks, kecuali latar yang memang menunjukkan logo besar
      let top = 290; if (logo && bg !== "app") { tile(logo, 165, 330, 150, 0, 1); top = 470; }
      const words = text.trim(), kotak = gaya === "kotak", mw = W - 180 - (kotak ? 60 : 0), bot = 1040, font = z => (x.font = `800 ${z}px Gabarito, sans-serif`), lh = z => z * (kotak ? 1.34 : 1.1);
      const wrap = z => {
        font(z); const out = []; let cut = false;
        for (const p of words.split("\n")) { let l = ""; for (let w of p.split(/\s+/).filter(Boolean)) { while (x.measureText(w).width > mw) { cut = true; let n = w.length; while (n > 1 && x.measureText(w.slice(0, n)).width > mw) n--; if (l) out.push(l); l = ""; out.push(w.slice(0, n)); w = w.slice(n); } const t = l ? l + " " + w : w; if (l && x.measureText(t).width > mw) { out.push(l); l = w; } else l = t; } if (l) out.push(l); }
        return { out, cut };
      };
      // Saiz paling besar yang muat, tanpa memotong perkataan
      let z = 136, r = wrap(z); while (z > 40 && (r.out.length * lh(z) > bot - top || (r.cut && z > 64))) { z -= 4; r = wrap(z); }
      font(z); x.textAlign = "left"; x.textBaseline = "alphabetic";
      r.out.forEach((t, i) => { const y = top + i * lh(z) + z * .86; if (kotak) { x.fillStyle = "#fff"; box(90, y - z * .95, x.measureText(t).width + 60, z * 1.3, z * .2); x.fill(); } x.save(); if (!kotak) { x.shadowColor = "#0006"; x.shadowBlur = 18; x.shadowOffsetY = 4; } x.fillStyle = kotak ? "#06234A" : gaya === "kuning" ? "#FFDD55" : "#fff"; x.fillText(t, kotak ? 120 : 90, y); x.restore(); });
    };
  }
  function textForm() {
    enter("story"); let app = null, bg = "laman", gaya = "putih", own = false, turn = 0; const live = D.apps.filter(a => a.published);
    main.innerHTML = demo + `<form id="f" novalidate><div class="title"><button type="button" class="key biru" id="back" aria-label="Kembali ke story">${ic("back")}</button><h1>Story teks</h1></div>
      <div class="sprev tk"><canvas width="1080" height="1920" role="img" aria-label="Contoh story"></canvas></div>
      <section class="panel"><label>Teks<textarea name="teks" maxlength="200" rows="3" placeholder="Contohnya kod baru dah ada, rebut sekarang"></textarea></label>
      <label>App berkaitan<small>Logo app keluar sekali. Penonton boleh terus salin kodnya.</small><span class="pick wide"><select name="app"><option value="">Tiada app</option>${live.map(a => `<option value="${esc(a.id)}">${esc(a.name)}</option>`).join("")}</select>${ic("chev")}</span></label>
      <div class="lab ltl">Latar<div class="lts" role="group" aria-label="Latar"></div></div>
      <div class="lab ltl">Gaya teks<div class="seg three3 gy" role="group" aria-label="Gaya teks">${[["putih", "Putih"], ["kuning", "Kuning"], ["kotak", "Kotak"]].map(([k, n]) => `<button type="button" data-g="${k}">${n}</button>`).join("")}</div></div></section>
      <p class="err" role="alert" style="margin-top:12px"></p><div class="save"><button class="btn hijau">${ic("check")}Kongsi story</button><button type="button" class="btn kelabu" id="cancel">Batal</button></div></form>`;
    scrollTo(0, 0); const f = $("#f"), T = f.elements.teks, c = f.querySelector("canvas"), err = f.querySelector(".err"), strip = f.querySelector(".lts");
    const paint = async () => { const n = ++turn; try { const go = await drawText(c, { text: T.value || "Teks anda di sini", app, bg, gaya }); if (n === turn) { go(); err.textContent = ""; } } catch (x) { if (n === turn) err.textContent = x.message; } };
    const tiles = () => { const t = app ? tema(app) : "laman", ks = [t, ...(app ? ["app"] : []), ...Object.keys(LATAR).filter(k => k !== t)]; strip.innerHTML = ks.map(k => `<button type="button" data-l="${k}"${k === "app" ? ` style="${vars(app)}"` : ""}>${k === "app" ? `<span>${IW.logo(app)}</span>` : `<img src="img/latar/${k}-k.webp" alt="" loading="lazy">`}<small>${k === "app" ? "Logo " + esc(app.name) : LATAR[k]}</small></button>`).join(""); };
    const mark = () => { strip.querySelectorAll("[data-l]").forEach(b => b.setAttribute("aria-pressed", b.dataset.l === bg)); f.querySelectorAll("[data-g]").forEach(b => b.setAttribute("aria-pressed", b.dataset.g === gaya)); };
    tiles(); mark(); paint();
    T.oninput = () => { sub.dirty = !!T.value.trim(); paint(); };
    f.elements.app.onchange = e => { app = live.find(a => a.id === e.target.value) || null; if (!own || (bg === "app" && !app)) { bg = app ? tema(app) : "laman"; own = false; } tiles(); mark(); strip.scrollLeft = 0; paint(); };
    f.onclick = e => { const l = e.target.closest("[data-l]"), g = e.target.closest("[data-g]"); if (l) { bg = l.dataset.l; own = true; } else if (g) gaya = g.dataset.g; else return; mark(); paint(); };
    $("#back").onclick = back; $("#cancel").onclick = () => { sub.dirty = false; back(); };
    f.onsubmit = async e => {
      e.preventDefault(); const text = T.value.trim(); if (!text) { err.textContent = "Tulis teks dahulu."; return T.focus(); }
      const b = f.querySelector(".save .btn"), h = b.innerHTML; b.disabled = true; b.textContent = "Menghantar…";
      try { const k = document.createElement("canvas"); k.width = 1080; k.height = 1920; (await drawText(k, { text, app, bg, gaya }))(); D.stories.push(await IW.addStory({ app_id: app ? app.id : null, caption: "", teks: text, ...pack(k, 1080, 1920, 1920) })); sub.dirty = false; go("story"); toast("Story dikongsi untuk 24 jam"); } catch (x) { err.textContent = x.message; b.disabled = false; b.innerHTML = h; }
    };
  }
  function storyForm(pic) {
    enter("story"); sub.dirty = true;
    main.innerHTML = demo + `<form id="f" novalidate><div class="title"><button type="button" class="key biru" id="back" aria-label="Kembali ke story">${ic("back")}</button><h1>Story baru</h1></div>
      <div class="sprev"><img class="bg" src="${pic.img}" alt=""><img src="${pic.img}" alt="Gambar story anda"><p></p></div>
      <section class="panel"><label>Ayat<small>Pilihan. Keluar di bawah gambar.</small><input name="caption" maxlength="120"></label>
      <label>App berkaitan<small>Pilihan. Penonton boleh terus salin kod app ini.</small><span class="pick wide"><select name="app"><option value="">Tiada app</option>${D.apps.filter(a => a.published).map(a => `<option value="${esc(a.id)}">${esc(a.name)}</option>`).join("")}</select>${ic("chev")}</span></label></section>
      <p class="err" role="alert" style="margin-top:12px"></p><div class="save"><button class="btn hijau">${ic("check")}Kongsi story</button><button type="button" class="btn kelabu" id="cancel">Batal</button></div></form>`;
    scrollTo(0, 0); const f = $("#f"), cap = f.elements.caption; cap.oninput = () => (main.querySelector(".sprev p").textContent = cap.value.trim());
    $("#back").onclick = back; $("#cancel").onclick = () => { sub.dirty = false; back(); };
    f.onsubmit = async e => {
      e.preventDefault(); const b = f.querySelector(".save .btn"), h = b.innerHTML; b.disabled = true; b.textContent = "Menghantar…";
      try { D.stories.push(await IW.addStory({ app_id: f.elements.app.value || null, caption: cap.value.trim(), ...pic })); go("story"); toast("Story dikongsi untuk 24 jam"); } catch (x) { f.querySelector(".err").textContent = x.message; b.disabled = false; b.innerHTML = h; }
    };
  }

  /* ---------- Tetapan ---------- */
  let spart = "laman";
  function settings() {
    const s = D.settings, base = IW.home + "/", i = (k, n, h, m) => `<label>${n}<small>${h}</small><span class="with">${m}<input name="${k}" type="url" inputmode="url" value="${esc(s[k])}"></span></label>`;
    main.innerHTML = top("Tetapan") + `<div class="seg three3" role="group" aria-label="Bahagian tetapan">${[["laman", "Laman"], ["link", "Link"], ["sistem", "Sistem"]].map(([k, n]) => `<button type="button" data-sp="${k}">${n}</button>`).join("")}</div><form id="f" novalidate data-in="laman">
      <section class="panel"><h2>${ic("type")}Teks laman</h2><label>Tajuk utama<input name="headline" value="${esc(s.headline)}" maxlength="90"></label>
        <label>Notis di bawah laman<small>Maklumkan penonton yang link anda link referral</small><textarea name="disclosure">${esc(s.disclosure)}</textarea></label>${s.disclosure ? "" : `<p style="margin-top:10px"><button type="button" class="btn putih" id="notis">${ic("plus")}Guna notis asal</button></p>`}</section>
      <section class="panel"><h2>${ic("link")}Akaun anda</h2>${i("youtube", "Channel YouTube", "https://www.youtube.com/@nama", brand("youtube"))}${i("tiktok", "Profil TikTok", "https://www.tiktok.com/@nama", brand("tiktok"))}${i("telegram", "Telegram", "Kosongkan jika tiada", ic("chat"))}${i("whatsapp", "WhatsApp", "Contohnya https://wa.me/60…", ic("chat"))}</section>
      <section class="panel"><h2>${ic("users")}Iklan</h2><label>E-mel untuk pengiklan<small>Keluar di bawah laman. Kosongkan untuk sembunyikan.</small><span class="with">${ic("chat")}<input name="email" type="email" autocapitalize="off" value="${esc(s.email || "")}"></span></label></section>
      <p class="err" role="alert" style="margin-top:12px"></p><div class="save"><button class="btn hijau">${ic("check")}Simpan tetapan</button></div></form>
      <div data-in="link"><section class="panel"><h2>${ic("share")}Link untuk video dan bio</h2><p class="soft small" style="margin:-6px 0 6px">Guna link ini supaya statistik tahu pengunjung datang dari mana.</p>
      ${[["YouTube", "yt", brand("youtube")], ["TikTok", "tt", brand("tiktok")], ["Instagram", "ig", ic("img")], ["Facebook", "fb", ic("users")], ["Threads", "threads", ic("chat")]].map(([n, q, m]) => `<div class="copy">${m}<span><b>${n}</b><small>${esc(base)}?dari=${q}</small></span><button type="button" class="key biru" data-l="${esc(base)}?dari=${q}" aria-label="Salin link ${n}">${ic("copy")}</button></div>`).join("")}<p style="margin-top:12px"><button type="button" class="btn putih" id="vl">${ic("play")}Link khas untuk setiap video</button></p></section></div>
      <div data-in="sistem" id="sis"><section class="panel" id="bak"><h2>${ic("save")}Sandaran</h2><p class="soft small" style="margin:-6px 0 6px">App, tetapan dan link video disimpan sendiri setiap pagi. Tersalah buang atau ubah? Pulihkan dari sini.</p><div id="bl"><p class="soft">Memuatkan…</p></div><p style="margin-top:12px"><button type="button" class="btn putih" id="bn">${ic("plus")}Sandarkan sekarang</button></p></section></div>`;
    const pick = () => { main.querySelectorAll("[data-sp]").forEach(b => b.setAttribute("aria-pressed", b.dataset.sp === spart)); main.querySelectorAll("[data-in]").forEach(x => (x.hidden = x.dataset.in !== spart)); };
    pick(); main.querySelector(".three3").onclick = e => { const b = e.target.closest("[data-sp]"); if (b) { spart = b.dataset.sp; pick(); } };
    if (!matchMedia("(display-mode:standalone)").matches && !navigator.standalone) {
      $("#sis").insertAdjacentHTML("beforeend", `<section class="panel inst"><img src="img/admin-192.png" alt="" width="60" height="60"><div><b>Pasang Admin di telefon</b><p class="soft small"></p></div><button type="button" class="btn oren" id="pasang">${ic("save")}Pasang</button></section>`);
      const say = main.querySelector(".inst p"), how = IW.ios ? "Buka halaman ini di Safari, tekan Share, kemudian Add to Home Screen." : "Tekan menu tiga titik di Chrome, kemudian Add to Home screen.";
      const show = window.IW_PASANG = () => { say.textContent = window.IW_BIP ? "Ikon jingga, berbeza daripada ikon laman biasa." : how; $("#pasang").hidden = !window.IW_BIP; }; show();
      $("#pasang").onclick = async () => { const p = window.IW_BIP; if (!p) return; p.prompt(); const c = await p.userChoice; window.IW_BIP = null; if (c.outcome === "accepted") { main.querySelector(".inst").remove(); window.IW_PASANG = null; toast("Admin sedang dipasang"); } else show(); };
    }
    $("#sis").insertAdjacentHTML("beforeend", `<p style="margin-top:16px"><button type="button" class="btn putih" id="out">${ic("exit")}Log keluar</button></p>`);
    $("#out").onclick = () => { IW.logout(); start(); };
    baks();
    const DEF = "Sesetengah link di sini ialah link referral. Saya mungkin dapat komisen bila anda mendaftar, tanpa kos tambahan kepada anda. Ganjaran dan syarat ditentukan oleh setiap app. Ini bukan nasihat kewangan.";
    $("#vl").onclick = () => { go("stats"); vlinks(); };
    if ($("#notis")) $("#notis").onclick = e => { $("#f").disclosure.value = DEF; e.currentTarget.remove(); };
    main.querySelectorAll("[data-l]").forEach(b => b.onclick = () => navigator.clipboard.writeText(b.dataset.l).then(() => { b.innerHTML = ic("check"); setTimeout(() => (b.innerHTML = ic("copy")), 1800); toast("Link disalin"); }, () => toast("Tekan lama link untuk salin")));
    $("#f").onsubmit = async e => {
      e.preventDefault(); const f = e.target, n = { ...s }, err = f.querySelector(".err"); err.textContent = "";
      for (const k of ["headline", "youtube", "tiktok", "telegram", "whatsapp", "disclosure", "email"]) n[k] = f.elements[k].value.trim();
      for (const k of ["youtube", "tiktok", "telegram", "whatsapp"]) { if (n[k] && !/^[a-z]+:/i.test(n[k])) n[k] = "https://" + n[k]; if (n[k] && !IW.url(n[k])) { err.textContent = "Link " + k + " tidak sah."; return f.elements[k].focus(); } }
      if (n.email && !/^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(n.email)) { err.textContent = "E-mel iklan tidak sah."; return f.elements.email.focus(); }
      try { await IW.saveSettings(n); D.settings = n; settings(); toast("Tetapan disimpan"); } catch (x) { err.textContent = x.message; }
    };
  }
  async function baks() {
    const when = t => new Date(t).toLocaleString("ms-MY", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
    const list = async () => {
      let l; try { l = await IW.backups(); } catch (x) { if ($("#bl")) $("#bl").innerHTML = `<p class="err">${esc(x.message)}</p>`; return; }
      if ($("#bl")) $("#bl").innerHTML = l.length ? `<ol class="rank">${l.map(b => `<li><div class="g"><b><span>${esc(when(b.at))}</span></b><div class="m"><span>${esc(b.note)}, ${num(+b.apps)} app</span></div></div><span class="act"><button type="button" class="key hijau" data-down="${+b.id}" aria-label="Muat turun sandaran ${esc(when(b.at))}">${ic("save")}</button><button type="button" class="btn oren" data-back="${+b.id}" data-w="${esc(when(b.at))}">Pulihkan</button></span></li>`).join("")}</ol>` : `<p class="soft">Belum ada sandaran.</p>`;
    };
    list();
    $("#bn").onclick = async e => { const b = e.currentTarget; b.disabled = true; try { await IW.backup(); await list(); toast("Sandaran disimpan"); } catch (x) { toast(x.message, true); } b.disabled = false; };
    $("#bl").onclick = async e => {
      const b = e.target.closest("button"); if (!b) return; b.disabled = true;
      try {
        if (b.dataset.down) { const d = await IW.backupData(+b.dataset.down), a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(d, null, 1)], { type: "application/json" })); a.download = `sandaran-imranwafi-${d.at.slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5e3); }
        else if (await ask(`Pulihkan app dan tetapan seperti pada ${b.dataset.w}? Perubahan selepas itu akan diganti. Keadaan sekarang disimpan dahulu.`, "Pulihkan")) { const n = await IW.restore(+b.dataset.back); tab = "apps"; await start(); toast(num(+n) + " app dipulihkan"); return; }
      } catch (x) { toast(x.message, true); } b.disabled = false;
    };
  }
  $("#tabs").onclick = e => { const b = e.target.closest("button"); if (b) { sorting = false; go(b.dataset.t); } };
  if (IW.remote && "serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
  start();
})();
