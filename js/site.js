(async function () {
  const $ = s => document.querySelector(s), { esc, url } = IW;
  // Dibuka dalam preview Admin: klik tidak dikira, dan app yang sedang diedit dipaparkan walaupun belum disimpan
  let pv = false, draft = null; try { if (parent !== window && parent.IW_PV) { pv = true; draft = parent.IW_DRAFT ? JSON.parse(JSON.stringify(parent.IW_DRAFT)) : null; } } catch (e) {}
  // Klik dalam halaman koleksi disimpan dengan ID koleksi itu ("k:<id>"), supaya statistik boleh dipecahkan
  const track = pv ? () => {} : (a, id, p) => IW.track(a, id, kol && !/^(k:|story|collab)/.test(p || "") ? "k:" + kol.id : p);
  const way = IW.route(), page = document.body.dataset.app || ""; // halaman app sendiri, contohnya /luno/
  const { apps, settings: s, social = {}, works = {}, hot = [], questions = [], stories = [], collections = [], failed } = await IW.loadPublic();
  const dk = draft && draft.kol; if (dk) draft = null;
  // Koleksi: senarai app mengikut fungsi, setiap satu ada halaman sendiri (/tabung/). Item merujuk app dalam laman, atau membawa maklumat sendiri.
  // Kadar yang sudah tamat turun ke bawah dan angkanya tidak lagi ditunjukkan
  const lapse = a => IW.expired({ expires: a.until }), extra = new Map(), full = k => (k.items || []).map(i => { const { app, ...x } = i; if (app) { const a = apps.find(y => y.id === app); return a ? { ...a, tag: x.tag, stat: x.stat, note: x.note, until: x.until, pick: x.pick, own: false } : null; } extra.set(x.id, x); return { ...x, own: true }; }).filter(Boolean).sort((a, b) => lapse(a) - lapse(b));
  const kols = collections.map(k => ({ ...k, list: full(k) })).filter(k => k.list.length); let kol = dk ? { ...dk, list: full(dk) } : !page && way.app ? kols.find(k => k.slug === way.app) : null;
  if (!kol) document.body.classList.remove("kol"); // halaman lama bagi koleksi yang sudah disorok
  const find = id => apps.find(a => a.id === id) || extra.get(id);
  // Link pendek app jadi laman utama dengan tiket terbuka
  if (!page && !kol && (way.app || way.via)) try { history.replaceState(null, "", (IW.remote ? "/" : location.pathname) + (way.app ? "#" + way.app : "")); } catch (e) {}
  if (draft) { const i = apps.findIndex(a => a.id === draft.id); i < 0 ? apps.push(draft) : (apps[i] = draft); }
  let cat = "", q = "", sort = "";

  // Tajuk utama dimuatkan dalam satu baris; jika terlalu panjang untuk dibaca, ia kembali kepada dua baris
  // Kecilkan huruf sehingga muat sebaris. Di bawah saiz minimum, tajuk kembali kepada dua baris.
  const fit = h => {
    h.classList.add("one"); h.style.fontSize = ""; const w = h.clientWidth, base = parseFloat(getComputedStyle(h).fontSize), need = h.scrollWidth;
    if (need <= w) return; const z = Math.floor(base * w / need * 10) / 10 - .1;
    if (z >= h.min) h.style.fontSize = z + "px"; else h.classList.remove("one");
  };
  const lines = new Set(), oneLine = (h, min) => { h.min = min; lines.add(h); fit(h); };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => lines.forEach(fit));
  let wide = innerWidth; addEventListener("resize", () => { if (innerWidth !== wide) { wide = innerWidth; lines.forEach(fit); } });
  if (!page && !kol) { $("#headline").textContent = s.headline; oneLine($("#headline"), 21); }
  $("#disclosure").textContent = s.disclosure;
  /* Logo channel dan kiraan langsung. Digit bergolek bila angka berubah. */
  const short = n => { const [d, u] = n >= 1e6 ? [1e6, "M"] : n >= 1e3 ? [1e3, "K"] : [1, ""]; return (Math.floor(n / d * 10 + 1e-6) / 10) + u; };
  const NET = { youtube: ["YouTube", "subscriber"], tiktok: ["TikTok", "follower"] };
  const stat = k => url(s[k]) ? `<a href="${esc(url(s[k]))}" target="_blank" rel="noopener" data-a="${k}" data-p="header" data-n="${k}"><img src="img/${k}.jpg" alt="" width="40" height="40"><span><b class="odo" aria-hidden="true"></b><small>${NET[k][1]}</small></span></a>` : "";
  const logo = IW.img(social.logo);
  $("#me").innerHTML = stat("youtube") + stat("tiktok"); $("#me").hidden = !$("#me").innerHTML;
  $("#ava").innerHTML = logo ? `<img class="ava" src="${esc(logo)}" alt="" width="46" height="46">` : "";
  const shown = IW.ls.get("counts") || {};
  function digits(el, text) {
    const form = text.replace(/\d/g, "0");
    if (el.dataset.f !== form) { el.dataset.f = form; el.innerHTML = [...text].map(c => /\d/.test(c) ? `<i><s>${"0123456789".split("").map(n => `<u>${n}</u>`).join("")}</s></i>` : `<em>${c}</em>`).join(""); el.offsetWidth; }
    const col = el.querySelectorAll("s"); [...text.replace(/\D/g, "")].forEach((n, i) => { col[i].style.transform = `translateY(-${n * 10}%)`; });
  }
  function counts(c) {
    if (!c) return;
    for (const k in NET) {
      const el = document.querySelector(`[data-n=${k}]`), n = +c[k], old = shown[k]; if (!el || !(n > 0)) continue;
      const t = short(n); el.setAttribute("aria-label", `${t} ${NET[k][1]} ${NET[k][0]}`); digits(el.querySelector(".odo"), t);
      if (old && old !== n) {
        const d = document.createElement("span"), up = n > old; d.className = "delta " + (up ? "up" : "down"); d.textContent = (up ? "+" : "\u2212") + Math.abs(n - old).toLocaleString("ms-MY");
        el.querySelectorAll(".delta").forEach(x => x.remove()); el.append(d); setTimeout(() => d.remove(), 4000);
      }
      shown[k] = n;
    }
    IW.ls.set("counts", shown);
  }
  requestAnimationFrame(() => counts(social));
  const poll = () => { if (!document.hidden) IW.social().then(counts, () => {}); };
  setInterval(poll, 6e4); document.addEventListener("visibilitychange", poll);
  addEventListener("iw-counts", e => counts(e.detail));

  /* Kongsi laman: menu kongsi telefon, atau salin link jika tiada */
  $("#share").onclick = async e => {
    const b = e.currentTarget, u = IW.home + "/" + (kol ? kol.slug : ""); track("share", null, "header");
    if (navigator.share) return navigator.share({ title: "ImranWafi", text: kol ? kol.title : "Kod referral dan link app dari video Imran Wafi", url: u }).catch(() => {});
    const m = (await copy(u)) ? "Link disalin" : u.replace("https://", "").replace(/\/$/, ""); b.dataset.tip = m; $("#live").textContent = m; clearTimeout(b.t); b.t = setTimeout(() => delete b.dataset.tip, 2400);
  };

  /* Paparan biasa dan gelap */
  function theme(m, save) {
    if (m === "gelap") document.documentElement.dataset.theme = m; else delete document.documentElement.dataset.theme;
    document.querySelectorAll("#theme button").forEach(b => b.setAttribute("aria-pressed", b.dataset.m === m));
    $("meta[name=theme-color]").content = m === "gelap" ? "#061C38" : "#04204A";
    if (!save) return; IW.ls.set("theme", m);
    document.querySelectorAll("[data-v]").forEach(el => { const a = find(el.dataset.v); if (a) vars(a).split(";").forEach(p => { const [k, v] = p.split(":"); el.style.setProperty(k, v); }); });
  }
  theme(IW.ls.get("theme") === "gelap" ? "gelap" : "biasa");
  $("#theme").onclick = e => { const b = e.target.closest("button"); if (b) theme(b.dataset.m, true); };

  $("#social").innerHTML = [["telegram", "Telegram"], ["whatsapp", "WhatsApp"]]
    .filter(([k]) => url(s[k])).map(([k, n]) => `<a href="${esc(url(s[k]))}" target="_blank" rel="noopener" data-a="${k}" data-p="header">${n}</a>`).join("");

  const vars = a => { const c = IW.tint(a.color), i = IW.ink(c); return `--c:${c};--ci:${i};--cg:${i === "#FFFFFF" ? "#06234A" : "#FFFFFF"}`; };
  const COPY = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 9h11v11H9zM15 9V4H4v11h5"/></svg>`;
  const stub = (a, p) => {
    const l = IW.link(a), go = l ? `<a class="go${a.code ? "" : " full"}" href="${esc(l)}" target="_blank" rel="noopener sponsored" data-a="${a.code ? "both" : "link"}" data-p="${p}">${a.code ? "Salin &amp; buka app" : esc(a.cta || "Buka app")}</a>` : "";
    const code = a.code ? `<button class="code${a.code.length > 9 ? " long" : ""}" data-a="copy" data-p="${p}"><b>${esc(a.code)}</b><span>Salin kod</span></button>` : "";
    return code || go ? `<div class="stub">${code}${go}</div>` : "";
  };
  // Ganjaran pada hujung tiket: jumlah RM dibesarkan, ayat lain kekal kecil
  const cut = a => /^(.*?)\s*(RM\s?\d[\d,.]*|\d+\s?%|\d+(?:\.\d+)?\s?g\b)\s*(.*)$/i.exec((a.reward || "").trim());
  const worth = a => { const m = cut(a); return m && /^RM/i.test(m[2]) ? parseFloat(m[2].replace(/[^\d.]/g, "")) || 0 : 0; };
  const prize = a => {
    const m = cut(a); if (!m) return `<span class="amt"><small class="only">${esc(a.reward || a.category || "Lihat")}</small></span>`;
    const pre = m[1].replace(/^(dapat|ganjaran|extra|bonus)\b\s*/i, "").replace(/^sehingga$/i, "hingga"), big = m[2].replace(/\s/g, "");
    return `<span class="amt">${pre ? `<small>${esc(pre)}</small>` : ""}<b${big.length > 5 ? ' class="s"' : ""}>${esc(big)}</b>${m[3] ? `<small>${esc(m[3])}</small>` : ""}</span>`;
  };
  // Promosi hampir tamat naik ke atas, yang sudah tamat turun ke bawah
  const rank = a => IW.expired(a) ? 99 : IW.soon(a) ? IW.left(a) - 10 : 0;
  apps.forEach((a, i) => (a.pos = i)); apps.sort((a, b) => rank(a) - rank(b) || a.pos - b.pos);

  const badge = a => IW.expired(a) ? ` <span class="badge">Promosi tamat</span>` : IW.soon(a) ? ` <span class="badge soon">${IW.soon(a)}</span>` : a.badge ? ` <span class="badge">${esc(a.badge)}</span>` : "";
  const meta = a => `<span class="meta">${esc(a.category)}</span>${badge(a)}`;
  const until = a => a.expires && !IW.expired(a) ? `Sah hingga ${esc(IW.date(a.expires))}` : "";
  const block = (t, tag, v) => v && v.length ? `<h3>${t}</h3><${tag}>${v.map(x => `<li>${esc(x)}</li>`).join("")}</${tag}>` : "";
  /* Video daripada playlist YouTube app ini, terbaru dahulu */
  const ago = d => d < 1 ? "hari ini" : d < 7 ? d + " hari lepas" : d < 30 ? Math.floor(d / 7) + " minggu lepas" : d < 365 ? Math.floor(d / 30) + " bulan lepas" : d < 9999 ? Math.floor(d / 365) + " tahun lepas" : "";
  const reel = (a, p) => {
    const l = a.vids && a.vids.data.filter(v => /^[\w-]{11}$/.test(v.id)), k = IW.listId(a.playlist); if (!l || !l.length || !k) return "";
    const n = +a.vids.total || l.length, all = `https://www.youtube.com/playlist?list=${k}`;
    return `<h3>Video tutorial</h3><div class="reel">${l.map(v => `<a href="https://www.youtube.com/watch?v=${v.id}&amp;list=${k}" target="_blank" rel="noopener" data-a="video_youtube" data-p="${p}"><span class="pic"><img src="${esc(IW.img(v.x) || `https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`)}" alt="" width="320" height="180" loading="lazy"><i>${esc(v.d || "")}</i></span><b>${esc(v.t)}</b><small>${ago(+v.a)}</small></a>`).join("")}${n > l.length ? `<a class="all" href="${all}" target="_blank" rel="noopener" data-a="video_youtube" data-p="${p}"><span class="pic">Semua<br>${n} video</span></a>` : ""}</div>`;
  };
  /* Maklum balas kod: satu jawapan setiap penonton, boleh ditukar */
  const said = IW.ls.get("kod") || {}, mineOf = a => said[a.id] && said[a.id].code === (a.code || a.link) ? said[a.id] : null;
  const good = a => { const w = works[a.id]; return w && +w.yes >= 3 && !IW.failing(w) ? +w.yes : 0; };
  const tick = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4.5 4.5L19 7"/></svg>`;
  const askText = a => a.code ? "Berjaya guna kod ini?" : "Berjaya daftar guna link ini?";
  const poll2 = a => { const m = mineOf(a), n = good(a); return `<div class="kod" data-kod="${esc(a.id)}"><p><b>${m ? "Terima kasih!" : askText(a)}</b>${n ? `<small>${n} orang berjaya</small>` : m && !m.ok ? "<small>Saya akan semak kod ini</small>" : ""}</p><button data-ok="1" aria-pressed="${!!m && m.ok}">Ya</button><button data-ok="0" aria-pressed="${!!m && !m.ok}">Tidak</button></div>`; };
  /* Langkah boleh ditanda dan diingati dalam telefon penonton */
  const did = IW.ls.get("langkah") || {}, doneOf = a => (did[a.id] && did[a.id].n === a.steps.length ? did[a.id].d : []);
  // Langkah yang menyebut nama butang lama ikut nama butang sebenar
  const say = (a, x) => (a.code && a.link ? x.replace(/^Tekan butang .+ di halaman ini$/i, "Tekan “Salin & buka app” di halaman ini") : x);
  const steps = a => { if (!a.steps || !a.steps.length) return ""; const d = doneOf(a); return `<div class="steps" data-steps="${esc(a.id)}"><h3>Cara dapatkan ganjaran</h3><ol>${a.steps.map((x, i) => `<li><button data-step="${i}" aria-pressed="${d.includes(i)}"><i>${d.includes(i) ? tick : i + 1}</i><span>${esc(say(a, x))}</span></button></li>`).join("")}</ol></div>`; };
  function mark(id, i) {
    const a = apps.find(x => x.id === id), d = new Set(doneOf(a)); d.has(i) ? d.delete(i) : d.add(i);
    did[id] = { n: a.steps.length, d: [...d] }; IW.ls.set("langkah", did);
    document.querySelectorAll(`[data-steps="${id}"] [data-step="${i}"]`).forEach(b => { b.setAttribute("aria-pressed", d.has(i)); b.firstElementChild.innerHTML = d.has(i) ? tick : i + 1; });
  }
  /* Soal jawab: soalan keluar selepas dijawab. Soalan sendiri diingati dalam telefon penonton. */
  const mineQ = IW.ls.get("tanya") || [];
  const qa = a => {
    const l = questions.filter(q => q.app_id === a.id), w = mineQ.filter(q => q.app === a.id && !l.some(x => x.id === q.id));
    return `<div class="qa" data-qa="${esc(a.id)}"><h3>Soal jawab</h3>${l.length ? `<dl>${l.map(q => `<div><dt>${esc(q.body)}${mineQ.some(x => x.id === q.id) ? " <em>Soalan anda</em>" : ""}</dt><dd>${esc(q.answer)}</dd></div>`).join("")}</dl>` : ""}${w.length ? `<dl>${w.map(q => `<div class="wait"><dt>${esc(q.body)}</dt><dd>Menunggu jawapan</dd></div>`).join("")}</dl>` : ""}
      <form><textarea name="q" rows="1" maxlength="200" placeholder="Tanya tentang ${esc(a.name)}" aria-label="Tanya tentang ${esc(a.name)}"></textarea><button>Tanya</button></form><p class="say" role="status"></p></div>`;
  };
  document.addEventListener("focusin", e => { if (e.target.matches(".qa textarea")) e.target.closest(".qa").classList.add("open"); });
  document.addEventListener("input", e => { if (e.target.matches(".qa textarea")) { e.target.style.height = "auto"; e.target.style.height = e.target.scrollHeight + 4 + "px"; } });
  document.addEventListener("submit", async e => {
    const box = e.target.closest(".qa"); if (!box) return; e.preventDefault();
    const id = box.dataset.qa, a = apps.find(x => x.id === id), t = e.target.q.value.trim(), b = e.target.querySelector("button"), say = m => (box.querySelector(".say").textContent = m); if (!t) return e.target.q.focus();
    b.disabled = true;
    try {
      const x = await IW.askApp(id, t, IW.visitor());
      if (x.state === "ok") { mineQ.push({ id: x.id, app: id, body: t }); IW.ls.set("tanya", mineQ.slice(-30)); document.querySelectorAll(`[data-qa="${id}"]`).forEach(y => (y.outerHTML = qa(a))); const n = document.querySelector(sheet.open ? `#sheet [data-qa="${id}"] .say` : `[data-qa="${id}"] .say`); if (n) n.textContent = "Soalan dihantar. Jawapan akan keluar di sini."; return; }
      say({ salah: "Tulis soalan yang lebih jelas, sekurang-kurangnya 5 huruf.", link: "Soalan tidak boleh ada link atau e-mel.", nombor: "Buang nombor telefon atau nombor akaun dari soalan anda.", had: "Had soalan hari ini sudah penuh. Cuba lagi esok." }[x.state] || "");
    } catch (x) { say("Soalan tidak dapat dihantar. Semak internet dan cuba lagi."); }
    b.disabled = false;
  });
  const more = (a, p) => {
    const v = (k, n) => url(a[k]) ? `<a href="${esc(url(a[k]))}" target="_blank" rel="noopener" data-a="video_${k}" data-p="${p}">Tonton di ${n}</a>` : "";
    return `${block("Syarat", "ul", a.terms)}${steps(a)}${reel(a, p)}${until(a) ? `<p class="meta">${until(a)}</p>` : ""}
      <div class="links">${v("youtube", "YouTube")}${v("tiktok", "TikTok")}<button data-a="share" data-p="${p}">Kongsi app ini</button>${a.id === page ? "" : `<a href="/${esc(IW.slug(a))}/">Halaman ${esc(a.name)}</a>`}</div>${poll2(a)}${qa(a)}`;
  };

  /* Tiket dalam senarai: tertutup dahulu, terbuka bila ditekan */
  const opened = new Set();
  // Viral: 3 app paling banyak diklik dalam 30 hari, kosong sehingga klik mencukupi
  const top3 = new Map(hot.filter(x => apps.some(a => a.id === x.app && !IW.expired(a))).slice(0, 3).map((x, i) => [x.app, i + 1]));
  const viral = a => { const n = top3.get(a.id); return n ? `<span class="v3"><svg class="api" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.6 1.200c.5 4.200 6.600 6.700 6.600 13a7.200 7.200 0 0 1-14.400 0c0-3.200 1.500-5 2.900-6.900.3 1.700 1 2.600 2 3.100-.3-3.500.4-6.800 2.900-9.200z"/></svg><i aria-hidden="true">${n}</i><span class="sr">Viral, nombor ${n} paling banyak diklik</span></span>` : ""; };
  const ticket = a => { const o = opened.has(a.id), k = esc(a.id); return `<article class="ticket${o ? " on" : ""}${IW.expired(a) ? " old" : ""}" data-id="${k}" data-v="${k}" style="${vars(a)}">
    <h3 class="row"><button class="hit" data-t aria-expanded="${o}" aria-controls="p-${k}" aria-label="${esc(a.name + ", " + (a.reward || a.category))}"></button><span class="lg">${IW.logo(a)}${viral(a)}</span><span class="who"><b>${esc(a.name)}${good(a) ? `<span class="okk" title="${good(a)} orang berjaya">${tick}${good(a)}<span class="sr"> orang berjaya</span></span>` : ""}</b><span class="slot">${a.code ? `<button class="chip" data-a="copy" data-p="chip" aria-label="Salin kod ${esc(a.code)}"><b${a.code.length > 9 ? ' class="l"' : ""}>${esc(a.code)}</b>${COPY}</button>` : IW.link(a) ? `<a class="chip" href="${esc(IW.link(a))}" target="_blank" rel="noopener sponsored" data-a="link" data-p="chip" aria-label="Buka link ${esc(a.name)}"><b>Buka link</b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 5H5v14h14v-5M14 4h6v6M20 4l-9 9"/></svg></a>` : `<span class="sub">${esc(a.category)}</span>`}</span>${badge(a)}</span><svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 10l6 6 6-6"/></svg>${prize(a)}</h3>
    <div class="fold" id="p-${k}"${o ? "" : " inert"}><div><div class="body">${more(a, "list")}</div>${stub(a, "list")}</div></div></article>`; };

  /* Pemilih app: leret logo, tiket di bawah bertukar */
  // App pilihan bermula di tengah supaya ada logo di kiri dan kanan
  const order = apps.filter(a => !IW.expired(a)).sort((a, b) => (b.id === page) - (a.id === page) || !!b.featured - !!a.featured), start = Math.floor(order.length / 2);
  const line = [...order.slice(order.length - start), ...order.slice(0, order.length - start)], rail = $("#rail"); let now = -1;
  function choose(i) {
    if (i === now || !line[i]) return; now = i; const a = line[i];
    rail.querySelectorAll("button").forEach((b, n) => b.setAttribute("aria-pressed", n === i));
    $("#prev").disabled = i === 0; $("#next").disabled = i === line.length - 1;
    
    $("#chosen").innerHTML = `<article class="ticket big" data-id="${esc(a.id)}" data-v="${esc(a.id)}" style="${vars(a)}"><div class="body"><p class="nm"><b>${esc(a.name)}</b> ${meta(a)}</p><p class="reward">${esc(a.reward || a.name)}</p><button class="more" data-a="detail" data-p="featured">${a.vids && a.vids.total ? `Cara, syarat dan ${+a.vids.total} video` : "Cara dan syarat"}</button></div>${stub(a, "featured")}</article>`;
  }
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches, step = () => rail.firstElementChild.offsetWidth;
  const slide = i => { i = Math.max(0, Math.min(line.length - 1, i)); choose(i); hold = i; rail.scrollTo({ left: i * step(), behavior: calm ? "auto" : "smooth" }); };
  let hold = null, raf = 0;
  // Sudut, saiz dan ketebalan setiap logo ikut jaraknya dari tengah
  function pose() {
    const w = step(), x = rail.scrollLeft;
    [...rail.children].forEach((b, i) => {
      const d = i - x / w, n = Math.max(-1, Math.min(1, d)), a = Math.min(1, Math.abs(d)), far = Math.min(4, Math.abs(d));
      if (far >= 4 && b.far) return; b.far = far >= 4;
      const s = b.style;
      s.setProperty("--ry", (-34 * n).toFixed(1) + "deg"); s.setProperty("--sc", (1.34 - .36 * a - .03 * far).toFixed(3));
      s.setProperty("--e", (n * -1.5).toFixed(2) + "px"); s.setProperty("--y", (far * 2.5).toFixed(1) + "px"); s.zIndex = 9 - Math.round(far * 2);
    });
  }
  if (line.length > 1 && !kol) {
    $("#pick").hidden = false; $("#all-h").hidden = false;
    rail.innerHTML = line.map((a, i) => `<button data-i="${i}" data-v="${esc(a.id)}" aria-label="${esc(a.name)}" style="${vars(a)};--k:${i % 5}"><span class="tile"><span class="float">${IW.logo(a)}</span></span></button>`).join("");
    // Bila dibuka, logo berpusing masuk sekali sebelum berhenti pada app pilihan
    choose(start); hold = start; rail.scrollLeft = Math.max(0, start - (calm ? 0 : 3)) * step(); pose();
    if (!calm) requestAnimationFrame(() => rail.scrollTo({ left: start * step(), behavior: "smooth" }));
    new IntersectionObserver(([e]) => rail.classList.toggle("still", !e.isIntersecting)).observe(rail);
    addEventListener("resize", pose);
    rail.onclick = e => { const b = e.target.closest("button"); if (!b) return; slide(+b.dataset.i); track("detail", line[b.dataset.i].id, "featured"); };
    rail.addEventListener("scroll", () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { pose(); const i = Math.round(rail.scrollLeft / step()); if (hold !== null) { if (i === hold) hold = null; return; } choose(i); }); }, { passive: true });
    for (const t of ["pointerdown", "wheel", "touchstart"]) rail.addEventListener(t, () => (hold = null), { passive: true });
    $("#prev").onclick = () => slide(now - 1); $("#next").onclick = () => slide(now + 1);
  }

  // Kumpulan besar: sepuluh kategori kecil jadi empat
  const GROUP = { "Bank": "Bank & e-wallet", "Simpanan": "Bank & e-wallet", "E-wallet": "Bank & e-wallet", "Pelaburan": "Pelaburan", "Crypto": "Pelaburan", "Travel": "Travel & insurans", "Insurans": "Travel & insurans", "Jana duit": "Ganjaran & diskaun", "Makan & beli": "Ganjaran & diskaun" };
  const group = a => GROUP[a.category] || a.category || "Lain-lain";

  /* Carian turut mencari tajuk video. Tajuk dimuatkan bila kotak carian disentuh. */
  let titles = null, loading = null;
  const loadTitles = () => loading || (loading = IW.titles().then(r => {
    const seen = new Set(); titles = [];
    for (const x of r) { const a = apps.find(y => y.id === x.app_id); if (a) for (const v of x.titles || []) if (/^[\w-]{11}$/.test(v.id) && !seen.has(v.id)) { seen.add(v.id); titles.push({ ...v, app: a }); } }
    titles.sort((x, y) => x.a - y.a); if (q) draw();
  }).catch(() => { loading = null; }));
  function search() {
    if (q.length < 2 || !titles) return []; const w = q.split(/\s+/);
    return titles.filter(v => { const t = (v.t + " " + v.app.name).toLowerCase(); return w.every(x => t.includes(x)); }).slice(0, 20).map(v => `<a href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener" data-id="${esc(v.app.id)}" data-a="video_youtube" data-p="search"><span class="pic"><img src="${esc(IW.img(v.x) || `https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`)}" alt="" width="320" height="180" loading="lazy"><i>${esc(v.d || "")}</i></span><span><b>${esc(v.t)}</b><small>${esc(v.app.name)}, ${ago(+v.a)}</small></span></a>`);
  }

  const groups = [...new Set(apps.map(group))];
  const top30 = new Map(hot.map((x, i) => [x.app, i])), born = a => Date.parse(a.created_at) || 0, oldest = Math.min(...apps.map(born));
  const ORDER = { "": null, laku: (a, b) => (top30.get(a.id) ?? 999) - (top30.get(b.id) ?? 999), ganjaran: (a, b) => worth(b) - worth(a), baru: (a, b) => born(b) - born(a) };
  // "Paling laku" keluar bila klik sudah cukup, "Baru" bila ada app yang ditambah kemudian
  const orders = [["", "Pilihan Imran"], hot.length > 2 && ["laku", "Paling laku"], ["ganjaran", "Ganjaran tertinggi"], apps.some(a => born(a) - oldest > 864e5) && ["baru", "Baru"]].filter(Boolean);
  const pickOrder = $("#order select"); pickOrder.innerHTML = orders.map(([k, n]) => `<option value="${k}">${n}</option>`).join(""); $("#order").hidden = apps.length < 6 || orders.length < 2;
  // Selepas memilih dengan jari, fokus dilepaskan supaya tiada kotak tertinggal
  let byTouch = false; pickOrder.addEventListener("pointerdown", () => (byTouch = true)); pickOrder.addEventListener("keydown", () => (byTouch = false));
  pickOrder.onchange = () => { sort = pickOrder.value; draw(); if (byTouch) pickOrder.blur(); };

  function draw() {
    const list = sort ? [...apps].sort((a, b) => (IW.expired(a) - IW.expired(b)) || ORDER[sort](a, b) || a.pos - b.pos) : apps;
    const rest = list.filter(a => (!cat || group(a) === cat) && (!q || [a.name, a.category, a.reward, a.code].join(" ").toLowerCase().includes(q)));
    $("#cats").hidden = !!q || groups.length < 2;
    const vids = search(); $("#vids").hidden = !vids.length; $(".vlist").innerHTML = vids.join("");
    $("#senarai").innerHTML = rest.map(ticket).join("") ||
      (failed ? `<p class="note">Senarai app tidak dapat dimuatkan. <button data-r>Cuba lagi</button></p>`
        : q || cat ? `<p class="note">${vids.length ? "Tiada app yang sepadan, tetapi ada video di bawah." : "Tiada app atau video yang sepadan."} <button data-x>Tunjuk semua app</button>${q ? ` <button data-w>Cadangkan “${esc(q)}”</button>` : ""}</p>`
        : `<p class="note">Belum ada app dalam senarai ini.</p>`);
    document.querySelectorAll("#cats button").forEach(b => b.setAttribute("aria-pressed", b.dataset.c === cat));
  }
  $("#find").hidden = apps.length < 6;
  $("#cats").innerHTML = ["", ...groups].map(g => `<button data-c="${esc(g)}">${esc(g || "Semua")}</button>`).join("");
  // Bar carian melekat di atas; selepas menapis, senarai bermula betul-betul di bawahnya
  const bar = $("#find"), toList = () => { const y = $("#senarai").getBoundingClientRect().top + scrollY - bar.offsetHeight; if (scrollY > y) scrollTo(0, y); };
  $("#cats").onclick = e => { const b = e.target.closest("button"); if (b) { cat = b.dataset.c; draw(); toList(); b.scrollIntoView({ block: "nearest", inline: "center", behavior: calm ? "auto" : "smooth" }); } };
  new IntersectionObserver(([e]) => bar.classList.toggle("stuck", !e.isIntersecting && e.boundingClientRect.top < 0)).observe($(".all-top"));
  $("#q").onfocus = loadTitles;
  $("#q").oninput = e => { q = e.target.value.trim().toLowerCase(); draw(); toList(); };
  draw();

  /* Jalur koleksi di laman utama, dan halaman koleksi */
  const fan = (l, n = 3) => `<span class="fan" aria-hidden="true">${l.slice(0, n).map(a => `<i style="${vars(a)}" data-v="${esc(a.id)}">${IW.logo(a)}</i>`).join("")}</span>`;
  const NEXT = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 6l6 6-6 6"/></svg>`, kurl = k => IW.remote ? `/${esc(k.slug)}/` : `${location.pathname}?p=/${esc(k.slug)}`;
const kcol = k => { const c = IW.hex(k.color || "#007A86"); return `--k:${c};--ki:${IW.ink(c)}`; };
  function strip(box, l) {
    box.className = l.length > 1 ? "many" : ""; box.innerHTML = l.map((k, i) => `<a href="${kurl(k)}" data-a="detail" data-p="k:${esc(k.id)}" data-k="${esc(k.slug)}" style="${kcol(k)}">${fan(k.list, l.length > 1 && l.length % 2 && i === l.length - 1 && k.title.length < 13 ? 5 : 3)}<span><b>${esc(k.title)}</b><small>${k.list.length} app</small></span>${NEXT}</a>`).join("");
    box.querySelectorAll("b").forEach(b => oneLine(b, 13.5)); box.addEventListener("click", dive);
  }
  if (!kol && !page && kols.length) { $("#kols").hidden = false; strip($("#kols"), kols); }
  const tarikh = d => IW.date(d).replace(/\s*\d{4}$/, "");
  // Hujung tiket: angka dibesarkan, contohnya "hingga 5.00% setahun"
  const end = a => { if (a.stat && lapse(a)) return `<span class="amt"><small class="only">Semak kadar terkini</small></span>`; const u = a.stat && a.until ? `<small class="hb${IW.soon({ expires: a.until }) ? " dekat" : ""}">tamat ${esc(tarikh(a.until))}</small>` : ""; const m = /^(.*?)\s*((?:RM\s?)?\d[\d,]*(?:\.\d+)?\s?%?)\s*(.*)$/i.exec((a.stat || "").trim()); return `<span class="amt">${m ? `${m[1] ? `<small>${esc(m[1])}</small>` : ""}<b${m[2].length > 4 ? ' class="s"' : ""}>${m[2]}</b>${m[3] ? `<small>${esc(m[3])}</small>` : ""}` : `<small class="only">${esc(a.stat || "")}</small>`}${u}</span>`; };
  const web = l => (/(play\.google|apps\.apple|appgallery)\./.test(l) || !/^https:\/\/(www\.)?[\w-]+(\.com|\.net|\.org)?\.my\/?$/.test(l) ? "Buka app" : "Buka web");
  const item = a => { const l = IW.link(a), old = IW.expired(a), k = "k-" + esc(a.id); return `<article class="ticket kt${a.stat ? "" : " bare"}${a.stat && lapse(a) ? " luput" : ""}" data-id="${esc(a.id)}" data-v="${esc(a.id)}" style="${vars(a)}">
      <h2 class="row"><button class="hit" data-buka aria-expanded="false" aria-controls="${k}" aria-label="${esc([a.name, a.tag, a.stat && lapse(a) ? "kadar sudah tamat" : a.stat, a.until && !lapse(a) && "tamat " + IW.date(a.until)].filter(Boolean).join(", "))}"></button><span class="lg">${IW.logo(a)}</span><span class="who"><b>${esc(a.name)}</b>${a.tag ? `<span class="sub">${esc(a.tag)}</span>` : ""}<span class="slot">${a.code ? `<button class="chip" data-a="copy" data-p="koleksi" aria-label="Salin kod ${esc(a.code)}"><b${a.code.length > 9 ? ' class="l"' : ""}>${esc(a.code)}</b>${COPY}</button>` : l ? `<a class="chip" href="${esc(l)}" target="_blank" rel="noopener" data-a="link" data-p="koleksi" aria-label="${web(l)} ${esc(a.name)}"><b>${web(l)}</b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 5H5v14h14v-5M14 4h6v6M20 4l-9 9"/></svg></a>` : ""}${a.pick ? `<span class="badge pil">Pilihan Imran</span>` : ""}</span></span><svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 10l6 6 6-6"/></svg>${end(a)}</h2>
      <div class="fold" id="${k}" inert><div><div class="kb">${a.note ? `<p>${esc(a.note)}</p>` : ""}${a.until ? `<p class="th">${lapse(a) ? `Kadar kempen tamat pada ${esc(IW.date(a.until))}.` : `Kadar ini hingga ${esc(IW.date(a.until))}.`}</p>` : ""}${!a.own && a.code && a.reward && !old ? `<button class="rw" data-a="detail" data-p="koleksi">${esc(a.reward)} dengan kod ini</button>` : ""}${l && a.code ? `<div class="do"><a class="go" href="${esc(l)}" target="_blank" rel="noopener sponsored" data-a="both" data-p="koleksi">Salin &amp; buka app</a></div>` : ""}</div></div></div></article>`; };
  const home = IW.remote ? "/" : location.pathname, homeTitle = document.title; let homeY = 0, inPage = false, depth = 0; const landed = !!kol; // landed: orang masuk terus ke halaman koleksi, jadi tiada laman utama di belakangnya
  function paintKol(k) {
    const vids = (k.videos || []).filter(v => /^[\w-]{11}$/.test(v.id)), lain = kols.filter(x => x.slug !== k.slug && x.id !== k.id);
    kol = k; $("#hero").style.setProperty("--k", IW.hex(k.color || "#007A86")); document.querySelectorAll(".bar1,.intro,.tentang").forEach(x => x.remove()); document.body.classList.add("kol"); if (!dk) document.title = k.title + " | ImranWafi";
    const h = $("#headline"); h.textContent = k.title;
    h.insertAdjacentHTML("beforebegin", `<div class="bar1"><a class="bk" href="${home}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg>Semua app</a>${vids.length ? `<button class="tv" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.500v13l11-6.500z"/></svg>${vids.length} video</button>` : ""}</div>`);
    if (k.intro) h.insertAdjacentHTML("afterend", `<p class="intro">${esc(k.intro)}</p>`);
    $("#kol").hidden = false; $("#kol").innerHTML = `<div class="tickets">${k.list.map(item).join("")}</div>${k.foot ? `<p class="kf">${esc(k.foot)}</p>` : ""}${vids.length ? `<section class="kv" tabindex="-1"><h2>Video berkaitan</h2><div class="reel">${vids.map(v => `<a href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener" data-a="video_youtube" data-p="koleksi"><span class="pic"><img src="${esc(IW.img(v.x) || `https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`)}" alt="" width="320" height="180" loading="lazy"><i>${esc(v.d || "")}</i></span><b>${esc(v.t)}</b></a>`).join("")}</div></section>` : ""}${lain.length ? `<section class="kl"><h2>Koleksi lain</h2><nav id="kols2" aria-label="Koleksi lain"></nav></section>` : ""}<a class="allb" href="${home}">Tengok semua kod app</a>`;
    if (lain.length) strip($("#kols2"), lain); if (vids.length) $(".tv").onclick = () => { const v = $(".kv"); v.focus({ preventScroll: true }); v.scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" }); };
    $("#kol").querySelectorAll(".kt").forEach((t, i) => t.style.setProperty("--n", Math.min(i, 6))); oneLine(h, 20);
  }
  if (kol) paintKol(kol);
  $("#kol").addEventListener("click", e => { const b = e.target.closest("[data-buka]"); if (!b) return; const t = b.closest(".kt"), o = !t.classList.contains("on"); t.classList.toggle("on", o); b.setAttribute("aria-expanded", o); t.querySelector(".fold").inert = !o; });
  // Koleksi dibuka di dalam laman yang sama, tanpa memuat semula. Butang back menutupnya.
  function openKol(k) {
    if (!kol) homeY = scrollY; inPage = true; if (IW.remote && !$("base")) { const b = document.createElement("base"); b.href = "/"; document.head.prepend(b); }
    history.scrollRestoration = "manual"; history.pushState({ kol: k.slug, n: ++depth }, "", kurl(k)); history.scrollRestoration = "manual"; paintKol(k); scrollTo(0, 0);
  }
  function closeKol() {
    kol = null; document.body.classList.remove("kol", "buka"); document.querySelectorAll(".bar1,.intro,.dive").forEach(x => x.remove()); $("#kol").hidden = true; $("#kol").innerHTML = "";
    document.title = homeTitle; $("#headline").textContent = s.headline; oneLine($("#headline"), 21); document.querySelectorAll("#kols b").forEach(fit); scrollTo(0, homeY); history.scrollRestoration = "auto"; requestAnimationFrame(() => scrollTo(0, homeY));
  }
  addEventListener("popstate", () => { if (dk || (!inPage && !landed)) return; depth = (history.state && history.state.n) || 0; const k = kols.find(x => x.slug === IW.route().app); if (k && (!kol || kol.slug !== k.slug)) { if (!kol) homeY = scrollY; paintKol(k); scrollTo(0, 0); } else if (!k && kol) landed ? location.reload() : closeKol(); });
  document.addEventListener("click", e => { if (kol && inPage && !landed && e.target.closest(".bk,.allb") && !(e.ctrlKey || e.metaKey || e.shiftKey)) { e.preventDefault(); history.go(-(depth || 1)); } });
  // Tekan koleksi: kad membesar jadi skrin penuh, logo berkembang, kemudian tirai naik dan tiket masuk
  function dive(e) {
    const a = e.target.closest("a"); if (!a || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); if ($(".dive")) return; const k = kols.find(x => x.slug === a.dataset.k); if (calm) return openKol(k);
    const r = a.getBoundingClientRect(), d = document.createElement("div"), n = Math.min(5, k.list.length); d.className = "dive"; d.setAttribute("aria-hidden", "true");
    d.style.cssText = `${kcol(k)};--t:${r.top}px;--r:${innerWidth - r.right}px;--b:${innerHeight - r.bottom}px;--l:${r.left}px`;
    d.innerHTML = `<div>${k.list.slice(0, 5).map((x, i) => `<i style="${vars(x)};--x:${(i - (n - 1) / 2).toFixed(1)};--d:${i * 18}ms">${IW.logo(x)}</i>`).join("")}</div><b>${esc(k.title)}</b>`; document.body.append(d);
    setTimeout(() => { openKol(k); document.body.classList.add("buka"); d.classList.add("naik"); setTimeout(() => d.remove(), 320); setTimeout(() => document.body.classList.remove("buka"), 1200); }, 380);
  }

  /* Cadangan app daripada penonton. Cadangan baru keluar selepas disemak di Admin. */
  const mine = new Set(IW.ls.get("undi") || []); let wishes = [];
  const wish = () => { $("#wish").innerHTML = wishes.map(r => `<li><button data-v-id="${+r.id}" aria-pressed="${mine.has(r.id)}" aria-label="Undi ${esc(r.name)}"${mine.has(r.id) ? " disabled" : ""}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 14l6-6 6 6"/></svg>${+r.votes}</button><span>${esc(r.name)}</span></li>`).join(""); };
  IW.requests().then(r => { wishes = r || []; wish(); }).catch(() => {});
  $("#wish").onclick = async e => {
    const b = e.target.closest("button"); if (!b) return; const id = +b.dataset.vId, r = wishes.find(x => x.id === id); b.disabled = true;
    try { const n = await IW.voteApp(id, IW.visitor()); if (n === null) throw 0; r.votes = n; mine.add(id); IW.ls.set("undi", [...mine]); wish(); $("#ask-msg").textContent = "Undi untuk " + r.name + " diterima."; } catch (x) { b.disabled = false; $("#ask-msg").textContent = "Undi tidak dapat dihantar. Cuba lagi sebentar."; }
  };
  $("#ask").hidden = false;
  $("#ask form").onsubmit = async e => {
    e.preventDefault(); const f = e.target, b = f.querySelector("button"), n = f.app.value.trim(), msg = $("#ask-msg"); if (!n) return; b.disabled = true;
    try {
      const r = await IW.requestApp(n, IW.visitor());
      msg.textContent = { menunggu: `Terima kasih. “${n}” akan keluar di sini selepas disemak.`, tunjuk: `“${n}” sudah dicadangkan, jadi undi anda ditambah.`, siap: `“${n}” sudah pernah disiapkan.`, ada: "App ini sudah ada dalam senarai.", had: "Had cadangan hari ini sudah penuh. Cuba lagi esok.", salah: "Tulis nama app sahaja, tanpa link." }[r.state] || "";
      if (r.state === "ada") show(r.app, true); if (r.state === "tunjuk") { wishes = await IW.requests(); wish(); } if (!["salah", "had"].includes(r.state)) f.reset();
    } catch (x) { msg.textContent = "Cadangan tidak dapat dihantar. Semak internet dan cuba lagi."; }
    b.disabled = false;
  };

  /* Collab: e-mel sahaja */
  const mail = /^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(s.email || "") ? s.email : "";
  if (mail) {
    const to = `href="mailto:${esc(mail)}?subject=${encodeURIComponent("Iklankan platform")}" data-a="collab" data-p="collab"`;
    $("#collab").innerHTML = `<div class="wrap"><div><h2>Iklankan platform anda</h2><a class="em" ${to}>${esc(mail)}</a></div><button class="cp" aria-label="Salin e-mel">${COPY}</button><a class="mainb" ${to}>E-mel</a></div>`;
    $("#collab").hidden = false;
    $("#collab .cp").onclick = async e => { const b = e.currentTarget, ok = await copy(mail); b.innerHTML = ok ? tick : COPY; b.classList.toggle("yes", ok); $("#live").textContent = ok ? "E-mel disalin" : ""; setTimeout(() => { b.innerHTML = COPY; b.classList.remove("yes"); }, 2000); };
  }

  /* Butiran app. Link terus: …/#id-app */
  const sheet = $("#sheet");
  function show(id, push) {
    const a = apps.find(x => x.id === id || IW.slug(x) === id); if (!a) return false;
    sheet.innerHTML = `<div class="in" data-id="${esc(a.id)}" data-v="${esc(a.id)}" style="${vars(a)}"><button class="close" aria-label="Tutup"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      <div class="head">${IW.logo(a)}<div><h2 id="sheet-name">${esc(a.name)}</h2>${meta(a)}</div></div>
      ${a.reward ? `<p class="reward">${esc(a.reward)}</p>` : ""}${more(a, "detail")}${stub(a, "detail")}</div>`;
    if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0;
    if (push) try { history.replaceState(history.state, "", location.pathname + location.search + "#" + a.id); } catch (e) {}
    return true;
  }
  sheet.addEventListener("click", e => { if (e.target === sheet || e.target.closest(".close")) sheet.close(); });
  sheet.addEventListener("close", () => { try { history.replaceState(history.state, "", location.pathname + location.search); } catch (e) {} });
  const fromHash = () => { let h = ""; try { h = decodeURIComponent(location.hash.slice(1)); } catch (e) {} if (h) show(h); };
  addEventListener("hashchange", fromHash);

  function copyNow(t) {
    const i = document.createElement("textarea"), f = document.activeElement; i.value = t; i.readOnly = true; i.style.cssText = "position:fixed;top:40%;opacity:0"; (document.querySelector("dialog[open]") || document.body).append(i); i.focus({ preventScroll: true }); i.select(); i.setSelectionRange(0, t.length);
    let ok = false; try { ok = document.execCommand("copy"); } catch (x) {} i.remove(); if (f && f.focus) f.focus({ preventScroll: true });
    if (navigator.clipboard) { navigator.clipboard.writeText(t).catch(() => {}); ok = true; } return ok;
  }
  async function copy(t) { try { await navigator.clipboard.writeText(t); return true; } catch (e) { return copyNow(t); } }
  document.addEventListener("click", async e => {
    if (e.target.closest("[data-r]")) return location.reload();
    if (e.target.closest("[data-w]")) { const f = $("#ask form"); f.app.value = $("#q").value.trim(); f.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" }); return f.app.focus({ preventScroll: true }); }
    if (e.target.closest("[data-x]")) { q = cat = ""; $("#q").value = ""; return draw(); }
    const t = e.target.closest("[data-t]");
    if (t) {
      const x = t.closest(".ticket"), id = x.dataset.id, o = !opened.has(id);
      o ? opened.add(id) : opened.delete(id);
      x.classList.toggle("on", o); t.setAttribute("aria-expanded", o); x.querySelector(".fold").inert = !o;
      if (o) track("detail", id, "list");
      return;
    }
    const k = e.target.closest("[data-ok]"); if (k) return vote(k.closest("[data-kod]").dataset.kod, k.dataset.ok === "1");
    if (e.target.closest("[data-later]")) { $("#prompt").hidden = true; return IW.ls.del("cuba"); }
    const st = e.target.closest("[data-step]"); if (st) return mark(st.closest("[data-steps]").dataset.steps, +st.dataset.step);
    const b = e.target.closest("[data-a]"); if (!b) return;
    const box = b.closest("[data-id]"), id = box && box.dataset.id, act = b.dataset.a;
    track(act, id, b.dataset.p);
    if ((act === "copy" || act === "link" || act === "both") && !extra.has(id) && !mineOf(apps.find(a => a.id === id))) IW.ls.set("cuba", { id, t: Date.now() });
    if (act === "detail" && id) show(id, true);
    if (act === "both") { // salin dahulu, kemudian pautan membuka app seperti biasa
      const t = b.textContent, ok = copyNow(find(id).code); b.textContent = ok ? "Kod disalin" : t; $("#live").textContent = ok ? "Kod disalin" : "";
      setTimeout(() => (b.textContent = "Salin & buka app"), 3000);
    }
    if (act === "copy" && b.classList.contains("chip")) {
      const c = find(id).code, ok = await copy(c), m = ok ? "Disalin" : "Tekan lama"; b.innerHTML = `<b>${m}</b>${ok ? tick : ""}`; b.classList.toggle("yes", ok); $("#live").textContent = ok ? "Kod disalin" : m;
      clearTimeout(b.t); b.t = setTimeout(() => { b.innerHTML = `<b${c.length > 9 ? ' class="l"' : ""}>${esc(c)}</b>${COPY}`; b.classList.remove("yes"); }, 2200);
    } else if (act === "copy") {
      const ok = await copy(apps.find(a => a.id === id).code), m = ok ? "Kod disalin" : "Tekan lama kod untuk salin";
      b.querySelector("span").textContent = m; $("#live").textContent = m; if (ok) box.classList.add("torn");
      clearTimeout(b.t); b.t = setTimeout(() => { b.querySelector("span").textContent = "Salin kod"; box.classList.remove("torn"); }, 3000);
    }
    if (act === "share") {
      const u = IW.short(apps.find(a => a.id === id));
      if (navigator.share) navigator.share({ title: apps.find(a => a.id === id).name, url: u }).catch(() => {});
      else b.textContent = (await copy(u)) ? "Link disalin" : u;
    }
  });
  async function vote(id, ok) {
    const a = apps.find(x => x.id === id), old = said[id], w = works[id] || (works[id] = { yes: 0, yes14: 0, no14: 0 });
    if (mineOf(a) && old.ok === ok) return;
    const paint = () => { document.querySelectorAll(`[data-kod="${id}"]`).forEach(x => (x.outerHTML = poll2(a))); };
    try {
      const n = await IW.voteCode(id, IW.visitor(), ok); if (n === null) throw 0; w.yes = n;
      said[id] = { ok, code: a.code || a.link }; IW.ls.set("kod", said); IW.ls.del("cuba"); paint();
      $("#live").textContent = "Terima kasih, jawapan anda diterima.";
      if (!$("#prompt").hidden) { $("#prompt").innerHTML = `<p><b>Terima kasih!</b> ${ok ? "Jawapan anda bantu penonton lain." : "Saya akan semak kod ini."}</p>`; setTimeout(() => ($("#prompt").hidden = true), 2600); }
    } catch (x) { $("#live").textContent = "Jawapan tidak dapat dihantar."; if (!$("#prompt").hidden) $("#prompt p").textContent = "Jawapan tidak dapat dihantar. Cuba lagi sebentar."; }
  }
  // Bila penonton kembali selepas menyalin kod atau membuka app, tanya sekali
  function remind() {
    const c = IW.ls.get("cuba"); if (document.hidden || !c || sheet.open) return;
    const age = Date.now() - c.t, a = apps.find(x => x.id === c.id); if (!a || age > 7 * 864e5) return IW.ls.del("cuba"); if (age < 8e3 || mineOf(a)) return;
    $("#prompt").innerHTML = `${IW.logo(a)}<p><b>Berjaya dengan ${esc(a.name)}?</b></p><div data-kod2><button data-later>Belum cuba</button></div>`;
    $("#prompt [data-kod2]").insertAdjacentHTML("afterbegin", `<span data-kod="${esc(a.id)}"><button data-ok="1">Ya</button><button data-ok="0">Tidak</button></span>`);
    $("#prompt").style.cssText = vars(a); $("#prompt").hidden = false;
  }
  document.addEventListener("visibilitychange", remind); setTimeout(remind, 1500);

  /* Pasang di skrin utama */
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) && !/FBAN|FBAV|Instagram|musical_ly|Bytedance/i.test(ua), box = $("#pasang");
  const inApp = matchMedia("(display-mode:standalone)").matches || navigator.standalone; let bip = window.IW_BIP || null;
  const offer = () => { box.hidden = !!inApp || !!IW.ls.get("pasang") || !(bip || ios || !IW.remote); }; offer();
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); bip = e; offer(); });
  addEventListener("appinstalled", () => (box.hidden = true));
  box.onclick = async e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.no !== undefined) { IW.ls.set("pasang", 1); return offer(); }
    if (bip) { bip.prompt(); await bip.userChoice; bip = window.IW_BIP = null; return offer(); }
    $("#pasang-msg").textContent = ios ? "Tekan butang Share di Safari, kemudian pilih Add to Home Screen." : "Dalam laman sebenar, telefon akan tanya “Pasang app?” di sini.";
  };
  if (IW.remote && "serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});

  /* Story: gambar 24 jam. Cincin pada gambar profil berkelip sehingga semua story ditengok. */
  const live = stories.filter(x => Date.parse(x.expires_at) > Date.now());
  if (live.length) {
    const dlg = $("#story"), pics = new Map(), read = new Set(IW.ls.get("tengok") || []), liked = new Set(IW.ls.get("suka") || []), HATI = `<path d="M12 20.500S3.500 15.600 3.500 9.400A4.700 4.700 0 0 1 12 6.700a4.700 4.700 0 0 1 8.500 2.700C20.500 15.600 12 20.500 12 20.500z"/>`, HOLD = 6000, btn = document.createElement("button");
    const fetchPic = x => { if (!pics.has(x.id)) pics.set(x.id, IW.storyImg(x.id).then(u => IW.img(u) || Promise.reject()).catch(() => { pics.delete(x.id); return ""; })); return pics.get(x.id); };
    btn.className = "brand"; btn.id = "ring"; $("#ava").closest("a").replaceWith(btn);
    btn.innerHTML = `<span id="ava"><i>${logo ? `<img class="ava" src="${esc(logo)}" alt="" width="54" height="54">` : `<img class="ava" src="img/app-192.png" alt="" width="54" height="54">`}</i><em>Story</em></span>`;
    const paint = () => { const n = live.filter(x => !read.has(x.id)).length; btn.classList.toggle("new", n > 0); btn.setAttribute("aria-label", n ? `Tengok ${n} story baru` : "Tengok story semula"); };
    paint(); let at = 0, run = null, left = 0, since = 0, down = null, turn = 0, typing = false;
    const ago = t => { const m = Math.max(1, Math.round((Date.now() - Date.parse(t)) / 6e4)); return m < 60 ? m + " minit lepas" : Math.floor(m / 60) + " jam lepas"; };
    const pause = () => { if (!run) return; clearTimeout(run); run = null; left -= Date.now() - since; dlg.classList.add("hold"); };
    const play = () => { if (run || typing || !dlg.open || !left) return; since = Date.now(); run = setTimeout(() => { run = null; go(at + 1); }, Math.max(60, left)); dlg.classList.remove("hold"); };
    async function go(i) {
      clearTimeout(run); run = null; left = 0; typing = false; if (i >= live.length) return dlg.close(); at = Math.max(0, i); const me = ++turn, x = live[at], a = apps.find(y => y.id === x.app_id), l = a && IW.link(a);
      dlg.classList.remove("hold");
      dlg.innerHTML = `<div class="sf"${a ? ` data-id="${esc(a.id)}"` : ""}><div class="spic"><p>Memuatkan…</p></div>
        <div class="bars" aria-hidden="true">${live.map((_, j) => `<i${j < at ? ' class="d"' : ""}></i>`).join("")}</div>
        <div class="who2"><img src="${esc(logo || "img/app-192.png")}" alt="" width="40" height="40"><span><b>ImranWafi</b><small>${ago(x.created_at)}</small></span><button data-kongsi aria-label="Kongsi story" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 3a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM6 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM18 16a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM8.200 10.800l7.600-4.100M8.200 13.200l7.600 4.100"/></svg></button><button data-close aria-label="Tutup story"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
        <button class="zone" data-prev aria-label="Story sebelum"></button><button class="zone" data-next aria-label="Story seterusnya"></button>
        <div class="foot">${x.caption ? `<p>${esc(x.caption)}</p>` : ""}${a ? (a.code ? `<div class="stub two">${stub(a, "story").replace(/^<div class="stub">|<\/div>$/g, "")}</div>` : l ? stub(a, "story") : "") : ""}
          <div class="rrow"><form class="rep" novalidate><input name="r" maxlength="200" placeholder="Balas story ini" aria-label="Balas story ini" autocomplete="off" enterkeyhint="send"><button aria-label="Hantar balasan"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg></button></form><button class="suka" data-suka aria-pressed="${liked.has(x.id)}" aria-label="Suka story ini"><svg viewBox="0 0 24 24" aria-hidden="true">${HATI}</svg></button></div><small class="rsay" role="status"></small></div></div>`;
      const st = dlg.querySelector(".stub"); if (st) st.style.cssText = vars(a);
      dlg.querySelector("[data-close]").focus({ preventScroll: true });
      const u = await fetchPic(x); if (me !== turn || !dlg.open) return; const box = dlg.querySelector(".spic");
      if (!u) { box.innerHTML = `<p>Story ini tidak dapat dibuka.</p>`; left = 2500; return play(); }
      box.innerHTML = `<img class="bg" src="${u}" alt=""><img src="${u}" alt="${esc(x.teks || x.caption || "Story ImranWafi")}">`;
      dlg.querySelector("[data-kongsi]").hidden = false;
      const bar = dlg.querySelectorAll(".bars i")[at]; bar.className = "o"; left = HOLD; if (document.hidden) { left = HOLD; dlg.classList.add("hold"); } else play();
      if (!read.has(x.id)) { read.add(x.id); IW.ls.set("tengok", [...read].slice(-60)); paint(); if (!pv && !(IW.remote && IW.loggedIn())) Promise.resolve(IW.storySeen(x.id, IW.visitor())).catch(() => {}); }
      if (live[at + 1]) fetchPic(live[at + 1]);
    }
    /* Bunyi "pop" pendek, dijana pelayar. Jika bunyi tidak disokong, like tetap berjalan. */
    let snd; const pop = async () => {
      try {
        snd = snd || new (window.AudioContext || window.webkitAudioContext)(); if (snd.state !== "running") await snd.resume();
        const t = snd.currentTime + .01, o = snd.createOscillator(), g = snd.createGain(); o.frequency.setValueAtTime(320, t); o.frequency.exponentialRampToValueAtTime(980, t + .09);
        g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.3, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + .13); o.connect(g).connect(snd.destination); o.start(t); o.stop(t + .15);
      } catch (e) {}
    };
    /* Suka: hati membesar, gelang mengembang dan hati kecil naik ke atas */
    function suka(b) {
      const x = live[at], on = !liked.has(x.id); on ? liked.add(x.id) : liked.delete(x.id); IW.ls.set("suka", [...liked].slice(-60)); b.setAttribute("aria-pressed", on); b.querySelectorAll("i").forEach(i => i.remove());
      if (on) {
        pop(); try { navigator.vibrate && navigator.vibrate(12); } catch (e) {}
        if (!calm) { const W = ["#FF4D6A", "#FF8FA3", "#FFC93C", "#FF4D6A", "#fff", "#FF8FA3", "#FF4D6A"]; b.insertAdjacentHTML("beforeend", `<i class="ring"></i>` + W.map((c, i) => `<i class="h" style="--c:${c};--x:${Math.round((i - 3) * 17 - 22 + Math.random() * 10)}px;--y:${-Math.round(100 + Math.random() * 130)}px;--r:${Math.round(Math.random() * 60 - 30)}deg;--s:${(.45 + Math.random() * .45).toFixed(2)};--d:${i * 45}ms"><svg viewBox="0 0 24 24">${HATI}</svg></i>`).join("")); setTimeout(() => b.querySelectorAll("i").forEach(i => i.remove()), 1500); }
      }
      if (!typing) { pause(); left = Math.max(left, 1800); play(); }
      if (!pv) IW.likeStory(x.id, on, IW.visitor()).catch(() => { on ? liked.delete(x.id) : liked.add(x.id); IW.ls.set("suka", [...liked]); if (b.isConnected) b.setAttribute("aria-pressed", !on); });
    }
    /* Kongsi story: gambar 1080x1920 dengan ayat, logo dan link laman di dalamnya, kerana banyak app membuang teks yang dikongsi bersama gambar */
    const linkS = x => { const a = apps.find(y => y.id === x.app_id); return a ? IW.short(a) : IW.home + "/"; }, cards = new Map();
    const pict = (src, cors) => new Promise((ok, no) => { const i = new Image(); if (cors) i.crossOrigin = "anonymous"; i.onload = () => ok(i); i.onerror = no; i.src = src; });
    async function draw(x) {
      const W = 1080, H = 1920, F = 210, u = await fetchPic(x), im = await pict(u), face = async () => { try { if (logo) return await pict(logo, !logo.startsWith("data:")); } catch (e) {} return pict("img/app-192.png"); }, me = await face();
      try { await Promise.all([document.fonts.load("700 48px Gabarito"), document.fonts.load("500 40px Gabarito")]); } catch (e) {}
      const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"), s = document.createElement("canvas"); s.width = 27; s.height = 48;
      const fill = (ctx, i, w, h) => { const k = Math.max(w / i.width, h / i.height); ctx.drawImage(i, (w - i.width * k) / 2, (h - i.height * k) / 2, i.width * k, i.height * k); };
      fill(s.getContext("2d"), im, 27, 48); g.imageSmoothingQuality = "high"; g.drawImage(s, 0, 0, W, H); g.fillStyle = "#0009"; g.fillRect(0, 0, W, H);
      // Ayat story, paling banyak 3 baris
      g.font = "600 48px Gabarito, sans-serif"; const lines = []; let l = ""; for (const w of (x.caption || "").split(/\s+/).filter(Boolean)) { const t = l ? l + " " + w : w; if (g.measureText(t).width > W - 120 && l) { lines.push(l); l = w; } else l = t; } if (l) lines.push(l);
      const T = lines.slice(0, 3), ch = T.length ? T.length * 60 + 44 : 0, ah = H - F - ch - 60, k = Math.min((W - 80) / im.width, ah / im.height), iw = im.width * k, ih = im.height * k, ix = (W - iw) / 2, iy = 40 + (ah - ih) / 2;
      const round = (a, b, w, h, q) => { g.beginPath(); g.moveTo(a + q, b); g.arcTo(a + w, b, a + w, b + h, q); g.arcTo(a + w, b + h, a, b + h, q); g.arcTo(a, b + h, a, b, q); g.arcTo(a, b, a + w, b, q); g.closePath(); };
      g.save(); round(ix, iy, iw, ih, 36); g.clip(); g.drawImage(im, ix, iy, iw, ih); g.restore();
      g.fillStyle = "#fff"; g.textAlign = "center"; T.forEach((t, i) => g.fillText(t, W / 2, H - F - ch + 58 + i * 60));
      // Sumber
      g.fillStyle = "#06234A"; g.fillRect(0, H - F, W, F); g.fillStyle = "#5BE4EA"; g.fillRect(0, H - F, W, 8); const m = H - F / 2 + 4;
      g.save(); g.beginPath(); g.arc(122, m, 62, 0, 7); g.fillStyle = "#fff"; g.fill(); g.beginPath(); g.arc(122, m, 57, 0, 7); g.clip(); g.drawImage(me, 65, m - 57, 114, 114); g.restore();
      const url = linkS(x).replace(/^https?:\/\//, "").replace(/\/$/, ""); g.textAlign = "left"; g.fillStyle = "#C9DCEB"; g.font = "500 38px Gabarito, sans-serif"; g.fillText("Kod dan link di", 214, m - 22);
      let z = 60; do g.font = `800 ${z}px Gabarito, sans-serif`; while (g.measureText(url).width > W - 270 && (z -= 2) > 30); g.fillStyle = "#fff"; g.fillText(url, 214, m + 42);
      const b = await new Promise(ok => c.toBlob(ok, "image/jpeg", .9)); if (!b) throw new Error("gambar"); return new File([b], "story-imranwafi.jpg", { type: "image/jpeg" });
    }
    const card = x => { if (!cards.has(x.id)) cards.set(x.id, draw(x).catch(e => { cards.delete(x.id); throw e; })); return cards.get(x.id); };
    dlg.addEventListener("pointerdown", e => { if (e.target.closest("[data-kongsi]")) card(live[at]).catch(() => {}); });
    async function kongsi(b) {
      const x = live[at], me = turn, u = linkS(x), n = dlg.querySelector(".rsay"), say = m => { if (me === turn && n) { n.textContent = m; n.classList.add("ok"); } }; pause(); typing = true; dlg.classList.add("hold"); b.disabled = true;
      try {
        const f = await card(x), d = { files: [f], text: (x.caption ? x.caption + "\n" : "") + "Kod dan link: " + u }; let done = false;
        if (navigator.canShare && navigator.canShare({ files: [f] })) try { await navigator.share(d); done = true; } catch (e) { if (e.name === "AbortError") done = null; }
        if (done === false) { const a = document.createElement("a"), o = URL.createObjectURL(f); a.href = o; a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(o), 2e4); const c = await copy(u); say(c ? "Gambar disimpan dan link disalin." : "Gambar disimpan. Link: " + u.replace("https://", "")); }
        if (done !== null) track("share", x.app_id || null, "story");
      } catch (e) { say("Story ini tidak dapat dikongsi. Cuba lagi."); }
      b.disabled = false; if (me === turn) { typing = false; left = Math.max(left, 2500); play(); }
    }
    /* Balas story: story berhenti semasa menaip, dan kotak naik di atas papan kekunci telefon */
    const lift = () => { const v = window.visualViewport, f = dlg.querySelector(".sf"); if (f) f.style.setProperty("--kb", (typing && v ? Math.max(0, Math.round(innerHeight - v.height - v.offsetTop)) : 0) + "px"); };
    if (window.visualViewport) ["resize", "scroll"].forEach(k => visualViewport.addEventListener(k, lift));
    dlg.addEventListener("focusin", e => { if (!e.target.closest(".rep")) return; pause(); typing = true; dlg.classList.add("hold"); dlg.querySelector(".sf").classList.add("typing"); lift(); });
    dlg.addEventListener("focusout", e => { if (!e.target.closest(".rep") || (e.relatedTarget && e.relatedTarget.closest(".rep"))) return; typing = false; const f = dlg.querySelector(".sf"); if (f) f.classList.remove("typing"); lift(); if (!down) play(); });
    dlg.addEventListener("submit", async e => {
      e.preventDefault(); const f = e.target, t = f.r.value.trim(), b = f.querySelector("button"), me = turn, say = m => { if (me === turn && f.isConnected) dlg.querySelector(".rsay").textContent = m; }; if (!t) return f.r.focus();
      b.disabled = true; say("");
      try {
        const x = pv ? { state: "pv" } : await IW.replyStory(live[at].id, t, IW.visitor());
        if (x.state === "ok" || x.state === "pv") { if (me !== turn) return; const n = dlg.querySelector(".rsay"); f.r.blur(); f.replaceWith(n); n.textContent = x.state === "ok" ? "Balasan dihantar kepada Imran." : "Ini preview, jadi balasan tidak dihantar."; n.classList.add("ok"); typing = false; dlg.querySelector(".sf").classList.remove("typing"); dlg.querySelector("[data-close]").focus({ preventScroll: true }); left = Math.max(left, 2500); return play(); }
        say({ salah: "Tulis balasan dahulu.", link: "Balasan tidak boleh ada link atau e-mel.", nombor: "Buang nombor telefon atau nombor akaun.", had: "Had balasan sudah penuh. Cuba lagi esok.", tamat: "Story ini sudah tamat." }[x.state] || "Balasan tidak dapat dihantar.");
      } catch (x) { say("Tidak dapat dihantar. Semak internet dan cuba lagi."); }
      b.disabled = false;
    });
    const start = () => { const n = live.findIndex(x => !read.has(x.id)); dlg.showModal(); document.documentElement.classList.add("lock"); try { history.pushState({ story: 1 }, ""); } catch (e) {} go(n < 0 ? 0 : n); };
    btn.onclick = start; btn.addEventListener("pointerdown", () => { fetchPic(live.find(x => !read.has(x.id)) || live[0]); });
    dlg.addEventListener("close", () => { clearTimeout(run); run = null; turn++; typing = false; dlg.innerHTML = ""; document.documentElement.classList.remove("lock"); if (history.state && history.state.story) history.back(); btn.focus({ preventScroll: true }); });
    addEventListener("popstate", () => { if (dlg.open) dlg.close(); });
    dlg.addEventListener("pointerdown", e => { if (e.target.closest(".foot,[data-close],[data-kongsi]")) return; if (typing) { e.preventDefault(); dlg.dataset.skip = 1; setTimeout(() => delete dlg.dataset.skip, 400); return document.activeElement.blur(); } down = { t: Date.now(), y: e.clientY, x: e.clientX }; pause(); });
    dlg.addEventListener("pointerup", e => { if (!down) return; const d = down; down = null; if (e.clientY - d.y > 90) return dlg.close(); if (Date.now() - d.t > 300 || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 24) { dlg.dataset.skip = 1; setTimeout(() => delete dlg.dataset.skip, 60); } play(); });
    dlg.addEventListener("pointercancel", () => { down = null; play(); });
    dlg.addEventListener("contextmenu", e => e.preventDefault());
    dlg.addEventListener("click", e => { if (e.target.closest("[data-close]")) return dlg.close(); const q = e.target.closest("[data-kongsi]"); if (q) return kongsi(q); const h = e.target.closest("[data-suka]"); if (h) return suka(h); if (dlg.dataset.skip) return; if (e.target.closest("[data-prev]")) go(at - 1); else if (e.target.closest("[data-next]")) go(at + 1); });
    dlg.addEventListener("keydown", e => { if (typing) return; if (e.key === "ArrowRight") go(at + 1); if (e.key === "ArrowLeft") go(at - 1); });
    document.addEventListener("visibilitychange", () => { if (dlg.open) document.hidden ? pause() : play(); });
  }

  let seen; try { seen = sessionStorage.getItem("iw_seen"); sessionStorage.setItem("iw_seen", "1"); } catch (e) {}
  const kseen = landed && !dk && "iw_k_" + kol.id; let fresh = !!kseen; if (kseen) try { fresh = !sessionStorage.getItem(kseen); sessionStorage.setItem(kseen, "1"); } catch (e) {}
  if (!seen || way.via || fresh) track("view", null, null);
  // Pelawat daripada enjin carian terus membaca halaman, tanpa helaian yang menutup kandungan
  if (page && /(^|\.)(google|bing|duckduckgo|yahoo|ecosia|yandex)\./.test((() => { try { return new URL(document.referrer).hostname; } catch (e) { return ""; } })())) return;
  if (kol) fromHash(); else if (way.app && !show(way.app) && !failed) { $("#lost").hidden = false; try { history.replaceState(null, "", location.pathname); } catch (e) {} } else fromHash();
  if (draft) { const t = document.querySelector(`#senarai [data-id="${CSS.escape(draft.id)}"]`); if (t) { t.querySelector("[data-t]").click(); setTimeout(() => scrollTo(0, t.getBoundingClientRect().top + scrollY - 150), 350); } }
})();
