(function () {
  const $ = s => document.querySelector(s), { esc } = IW, main = $("#main");
  let D = null, tab = "stats", days = 30, src = "", raw = null;
  const demo = IW.remote ? "" : `<p class="info"><b>Mod cubaan.</b> Perubahan dan statistik hanya disimpan dalam pelayar ini. Pengunjung lain belum nampak perubahan anda sehingga database disambungkan.</p>`;
  const toast = m => { const t = $("#toast"); t.textContent = m; clearTimeout(t.t); t.t = setTimeout(() => (t.textContent = ""), 3200); };
  const num = n => n.toLocaleString("ms-MY");
  const ask = m => new Promise(r => { const d = $("#ask"); d.querySelector("p").textContent = m; d.returnValue = ""; d.showModal(); d.onclick = e => { if (e.target.value) d.close(e.target.value); }; d.onclose = () => r(d.returnValue === "y"); });
  const fail = (e, retry) => { if (!IW.loggedIn()) return login(e.message); main.innerHTML = `<p class="err">${esc(e.message)}</p><p style="margin-top:12px"><button class="btn">Cuba lagi</button></p>`; main.querySelector("button").onclick = retry; };

  function login(msg) {
    $("#tabs").hidden = $("#out").hidden = true;
    main.innerHTML = `<form id="f"><h1>Log masuk admin</h1><label>E-mel<input name="e" type="email" autocomplete="username" required></label><label>Kata laluan<input name="p" type="password" autocomplete="current-password" required></label><p class="err" role="alert" style="margin:14px 0">${esc(msg || "")}</p><button class="btn">Log masuk</button></form>`;
    $("#f").onsubmit = async e => {
      e.preventDefault(); const f = e.target, b = f.querySelector("button"); b.disabled = true;
      try { await IW.login(f.e.value.trim(), f.p.value); start(); } catch (x) { f.querySelector(".err").textContent = x instanceof TypeError ? "Tiada sambungan ke database. Semak internet anda." : x.message; b.disabled = false; }
    };
  }
  async function start() {
    if (!IW.loggedIn()) return login();
    $("#tabs").hidden = false; $("#out").hidden = !IW.remote; main.innerHTML = `<p class="soft">Memuatkan…</p>`;
    try { D = await IW.load(true); go(tab); } catch (e) { fail(e, start); }
  }
  function go(t) {
    tab = t; document.querySelectorAll("#tabs button").forEach(b => b.setAttribute("aria-selected", b.dataset.t === t));
    ({ stats, apps, settings })[t](); scrollTo(0, 0);
  }

  /* ---------- Statistik ---------- */
  const ACT = { copy: "Salin kod", link: "Buka link app", detail: "Buka butiran app", video_youtube: "Tonton di YouTube", video_tiktok: "Tonton di TikTok", share: "Kongsi app", youtube: "Profil YouTube", tiktok: "Profil TikTok", telegram: "Telegram", whatsapp: "WhatsApp" };
  const PLACE = { featured: "Pemilih app (atas)", list: "Senarai app", detail: "Dalam butiran app", header: "Menu atas" };
  const SRC = { youtube: "YouTube", tiktok: "TikTok", instagram: "Instagram", facebook: "Facebook", threads: "Threads", telegram: "Telegram", whatsapp: "WhatsApp", carian: "Carian Google dan lain-lain", "laman lain": "Laman web lain", terus: "Terus atau tidak diketahui" };
  const appName = id => { const a = D.apps.find(x => x.id === id); return a ? a.name : id + " (dibuang)"; };
  let region; try { region = new Intl.DisplayNames(["ms"], { type: "region" }); } catch (e) {}
  const land = c => { try { return c && c !== "XX" && c !== "T1" ? region.of(c) : "Tidak diketahui"; } catch (e) { return c; } };
  const sum = (rows, key) => { const m = new Map(); rows.forEach(r => { const k = key(r); m.set(k, (m.get(k) || 0) + r.n); }); return [...m].sort((a, b) => b[1] - a[1]); };
  const bars = (title, list) => { const mx = Math.max(1, ...list.map(x => x[1])); return `<section><h2>${title}</h2>${list.slice(0, 8).map(([k, n]) => `<div class="hbar"><div><span>${esc(k)}</span><b>${num(n)}</b></div><i style="width:${n / mx * 100}%"></i></div>`).join("") || `<p class="soft">Belum ada data.</p>`}</section>`; };

  async function stats() {
    main.innerHTML = demo + `<p class="soft">Mengira statistik…</p>`;
    try { raw = await IW.stats(days); if (tab === "stats") drawStats(); } catch (e) { fail(e, stats); }
  }
  function drawStats() {
    const rows = raw.rows.filter(r => !src || r.source === src), clicks = rows.filter(r => r.action !== "view"), T = a => a.reduce((s, r) => s + r.n, 0);
    const total = T(clicks), only = a => T(clicks.filter(r => r.action === a)), diff = raw.prev_clicks ? Math.round((total - raw.prev_clicks) / raw.prev_clicks * 100) : null;
    const per = days === 1 ? "hari ini" : days + " hari lepas";
    const ids = [...new Set(clicks.filter(r => r.app).map(r => r.app))].map(id => { const r = clicks.filter(x => x.app === id), g = a => T(r.filter(x => x.action === a)); return { id, d: g("detail"), c: g("copy"), l: g("link"), t: T(r) }; }).sort((a, b) => b.t - a.t);
    main.innerHTML = demo + `<div class="filters"><select id="d" aria-label="Tempoh">${[[1, "Hari ini"], [7, "7 hari"], [30, "30 hari"], [90, "90 hari"], [365, "1 tahun"]].map(([v, n]) => `<option value="${v}"${v === days ? " selected" : ""}>${n}</option>`).join("")}</select>
      <select id="s" aria-label="Sumber pengunjung"><option value="">Semua sumber</option>${Object.entries(SRC).map(([k, n]) => `<option value="${k}"${k === src ? " selected" : ""}>${n}</option>`).join("")}</select></div>
      <div class="total"><b>${num(total)}</b>jumlah klik ${per}${!src && diff !== null ? `<br><span class="soft">${diff === 0 ? "Sama dengan" : (diff > 0 ? "Naik " : "Turun ") + num(Math.abs(diff)) + "% berbanding"} tempoh sebelumnya</span>` : ""}</div>
      <dl class="facts">${src ? `<div><dt>Lawatan</dt><dd>${num(T(rows.filter(r => r.action === "view")))}</dd></div>` : `<div><dt>Pengunjung</dt><dd>${num(raw.visitors)}</dd></div>`}<div><dt>Kod disalin</dt><dd>${num(only("copy"))}</dd></div><div><dt>Link app dibuka</dt><dd>${num(only("link"))}</dd></div></dl>
      ${!raw.rows.length ? `<p style="margin-top:28px">Belum ada klik dalam tempoh ini. Letak link laman anda dalam penerangan video dan bio TikTok, kemudian semak semula di sini.</p>` : `
      ${days > 1 ? `<h2>Klik setiap ${days > 90 ? "minggu" : "hari"}</h2><div class="chart" id="ch"></div>` : ""}
      <h2>Klik mengikut app</h2>${ids.length ? `<div class="scroll"><table><thead><tr><th>App</th><th>Butiran</th><th>Salin kod</th><th>Buka link</th><th>Semua</th></tr></thead><tbody>${ids.map(x => `<tr><td>${esc(appName(x.id))}</td><td>${num(x.d)}</td><td>${num(x.c)}</td><td>${num(x.l)}</td><td>${num(x.t)}</td></tr>`).join("")}</tbody></table></div>` : `<p class="soft">Belum ada klik pada app.</p>`}
      <div class="split">${bars("Butang yang diklik", sum(clicks, r => ACT[r.action] || r.action))}${bars("Kedudukan klik di laman", sum(clicks, r => PLACE[r.place] || "Lain-lain"))}
      ${bars("Datang dari mana", sum(clicks, r => SRC[r.source] || r.source || "Tidak diketahui"))}${bars("Peranti", sum(clicks, r => r.device || "Tidak diketahui"))}${IW.remote ? bars("Negara", sum(clicks, r => land(r.country))) : ""}</div>
      <p style="margin-top:28px"><button class="btn ghost" id="csv">Muat turun CSV</button></p>`}`;
    $("#d").onchange = e => { days = +e.target.value; stats(); };
    $("#s").onchange = e => { src = e.target.value; drawStats(); };
    if ($("#csv")) $("#csv").onclick = () => {
      const cell = v => { v = String(v ?? ""); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
      const t = [["Tarikh", "Tindakan", "App", "Kedudukan", "Sumber", "Peranti", "Negara", "Bilangan"], ...rows.map(r => [r.d, r.action === "view" ? "Lawatan" : ACT[r.action], r.app ? appName(r.app) : "", PLACE[r.place] || "", SRC[r.source] || r.source, r.device, r.country, r.n])].map(r => r.map(cell).join(",")).join("\n");
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + t], { type: "text/csv" })); a.download = `statistik-imranwafi-${days}-hari.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5e3);
    };
    if ($("#ch")) chart($("#ch"), clicks);
  }
  function chart(el, clicks) {
    const m = {}; clicks.forEach(r => (m[r.d] = (m[r.d] || 0) + r.n));
    let pts = IW.lastDays(days).map(d => ({ d, n: m[d] || 0 }));
    if (days > 90) { const w = []; while (pts.length) { const c = pts.splice(-7); w.unshift({ d: c[0].d, n: c.reduce((s, x) => s + x.n, 0) }); } pts = w; }
    const W = el.clientWidth, H = 190, b = 24, mx = Math.max(1, ...pts.map(p => p.n)), step = W / pts.length, bw = Math.max(1.5, Math.min(26, step - 2)), h = n => n / mx * (H - b - 22);
    const f = d => new Date(d + "T00:00:00").toLocaleDateString("ms-MY", { day: "numeric", month: "short" }), pk = pts.reduce((a, p, i) => p.n > pts[a].n ? i : a, 0);
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Klik paling tinggi ${mx} pada ${f(pts[pk].d)}"><line x1="0" x2="${W}" y1="${H - b}" y2="${H - b}" stroke="#D5D9F2"/>${pts.map((p, i) => {
      const x = i * step + (step - bw) / 2, y = H - b - h(p.n), r = Math.min(4, bw / 2, h(p.n));
      return `<g data-i="${i}">${p.n ? `<path class="bar1" d="M${x} ${H - b}V${y + r}Q${x} ${y} ${x + r} ${y}H${x + bw - r}Q${x + bw} ${y} ${x + bw} ${y + r}V${H - b}Z"/>` : ""}<rect class="hit" x="${i * step}" y="0" width="${step}" height="${H}"/></g>`; }).join("")}
      ${pts[pk].n ? `<text x="${Math.min(W - 14, Math.max(14, pk * step + step / 2))}" y="${H - b - h(mx) - 6}" text-anchor="middle">${num(mx)}</text>` : ""}<text x="0" y="${H - 4}">${f(pts[0].d)}</text><text x="${W}" y="${H - 4}" text-anchor="end">${f(pts[pts.length - 1].d)}</text></svg>`;
    const tip = document.createElement("div"); tip.className = "tip"; tip.hidden = true; el.append(tip);
    const on = e => { const g = e.target.closest("g[data-i]"); if (!g) return; const i = +g.dataset.i; tip.hidden = false; tip.textContent = `${f(pts[i].d)}: ${num(pts[i].n)} klik`; tip.style.left = Math.min(W - 62, Math.max(62, i * step + step / 2)) + "px"; };
    el.onpointermove = on; el.onpointerdown = on; el.onpointerleave = () => (tip.hidden = true);
  }

  /* ---------- App ---------- */
  const vars = a => `--c:${IW.hex(a.color)};--ci:${IW.ink(a.color)}`;
  const arrow = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  function apps() {
    main.innerHTML = demo + `<div class="row between"><h1>${D.apps.length} app</h1><button class="btn" id="new">Tambah app</button></div>
      <ul class="list">${D.apps.map((a, i) => `<li style="${vars(a)}">${IW.logo(a)}<button class="t" data-e="${i}"><b>${esc(a.name)}</b><span class="soft small">${[a.published ? "" : "Disembunyikan", a.featured ? "Tunjuk dahulu" : "", IW.expired(a) ? "Promosi tamat" : "", a.code || "Tiada kod", a.vids ? a.vids.total + " video" : a.playlist ? "Playlist sedang dibaca" : ""].filter(Boolean).map(esc).join(", ")}</span></button>
      <span class="mv"><button data-u="${i}" aria-label="Naikkan ${esc(a.name)}"${i ? "" : " disabled"}>${arrow("M6 14l6-6 6 6")}</button><button data-d="${i}" aria-label="Turunkan ${esc(a.name)}"${i < D.apps.length - 1 ? "" : " disabled"}>${arrow("M6 10l6 6 6-6")}</button><button data-e="${i}" aria-label="Edit ${esc(a.name)}">${arrow("M4 20l1-4L16 5l3 3L8 19z")}</button></span></li>`).join("") || `<li>Belum ada app. Tekan “Tambah app” untuk mula.</li>`}</ul>`;
    $("#new").onclick = () => edit(null);
    main.querySelector(".list").onclick = async e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.e) return edit(D.apps[b.dataset.e]);
      const i = +(b.dataset.u ?? b.dataset.d), j = b.dataset.u ? i - 1 : i + 1, old = D.apps, n = [...old]; [n[i], n[j]] = [n[j], n[i]];
      D.apps = n; apps(); try { await IW.reorder(n); } catch (x) { D.apps = old; apps(); toast(x.message); }
    };
  }
  const slug = n => { const b = n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\+/g, "-plus").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "app"; let s = b, i = 2; while (D.apps.some(a => a.id === s)) s = b + "-" + i++; return s; };
  function edit(app) {
    const a = app || { published: true, color: "#FFC93C", cta: "Buka app", terms: [], steps: [] }, v = k => esc(a[k] || ""); let icon = a.icon || "";
    main.innerHTML = `<form id="f" novalidate><h1>${app ? "Edit app" : "Tambah app"}</h1>
      <label>Nama app<input name="name" value="${v("name")}" maxlength="60" required></label>
      <label>Ganjaran<small>Keluar di bawah nama app, contohnya RM10 percuma</small><input name="reward" value="${v("reward")}" maxlength="90"></label>
      <div class="two"><label>Kod referral<small>Kosongkan jika tiada kod</small><input name="code" value="${v("code")}" maxlength="40" autocapitalize="off" autocorrect="off" spellcheck="false"></label>
      <label>Kategori<small>Contohnya Simpanan, Pelaburan, Kreatif</small><input name="category" value="${v("category")}" maxlength="24" list="cl"></label></div><datalist id="cl">${[...new Set(D.apps.map(x => x.category).filter(Boolean))].map(c => `<option value="${esc(c)}">`).join("")}</datalist>
      <label>Link app<input name="link" type="url" inputmode="url" value="${v("link")}" placeholder="https://"></label>
      <label>Teks butang link<input name="cta" value="${v("cta")}" maxlength="18"></label>
      <div class="lab">Logo<small>PNG atau JPG segi empat sama</small><div class="row" style="margin-top:7px"><span id="pic" style="${vars(a)}"></span><button type="button" class="btn ghost" id="pick">Pilih gambar</button><button type="button" id="nopic" class="small" style="text-decoration:underline;padding:10px 0">Buang logo</button><input type="file" id="file" accept="image/*" hidden></div></div>
      <label>Warna tiket<input name="color" type="color" value="${IW.hex(a.color)}"></label>
      <label>Syarat<small>Satu syarat setiap baris</small><textarea name="terms">${esc((a.terms || []).join("\n"))}</textarea></label>
      <label>Cara dapatkan ganjaran<small>Satu langkah setiap baris</small><textarea name="steps">${esc((a.steps || []).join("\n"))}</textarea></label>
      <label>Playlist YouTube<small>Tampal link playlist app ini. Video terbaru dalam playlist akan keluar sendiri pada tiket.</small><input name="playlist" type="url" inputmode="url" value="${v("playlist")}" placeholder="https://www.youtube.com/playlist?list="></label>
      <label>Link video YouTube<small>Satu video sahaja, jika tiada playlist</small><input name="youtube" type="url" inputmode="url" value="${v("youtube")}" placeholder="https://"></label>
      <label>Link video TikTok<input name="tiktok" type="url" inputmode="url" value="${v("tiktok")}" placeholder="https://"></label>
      <div class="two"><label>Tarikh tamat promosi<small>Kosongkan jika tiada tarikh</small><input name="expires" type="date" value="${v("expires")}"></label>
      <label>Label<small>Contohnya Baru atau Terhad</small><input name="badge" value="${v("badge")}" maxlength="16"></label></div>
      <div style="margin-top:22px"><label class="check" style="margin:0"><input type="checkbox" name="published"${a.published ? " checked" : ""}>Tunjuk di laman</label><label class="check" style="margin:8px 0 0"><input type="checkbox" name="featured"${a.featured ? " checked" : ""}>Tunjuk dahulu dalam pemilih di atas</label></div>
      <p class="err" role="alert" style="margin-top:14px"></p>
      <div class="save row"><button class="btn">Simpan app</button><button type="button" class="btn ghost" id="back">Batal</button>${app ? `<button type="button" class="push" id="del">Buang app</button>` : ""}</div></form>`;
    scrollTo(0, 0);
    const f = $("#f"), err = f.querySelector(".err"), pic = () => { const c = { color: f.color.value, name: f.name.value, icon }; $("#pic").style.cssText = vars(c); $("#pic").innerHTML = IW.logo(c); $("#nopic").hidden = !icon; };
    pic(); f.color.oninput = pic; f.name.oninput = pic; $("#pick").onclick = () => $("#file").click(); $("#nopic").onclick = () => { icon = ""; pic(); };
    $("#file").onchange = async e => {
      const file = e.target.files[0]; if (!file) return;
      try {
        const u = URL.createObjectURL(file), im = new Image(); im.src = u; await im.decode();
        const c = document.createElement("canvas"); c.width = c.height = 160; const x = c.getContext("2d"), s = Math.min(im.naturalWidth, im.naturalHeight);
        x.imageSmoothingQuality = "high"; x.drawImage(im, (im.naturalWidth - s) / 2, (im.naturalHeight - s) / 2, s, s, 0, 0, 160, 160); URL.revokeObjectURL(u);
        icon = c.toDataURL("image/webp", .88); if (!icon.startsWith("data:image/webp")) icon = c.toDataURL("image/png");
        if (!app) { // cadangkan warna tiket daripada logo
          const p = x.getImageData(0, 0, 160, 160).data, t = [0, 0, 0, 0];
          for (let i = 0; i < p.length; i += 16) { const [r, g, b, al] = p.slice(i, i + 4), w = al > 200 ? ((Math.max(r, g, b) - Math.min(r, g, b)) / 255) ** 2 : 0; t[0] += r * w; t[1] += g * w; t[2] += b * w; t[3] += w; }
          if (t[3] > 60) f.color.value = "#" + t.slice(0, 3).map(z => Math.round(z / t[3]).toString(16).padStart(2, "0")).join("");
        }
        pic(); err.textContent = "";
      } catch (x) { err.textContent = "Gambar ini tidak dapat dibaca. Cuba fail PNG atau JPG."; }
      e.target.value = "";
    };
    $("#back").onclick = () => go("apps");
    if (app) $("#del").onclick = async () => {
      if (!await ask(`Buang ${app.name}? App ini akan hilang dari laman dan tidak boleh dikembalikan.`)) return;
      try { await IW.removeApp(app.id); D.apps = D.apps.filter(x => x !== app); go("apps"); toast("App dibuang"); } catch (x) { err.textContent = x.message; }
    };
    f.onsubmit = async e => {
      e.preventDefault(); const g = k => f.elements[k].value.trim(), lines = k => g(k).split("\n").map(x => x.trim()).filter(Boolean);
      const bad = (k, m) => { err.textContent = m; f.elements[k].focus(); };
      if (!g("name")) return bad("name", "Isi nama app.");
      for (const [k, n] of [["link", "Link app"], ["youtube", "Link YouTube"], ["tiktok", "Link TikTok"]]) {
        if (g(k) && !/^[a-z][a-z0-9+.-]*:/i.test(g(k))) f.elements[k].value = "https://" + g(k);
        if (g(k) && !IW.url(g(k))) return bad(k, n + " tidak sah. Salin link penuh yang bermula dengan https://");
      }
      if (g("playlist") && !IW.listId(g("playlist"))) return bad("playlist", "Link playlist tidak sah. Buka playlist di YouTube, tekan Share dan salin linknya.");
      if (!g("code") && !g("link")) return bad("link", "Isi kod referral atau link app.");
      const n = { ...a, id: a.id || slug(g("name")), sort: app ? a.sort : Math.max(-1, ...D.apps.map(x => x.sort ?? 0)) + 1, icon, terms: lines("terms"), steps: lines("steps"), published: f.published.checked, featured: f.featured.checked };
      for (const k of ["name", "reward", "code", "category", "link", "cta", "color", "youtube", "tiktok", "playlist", "expires", "badge"]) n[k] = g(k);
      const b = f.querySelector(".save .btn"); b.disabled = true; err.textContent = "";
      if (IW.listId(n.playlist) !== IW.listId(a.playlist)) delete n.vids;
      try { await IW.saveApp(n); if (!n.vids && n.playlist) IW.syncVideos().catch(() => {}); const i = D.apps.indexOf(app); i < 0 ? D.apps.push(n) : (D.apps[i] = n); go("apps"); toast("App disimpan"); } catch (x) { err.textContent = x.message; b.disabled = false; }
    };
  }

  /* ---------- Tetapan ---------- */
  function settings() {
    const s = D.settings, i = (k, n, h) => `<label>${n}<small>${h}</small><input name="${k}" type="url" inputmode="url" value="${esc(s[k])}"></label>`, base = new URL("./", location.href).href.split("?")[0];
    main.innerHTML = demo + `<form id="f" novalidate><h1>Tetapan laman</h1><label>Tajuk utama<input name="headline" value="${esc(s.headline)}" maxlength="90"></label>
      ${i("youtube", "Link channel YouTube", "https://www.youtube.com/@nama")}${i("tiktok", "Link profil TikTok", "https://www.tiktok.com/@nama")}${i("telegram", "Link Telegram", "Kosongkan jika tiada")}${i("whatsapp", "Link WhatsApp", "Contohnya https://wa.me/60…")}
      <label>Notis di bawah laman<textarea name="disclosure">${esc(s.disclosure)}</textarea></label><p class="err" role="alert" style="margin-top:14px"></p><div class="save row"><button class="btn">Simpan tetapan</button></div></form>
      <h2>Link untuk video dan bio</h2><p class="soft">Guna link ini supaya statistik tahu pengunjung datang dari mana.</p>
      ${[["YouTube", "yt"], ["TikTok", "tt"], ["Instagram", "ig"], ["Facebook", "fb"], ["Threads", "threads"]].map(([n, q]) => `<div class="row between" style="padding:12px 0;border-top:1px solid var(--line)"><span style="min-width:0;overflow-wrap:anywhere"><b>${n}</b><br><span class="soft small">${esc(base)}?dari=${q}</span></span><button class="btn ghost" data-l="${esc(base)}?dari=${q}">Salin</button></div>`).join("")}`;
    main.querySelectorAll("[data-l]").forEach(b => b.onclick = () => navigator.clipboard.writeText(b.dataset.l).then(() => toast("Link disalin"), () => toast("Tekan lama link untuk salin")));
    $("#f").onsubmit = async e => {
      e.preventDefault(); const f = e.target, n = { ...s }, err = f.querySelector(".err"); err.textContent = "";
      for (const k of ["headline", "youtube", "tiktok", "telegram", "whatsapp", "disclosure"]) n[k] = f.elements[k].value.trim();
      for (const k of ["youtube", "tiktok", "telegram", "whatsapp"]) { if (n[k] && !/^[a-z]+:/i.test(n[k])) n[k] = "https://" + n[k]; if (n[k] && !IW.url(n[k])) { err.textContent = "Link " + k + " tidak sah."; return f.elements[k].focus(); } }
      try { await IW.saveSettings(n); D.settings = n; settings(); toast("Tetapan disimpan"); } catch (x) { err.textContent = x.message; }
    };
  }
  $("#tabs").onclick = e => { const b = e.target.closest("button"); if (b) go(b.dataset.t); };
  $("#out").onclick = () => { IW.logout(); login(); };
  start();
})();
