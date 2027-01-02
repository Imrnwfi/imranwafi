/* Kongsi story: helaian pilihan (link atau gambar) yang sama untuk penonton dan Admin */
(function () {
  const { esc } = IW, ic = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const X = "M6 6l12 12M18 6L6 18", OK = "M5 13l4.500 4.500L19 7", COPY = "M9 9h11v11H9zM15 9V4H4v11h5", SAVE = "M12 4v11M7 10.500l5 5 5-5M5 20h14", SEND = "M18 3a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM6 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM18 16a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM8.200 10.800l7.600-4.100M8.200 13.200l7.600 4.100";
  const own = (x, apps) => apps.find(a => a.id === x.app_id && a.published !== false);
  // Link dalam gambar ditaip semula oleh orang, jadi ia pendek dan kekal selepas story tamat
  const home = (x, apps) => { const a = own(x, apps); return a ? IW.short(a) : IW.home + "/"; };
  // Link story berada di bawah halaman app, supaya WhatsApp memaparkan kad app itu dan link tetap berguna selepas 24 jam
  const link = (x, apps) => { const a = own(x, apps); return IW.home + (a ? "/" + IW.slug(a) : "") + "/?story=" + x.id; };
  const left = x => { const m = Math.max(1, Math.round((Date.parse(x.expires_at) - Date.now()) / 6e4)); return m < 60 ? m + " minit" : Math.floor(m / 60) + " jam"; };
  const cards = new Map(), pict = (src, cors) => new Promise((ok, no) => { const i = new Image(); if (cors) i.crossOrigin = "anonymous"; i.onload = () => ok(i); i.onerror = no; i.src = src; });
  // Gambar 1080x1920 dengan ayat, logo dan link di dalamnya, kerana banyak app membuang teks yang dikongsi bersama gambar
  async function draw(x, { apps, logo, pic }) {
    const W = 1080, H = 1920, F = 210, im = await pict(await pic()), face = async () => { try { if (logo) return await pict(logo, !logo.startsWith("data:")); } catch (e) {} return pict("img/app-192.png"); }, me = await face();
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
    const url = home(x, apps).replace(/^https?:\/\//, "").replace(/\/$/, ""); g.textAlign = "left"; g.fillStyle = "#C9DCEB"; g.font = "500 38px Gabarito, sans-serif"; g.fillText("Kod dan link di", 214, m - 22);
    let z = 60; do g.font = `800 ${z}px Gabarito, sans-serif`; while (g.measureText(url).width > W - 270 && (z -= 2) > 30); g.fillStyle = "#fff"; g.fillText(url, 214, m + 42);
    const b = await new Promise(ok => c.toBlob(ok, "image/jpeg", .9)); if (!b) throw new Error("gambar"); return new File([b], "story-imranwafi.jpg", { type: "image/jpeg" });
  }
  const card = (x, o) => { if (!cards.has(x.id)) cards.set(x.id, draw(x, o).catch(e => { cards.delete(x.id); throw e; })); return cards.get(x.id); };
  const copy = async t => {
    try { await navigator.clipboard.writeText(t); return true; } catch (e) {}
    const i = document.createElement("textarea"); i.value = t; i.readOnly = true; i.style.cssText = "position:fixed;top:40%;opacity:0"; (document.querySelector("dialog[open]") || document.body).append(i); i.select(); let ok = false; try { ok = document.execCommand("copy"); } catch (e) {} i.remove(); return ok;
  };
  const CSS = `.ks{position:absolute;z-index:9;inset:0;display:grid;align-items:end;background:#020f26a6;touch-action:auto;animation:ksa .18s}.ksb{background:#fff;color:#06234A;border-radius:20px 20px 0 0;padding:12px 14px calc(14px + env(safe-area-inset-bottom));animation:ksb .24s cubic-bezier(.2,.9,.3,1);font-family:Gabarito,system-ui,sans-serif;text-align:left}@keyframes ksa{from{opacity:0}}@keyframes ksb{from{transform:translateY(100%)}}
.ksh{display:flex;align-items:center;justify-content:space-between}.ksh b{font-size:20px;font-weight:700}.ksh button{width:44px;height:44px;margin-right:-8px;display:grid;place-items:center;color:#52677E}.ksr{display:flex;gap:13px;align-items:center;padding:11px 0}.ksr+.ksr{border-top:1px solid #DCE6EB}
.ksp{flex:none;width:63px;height:112px;border-radius:10px;overflow:hidden;background:#EAF3F6;display:grid;place-items:center;color:#075E8C}.ksp img{width:100%;height:100%;object-fit:cover;display:block}.ksp.l{background:#06234A;color:#5BE4EA}.ksp.l .logo{width:40px;height:40px;border-radius:11px;font-size:20px;display:grid;place-items:center;overflow:hidden}.ksp.l span:not(.logo){display:grid;gap:9px;justify-items:center}.ks svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:2.3;stroke-linecap:round;stroke-linejoin:round}
.kst{flex:1;min-width:0;line-height:1.25}.kst>b{display:block;font-size:18px;font-weight:700}.kst p{font-size:15px;font-weight:400;color:#52677E;margin:1px 0 9px;text-shadow:none}.ksg{display:flex;gap:8px}.ksg button{display:flex;align-items:center;justify-content:center;gap:7px;height:44px;border-radius:12px;font-weight:700;font-size:16px;white-space:nowrap;padding:0 13px;background:#E3EEF3;color:#06234A}.ksg .m{flex:1;background:#0B6B3A;color:#fff}.ksg button:active{filter:brightness(.92)}.ksg button:disabled{opacity:.5}.ksm{min-height:20px;font-size:15px;font-weight:600;line-height:1.3;color:#0B6B3A}.ksm.bad{color:#B02315}.ksm:empty{display:none}
@media(max-width:350px){.ksg button{padding:0 10px;gap:5px;font-size:15px}.ksr{gap:11px}}@media(prefers-reduced-motion:reduce){.ks,.ksb{animation:none}}`;
  /* host: elemen yang memuatkan helaian. pic: fungsi yang memberi gambar story. done: dipanggil selepas berjaya dikongsi. */
  function sheet(x, o) {
    const a = own(x, o.apps), u = link(x, o.apps), ready = card(x, o), d = document.createElement("div"), said = x.caption || x.teks || ""; ready.catch(() => {});
    if (!document.getElementById("ks-css")) document.head.insertAdjacentHTML("beforeend", `<style id="ks-css">${CSS}</style>`);
    d.className = "ks"; d.innerHTML = `<div class="ksb" role="group" aria-label="Kongsi story"><div class="ksh"><b>Kongsi story</b><button type="button" data-k="x" aria-label="Tutup pilihan kongsi">${ic(X)}</button></div>
      <div class="ksr"><div class="ksp l"><span>${a ? IW.logo(a) : `<img class="logo" src="${esc(IW.img(o.logo) || "img/app-192.png")}" alt="">`}${ic("M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.700-5.700l-1.300 1.300M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.700 5.700l1.300-1.300")}</span></div><div class="kst"><b>Link</b><p>Terus buka story ini. Tinggal ${left(x)}.</p><div class="ksg"><button type="button" class="m" data-k="link">${ic(SEND)}Kongsi</button><button type="button" data-k="copy">${ic(COPY)}Salin</button></div></div></div>
      <div class="ksr"><div class="ksp g"></div><div class="kst"><b>Gambar</b><p>Untuk status WhatsApp atau Instagram.</p><div class="ksg"><button type="button" class="m" data-k="pic" disabled>${ic(SEND)}Kongsi</button><button type="button" data-k="save" disabled>${ic(SAVE)}Simpan</button></div></div></div><p class="ksm" role="status"></p></div>`;
    o.host.append(d); const msg = d.querySelector(".ksm"), $ = k => d.querySelector(`[data-k=${k}]`), from = document.activeElement; let obj = "", gone = false;
    const say = (m, bad) => { msg.textContent = m; msg.classList.toggle("bad", !!bad); }, close = () => { if (gone) return; gone = true; if (obj) { const z = obj; setTimeout(() => URL.revokeObjectURL(z), 2e4); } d.remove(); if (from && from.isConnected) from.focus({ preventScroll: true }); if (o.closed) o.closed(); };
    const yes = b => { const h = b.innerHTML; b.innerHTML = ic(OK) + "Siap"; setTimeout(() => (b.innerHTML = h), 1800); };
    ready.then(f => { if (gone) return; obj = URL.createObjectURL(f); d.querySelector(".ksp.g").innerHTML = `<img src="${obj}" alt="Gambar yang akan dikongsi">`; $("pic").disabled = $("save").disabled = false; }, () => say("Gambar tidak dapat disediakan. Link masih boleh dikongsi.", true));
    const copied = async () => { if (await copy(u)) { yes($("copy")); return say("Link disalin. Tampal di mana-mana."); } say(u.replace("https://", "")); };
    const save = async () => { const f = await ready, l = document.createElement("a"); l.href = obj; l.download = f.name; document.body.append(l); l.click(); l.remove(); yes($("save")); say("Gambar disimpan dalam telefon."); };
    const send = async (data, other) => { try { await navigator.share(data); return true; } catch (e) { if (e.name === "AbortError") return false; await other(); return true; } };
    d.addEventListener("click", async e => {
      if (e.target === d) return close(); const b = e.target.closest("[data-k]"); if (!b) return; const k = b.dataset.k; if (k === "x") return close(); let ok = true; say("");
      try {
        if (k === "copy") await copied(); else if (k === "save") await save();
        else if (k === "link") ok = navigator.share ? await send({ title: "Story ImranWafi", text: said || "Tengok story ImranWafi", url: u }, copied) : (await copied(), true);
        else { const f = await ready, v = { files: [f], text: (said ? said + "\n" : "") + "Kod dan link: " + home(x, o.apps) }; ok = navigator.canShare && navigator.canShare({ files: [f] }) ? await send(v, save) : (await save(), true); }
        if (ok && o.done) o.done(k);
      } catch (z) { say("Tidak berjaya. Cuba lagi.", true); }
    });
    $("link").focus({ preventScroll: true }); return { close };
  }
  IW.story = { sheet, card, link };
})();
