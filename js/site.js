(async function () {
  const $ = s => document.querySelector(s), { esc, url, track } = IW;
  const { apps, settings: s, social = {}, failed } = await IW.loadPublic();
  let cat = "", q = "";

  $("#headline").textContent = s.headline;
  $("#disclosure").textContent = s.disclosure;
  // Logo channel dan kiraan semasa (dikemas kini setiap hari oleh fungsi kiraan-sosial)
  const short = n => { const [d, u] = n >= 1e6 ? [1e6, "M"] : n >= 1e3 ? [1e3, "K"] : [1, ""]; return (Math.floor(n / d * 10) / 10) + u; };
  const stat = (k, n, w) => url(s[k]) ? `<a href="${esc(url(s[k]))}" target="_blank" rel="noopener" data-a="${k}" data-p="header">${social[k] > 0 ? `<b>${short(+social[k])}</b><span>${w} ${n}</span>` : `<span>${n}</span>`}</a>` : "";
  const logo = IW.img(social.logo), stats = stat("youtube", "YouTube", "subscriber") + stat("tiktok", "TikTok", "follower");
  $("#me").innerHTML = (logo ? `<img src="${esc(logo)}" alt="Logo channel Imran Wafi" width="76" height="76">` : "") + stats;
  $("#me").hidden = !logo && !stats;
  $("#social").innerHTML = [["telegram", "Telegram"], ["whatsapp", "WhatsApp"]]
    .filter(([k]) => url(s[k])).map(([k, n]) => `<a href="${esc(url(s[k]))}" target="_blank" rel="noopener" data-a="${k}" data-p="header">${n}</a>`).join("");

  const vars = a => { const c = IW.tint(a.color), i = IW.ink(c); return `--c:${c};--ci:${i};--cg:${i === "#FFFFFF" ? "#11164A" : "#FFFFFF"}`; };
  const stub = (a, p) => {
    const l = url(a.link), go = l ? `<a class="go${a.code ? "" : " full"}" href="${esc(l)}" target="_blank" rel="noopener sponsored" data-a="link" data-p="${p}">${esc(a.cta || "Buka app")}</a>` : "";
    const code = a.code ? `<button class="code${a.code.length > 10 ? " long" : ""}" data-a="copy" data-p="${p}"><b>${esc(a.code)}</b><span>Salin kod</span></button>` : "";
    return code || go ? `<div class="stub">${code}${go}</div>` : "";
  };
  const badge = a => IW.expired(a) ? ` <span class="badge">Promosi tamat</span>` : a.badge ? ` <span class="badge">${esc(a.badge)}</span>` : "";
  const meta = a => `<span class="meta">${esc(a.category)}</span>${badge(a)}`;
  const until = a => a.expires && !IW.expired(a) ? `Sah hingga ${esc(IW.date(a.expires))}` : "";
  const block = (t, tag, v) => v && v.length ? `<h3>${t}</h3><${tag}>${v.map(x => `<li>${esc(x)}</li>`).join("")}</${tag}>` : "";
  const more = (a, p) => {
    const v = (k, n) => url(a[k]) ? `<a href="${esc(url(a[k]))}" target="_blank" rel="noopener" data-a="video_${k}" data-p="${p}">Tonton di ${n}</a>` : "";
    return `${block("Syarat", "ul", a.terms)}${block("Cara dapatkan ganjaran", "ol", a.steps)}${until(a) ? `<p class="meta">${until(a)}</p>` : ""}
      <div class="links">${v("youtube", "YouTube")}${v("tiktok", "TikTok")}<button data-a="share" data-p="${p}">Kongsi app ini</button></div>`;
  };

  /* Tiket dalam senarai: tertutup dahulu, terbuka bila ditekan */
  const opened = new Set();
  const ticket = a => { const o = opened.has(a.id), k = esc(a.id); return `<article class="ticket${o ? " on" : ""}${IW.expired(a) ? " old" : ""}" data-id="${k}" style="${vars(a)}">
    <h3 class="row"><button data-t aria-expanded="${o}" aria-controls="p-${k}">${IW.logo(a)}<span class="who"><b>${esc(a.name)}</b><span>${esc(a.reward || a.category)}</span>${badge(a)}</span><span class="tab"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 10l6 6 6-6"/></svg></span></button></h3>
    <div class="fold" id="p-${k}"${o ? "" : " inert"}><div><div class="body">${more(a, "list")}</div>${stub(a, "list")}</div></div></article>`; };

  /* Pemilih app: leret logo, tiket di bawah bertukar */
  // App pilihan bermula di tengah supaya ada logo di kiri dan kanan
  const order = apps.filter(a => !IW.expired(a)).sort((a, b) => !!b.featured - !!a.featured), start = Math.floor(order.length / 2);
  const line = [...order.slice(order.length - start), ...order.slice(0, order.length - start)], rail = $("#rail"); let now = -1;
  function choose(i) {
    if (i === now || !line[i]) return; now = i; const a = line[i];
    rail.querySelectorAll("button").forEach((b, n) => b.setAttribute("aria-pressed", n === i));
    $("#prev").disabled = i === 0; $("#next").disabled = i === line.length - 1;
    $("#chosen").style.setProperty("--tip", IW.tint(a.color));
    $("#chosen").innerHTML = `<article class="ticket big" data-id="${esc(a.id)}" style="${vars(a)}"><div class="body"><p class="nm"><b>${esc(a.name)}</b> ${meta(a)}</p><p class="reward">${esc(a.reward || a.name)}</p><button class="more" data-a="detail" data-p="featured">Cara dan syarat</button></div>${stub(a, "featured")}</article>`;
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
  if (line.length > 1) {
    $("#pick").hidden = false; $("#all-h").hidden = false;
    rail.innerHTML = line.map((a, i) => `<button data-i="${i}" aria-label="${esc(a.name)}" style="${vars(a)};--k:${i % 5}"><span class="tile"><span class="float">${IW.logo(a)}</span></span></button>`).join("");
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

  function draw() {
    const rest = apps.filter(a => (!cat || a.category === cat) && (!q || [a.name, a.category, a.reward, a.code].join(" ").toLowerCase().includes(q)));
    $("#senarai").innerHTML = rest.map(ticket).join("") ||
      (failed ? `<p class="note">Senarai app tidak dapat dimuatkan. <button data-r>Cuba lagi</button></p>`
        : q || cat ? `<p class="note">Tiada app yang sepadan. <button data-x>Tunjuk semua app</button></p>`
        : `<p class="note">Belum ada app dalam senarai ini.</p>`);
    document.querySelectorAll("#cats button").forEach(b => b.setAttribute("aria-pressed", b.dataset.c === cat));
  }
  const cats = [...new Set(apps.map(a => a.category).filter(Boolean))];
  $("#q").hidden = apps.length < 6;
  $("#tools").hidden = apps.length < 6 && cats.length < 2;
  $("#cats").innerHTML = cats.length > 1 ? ["", ...cats].map(c => `<button data-c="${esc(c)}">${esc(c || "Semua")}</button>`).join("") : "";
  $("#cats").onclick = e => { const b = e.target.closest("button"); if (b) { cat = b.dataset.c; draw(); } };
  $("#q").oninput = e => { q = e.target.value.trim().toLowerCase(); draw(); };
  draw();

  /* Butiran app. Link terus: …/#id-app */
  const sheet = $("#sheet");
  function show(id, push) {
    const a = apps.find(x => x.id === id); if (!a) return;
    sheet.innerHTML = `<div class="in" data-id="${esc(a.id)}" style="${vars(a)}"><button class="close">Tutup</button>
      <div class="head">${IW.logo(a)}<div><h2 id="sheet-name">${esc(a.name)}</h2>${meta(a)}</div></div>
      ${a.reward ? `<p class="reward">${esc(a.reward)}</p>` : ""}${stub(a, "detail")}${more(a, "detail")}</div>`;
    if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0;
    if (push) try { history.replaceState(null, "", "#" + id); } catch (e) {}
  }
  sheet.addEventListener("click", e => { if (e.target === sheet || e.target.closest(".close")) sheet.close(); });
  sheet.addEventListener("close", () => { try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} });
  const fromHash = () => { let h = ""; try { h = decodeURIComponent(location.hash.slice(1)); } catch (e) {} if (h) show(h); };
  addEventListener("hashchange", fromHash);

  async function copy(t) {
    try { await navigator.clipboard.writeText(t); return true; } catch (e) {
      const i = document.createElement("textarea"); i.value = t; i.style.cssText = "position:fixed;opacity:0"; (sheet.open ? sheet : document.body).append(i); i.select();
      let ok = false; try { ok = document.execCommand("copy"); } catch (x) {} i.remove(); return ok;
    }
  }
  document.addEventListener("click", async e => {
    if (e.target.closest("[data-r]")) return location.reload();
    if (e.target.closest("[data-x]")) { q = cat = ""; $("#q").value = ""; return draw(); }
    const t = e.target.closest("[data-t]");
    if (t) {
      const x = t.closest(".ticket"), id = x.dataset.id, o = !opened.has(id);
      o ? opened.add(id) : opened.delete(id);
      x.classList.toggle("on", o); t.setAttribute("aria-expanded", o); x.querySelector(".fold").inert = !o;
      if (o) track("detail", id, "list");
      return;
    }
    const b = e.target.closest("[data-a]"); if (!b) return;
    const box = b.closest("[data-id]"), id = box && box.dataset.id, act = b.dataset.a;
    track(act, id, b.dataset.p);
    if (act === "detail") show(id, true);
    if (act === "copy") {
      const ok = await copy(apps.find(a => a.id === id).code), m = ok ? "Kod disalin" : "Tekan lama kod untuk salin";
      b.querySelector("span").textContent = m; $("#live").textContent = m; if (ok) box.classList.add("torn");
      clearTimeout(b.t); b.t = setTimeout(() => { b.querySelector("span").textContent = "Salin kod"; box.classList.remove("torn"); }, 3000);
    }
    if (act === "share") {
      const u = location.href.split("#")[0].split("?")[0] + "#" + id;
      if (navigator.share) navigator.share({ title: apps.find(a => a.id === id).name, url: u }).catch(() => {});
      else b.textContent = (await copy(u)) ? "Link disalin" : u;
    }
  });
  let seen; try { seen = sessionStorage.getItem("iw_seen"); sessionStorage.setItem("iw_seen", "1"); } catch (e) {}
  if (!seen) track("view", null, null);
  fromHash();
})();
