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

  const vars = a => `--c:${IW.tint(a.color)};--ci:${IW.ink(IW.tint(a.color))}`;
  const stub = (a, p) => {
    const l = url(a.link), go = l ? `<a class="go${a.code ? "" : " full"}" href="${esc(l)}" target="_blank" rel="noopener sponsored" data-a="link" data-p="${p}">${esc(a.cta || "Buka app")}</a>` : "";
    const code = a.code ? `<button class="code${a.code.length > 10 ? " long" : ""}" data-a="copy" data-p="${p}"><b>${esc(a.code)}</b><span>Salin kod</span></button>` : "";
    return code || go ? `<div class="stub">${code}${go}</div>` : "";
  };
  const meta = a => IW.expired(a) ? `<span class="badge">Promosi tamat</span>` : (a.badge ? `<span class="badge">${esc(a.badge)}</span> ` : "") + `<span class="meta">${esc(a.category)}</span>`;
  const until = a => a.expires && !IW.expired(a) ? `<li>Sah hingga ${esc(IW.date(a.expires))}</li>` : "";
  const ticket = (a, big) => `<article class="ticket${big ? " big" : ""}${IW.expired(a) ? " old" : ""}" data-id="${esc(a.id)}" style="${vars(a)}">
    <div class="body"><div class="head">${IW.logo(a)}<div><h2><button class="open" data-a="detail" data-p="${big ? "featured" : "list"}">${esc(a.name)}</button></h2>${meta(a)}</div></div>
    ${a.reward ? `<p class="reward">${esc(a.reward)}</p>` : ""}
    <ul>${(a.terms || []).slice(0, 3).map(t => `<li>${esc(t)}</li>`).join("")}${until(a)}</ul>
    <span class="more" aria-hidden="true">Cara dan syarat</span></div>${stub(a, big ? "featured" : "list")}</article>`;

  function draw() {
    const filtering = q || cat, hit = a => (!cat || a.category === cat) && (!q || [a.name, a.category, a.reward, a.code].join(" ").toLowerCase().includes(q));
    const top = filtering ? [] : apps.filter(a => a.featured && !IW.expired(a)), rest = apps.filter(a => !top.includes(a) && hit(a));
    $("#featured").innerHTML = top.map(a => ticket(a, true)).join(""); $("#featured").hidden = !top.length;
    $("#senarai").innerHTML = rest.map(a => ticket(a)).join("") ||
      (failed ? `<p class="note">Senarai app tidak dapat dimuatkan. <button data-r>Cuba lagi</button></p>`
        : filtering ? `<p class="note">Tiada app yang sepadan. <button data-x>Tunjuk semua app</button></p>`
        : top.length ? "" : `<p class="note">Belum ada app dalam senarai ini.</p>`);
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
    const list = (t, tag, v) => v && v.length ? `<h3>${t}</h3><${tag}>${v.map(x => `<li>${esc(x)}</li>`).join("")}</${tag}>` : "";
    const v = (k, n) => url(a[k]) ? `<a href="${esc(url(a[k]))}" target="_blank" rel="noopener" data-a="video_${k}" data-p="detail">Tonton di ${n}</a>` : "";
    sheet.innerHTML = `<div class="in" data-id="${esc(a.id)}" style="${vars(a)}"><button class="close">Tutup</button>
      <div class="head">${IW.logo(a)}<div><h2 id="sheet-name">${esc(a.name)}</h2>${meta(a)}</div></div>
      ${a.reward ? `<p class="reward">${esc(a.reward)}</p>` : ""}${stub(a, "detail")}
      <div class="links">${v("youtube", "YouTube")}${v("tiktok", "TikTok")}<button data-a="share" data-p="detail">Kongsi app ini</button></div>
      ${list("Cara dapatkan ganjaran", "ol", a.steps)}${list("Syarat", "ul", a.terms)}${a.expires ? `<p class="meta" style="margin-top:14px">Sah hingga ${esc(IW.date(a.expires))}</p>` : ""}</div>`;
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
