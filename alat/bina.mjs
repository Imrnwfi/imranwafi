// Bina 404.html, halaman pendek setiap app (/luno/) dan gambar kongsi (img/kongsi/*.jpg).
// Guna: node alat/bina.mjs [data.json]. Tanpa fail, data dibaca daripada Supabase (app yang ditunjukkan sahaja).
import { readFileSync as R, writeFileSync as W, mkdirSync, rmSync, existsSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../", import.meta.url)), at = p => root + p, HOME = "https://imranwafi.my";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const chrome = process.env.CHROME || ["/usr/bin/google-chrome", "/usr/bin/chromium"].find(existsSync);
let apps, kols = [];
if (process.argv[2]) { apps = JSON.parse(R(process.argv[2], "utf8")); if (process.argv[3]) kols = JSON.parse(R(process.argv[3], "utf8")); }
else {
  const c = R(at("js/config.js"), "utf8"), g = k => new RegExp(k + ': "([^"]+)"').exec(c)[1];
  const r = await fetch(g("url") + "/rest/v1/apps?select=id,data&published=is.true&order=sort.asc,id.asc", { headers: { apikey: g("key") } }); if (!r.ok) throw new Error("Supabase " + r.status);
  const v = await fetch(g("url") + "/rest/v1/videos?select=app_id,data", { headers: { apikey: g("key") } }), vids = new Map(v.ok ? (await v.json()).map(x => [x.app_id, x.data]) : []);
  apps = (await r.json()).map(x => ({ ...x.data, id: x.id, vids: vids.get(x.id) }));
  const t = await fetch(g("url") + "/rest/v1/questions?select=app_id,body,answer&status=eq.tunjuk&order=id.asc", { headers: { apikey: g("key") } }), tj = t.ok ? await t.json() : [];
  const q = await fetch(g("url") + "/rest/v1/collections?select=id,data&published=is.true&order=sort.asc,id.asc", { headers: { apikey: g("key") } }); if (!q.ok) throw new Error("Koleksi " + q.status); // berhenti, supaya halaman koleksi tidak terbuang
  kols = (await q.json()).map(x => ({ ...x.data, id: x.id }));
  apps.forEach(a => (a.qa = tj.filter(x => x.app_id === a.id)));
}
const TAKEN = ["admin", "sitemap", "robots", "css", "js", "img", "fonts", "supabase", "alat", "index", "sw", "404"];
const slug = a => a.slug || a.id; apps = apps.filter(a => /^[a-z0-9][a-z0-9-]{0,59}$/.test(slug(a)) && !TAKEN.includes(slug(a)) && !/^[ytl]\d{1,6}$/.test(slug(a)));
// Koleksi: item merujuk app dalam laman, atau membawa maklumat sendiri. Ikon dalam folder img dibaca terus.
kols = kols.map(k => ({ ...k, list: (k.items || []).map(i => (i.app ? (a => a && { ...a, tag: i.tag, stat: i.stat, note: i.note, until: i.until })(apps.find(a => a.id === i.app)) : i)).filter(Boolean).map(a => { const m = /^https:\/\/imranwafi\.my\/(img\/kol\/[\w-]+\.webp)$/.exec(a.icon || ""); return m && existsSync(at(m[1])) ? { ...a, icon: "data:image/webp;base64," + R(at(m[1])).toString("base64") } : a; }) }))
  .filter(k => /^[a-z0-9][a-z0-9-]{0,39}$/.test(k.slug || "") && !TAKEN.includes(k.slug) && !/^[ytl]\d{1,6}$/.test(k.slug) && !apps.some(a => slug(a) === k.slug || a.id === k.slug) && k.list.length);
const hex = c => (/^#[0-9a-f]{6}$/i.test(c || "") ? c : "#FFC93C"), icon = a => (/^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(a.icon || "") ? `<img src="${a.icon}">` : `<b class="l" style="background:${hex(a.color)}">${esc((a.name || "?")[0])}</b>`);
const b64 = (p, t) => `data:${t};base64,` + R(at(p)).toString("base64");
const css = `@font-face{font-family:G;src:url(${b64("fonts/gabarito.woff2", "font/woff2")});font-weight:400 900}*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;background:radial-gradient(80% 110% at 104% -10%,#0B9A9C 0,#07608C 34%,#04204A00 72%),#04204A;color:#fff;font-family:G}
.me{display:flex;align-items:center;gap:20px;font-size:44px;font-weight:800;letter-spacing:-.02em}.me img{width:76px;height:76px;border-radius:50%;border:4px solid #5BE4EA}
.app{padding:52px 64px}.t{display:flex;align-items:stretch;margin-top:44px;height:406px;border-radius:44px;overflow:hidden;background:#fff;color:#06234A;-webkit-mask:radial-gradient(circle at 890px 0,#0000 27px,#000 28px) top/100% 51% no-repeat,radial-gradient(circle at 890px 100%,#0000 27px,#000 28px) bottom/100% 51% no-repeat}
.a{width:890px;padding:44px 48px;display:flex;flex-direction:column;justify-content:space-between}.n{display:flex;align-items:center;gap:28px;font-size:58px;font-weight:700;letter-spacing:-.02em;line-height:1}.n img,.n .l{width:126px;height:126px;border-radius:32px;display:grid;place-items:center}
.r{font-size:80px;font-weight:800;line-height:1;letter-spacing:-.035em;text-wrap:balance}.r.s{font-size:62px}.c{flex:1;background:var(--c);position:relative;display:grid;place-items:center}.c svg{width:104px;fill:none;stroke:var(--i);stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
.kol{position:relative;height:630px;padding:52px 64px}.kol h1{font-size:112px;line-height:1;letter-spacing:-.035em;font-weight:800;margin-top:70px;text-wrap:balance}.kol .f{display:flex;gap:22px;position:absolute;left:64px;bottom:72px}.kol .f img,.kol .f .l{width:132px;height:132px;border-radius:32px;display:grid;place-items:center;font-size:60px}.kol .b{position:absolute;left:0;right:0;bottom:0;height:20px;background:var(--c)}.all{padding:52px 0 0 64px}.all h1{font-size:86px;line-height:.98;letter-spacing:-.035em;font-weight:800;width:510px;margin-top:52px}.g{position:absolute;right:-64px;top:-46px;display:grid;grid-template-columns:repeat(4,132px);gap:24px;transform:rotate(-8deg)}.g img,.g .l{width:132px;height:132px;border-radius:32px;display:grid;place-items:center;font-size:60px;box-shadow:0 0 0 2px #ffffff30}`;
const lum = h => { const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => (x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4)); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
const ink = c => (1.05 / (lum(hex(c)) + .05) > (lum(hex(c)) + .05) / .0615 ? "#fff" : "#06234A"), me = `<p class="me"><img src="${b64("img/app-192.png", "image/png")}">ImranWafi</p>`;
mkdirSync(at("img/kongsi"), { recursive: true }); const tmp = at(".bina.html"), png = at(".bina.png"), book = at("img/kongsi/senarai.json"), old = existsSync(book) ? JSON.parse(R(book)) : {}, now = {};
function shot(name, body) {
  const h = createHash("sha1").update(css + body).digest("hex").slice(0, 10); now[name] = h; if (old[name] === h && existsSync(at(`img/kongsi/${name}.jpg`))) return;
  W(tmp, `<!DOCTYPE html><meta charset="utf-8"><style>${css}</style><body>${body}`);
  const out = at(`img/kongsi/${name}.jpg`);
  execFileSync(chrome, ["--headless=new", "--no-sandbox", "--hide-scrollbars", "--window-size=1200,800", "--virtual-time-budget=1500", "--screenshot=" + png, "file://" + tmp], { stdio: "ignore" });
  execFileSync("python3", ["-c", "import sys;from PIL import Image;Image.open(sys.argv[1]).convert('RGB').crop((0,0,1200,630)).save(sys.argv[2],quality=86,optimize=True)", png, out]);
}
const page = R(at("index.html"), "utf8").replace("<head>", '<head>\n<base href="/">');
const put = (p, m) => W(at(p), page.replace(/<!--og-->[\s\S]*<!--\/og-->/, () => m));
// Halaman setiap app: tajuk, kod, syarat, langkah dan video sebagai teks biasa
const kind = a => (a.code ? "Kod referral" : "Link daftar"), web = u => (/^https?:\/\//.test(u || "") ? u : ""), same = a => apps.filter(b => b !== a).sort((x, y) => (y.category === a.category) - (x.category === a.category)).slice(0, 5);
const li = l => l.map(x => `<li>${esc(x)}</li>`).join(""), say = (a, x) => (a.code && a.link ? x.replace(/^Tekan butang .+ di halaman ini$/i, "Tekan “Salin & buka app” di halaman ini") : x);
const about = a => { const n = esc(a.name), v = (a.vids || []).filter(x => /^[\w-]{11}$/.test(x.id)).slice(0, 8); return `<article class="tentang"><h2>${kind(a)} ${n}</h2>
<p>${a.code ? `Kod referral ${n} saya ialah <strong>${esc(a.code)}</strong>.` : `Daftar ${n} melalui <a href="${esc(web(a.link))}" rel="sponsored noopener">link ini</a>.`}${a.reward ? ` Ganjaran: ${esc(a.reward)}.` : ""} Ganjaran dan syarat ditentukan oleh ${n} dan boleh berubah.</p>
${(a.steps || []).length ? `<h2>Cara guna ${a.code ? "kod" : "link"} ${n}</h2><ol>${li(a.steps.map(x => say(a, x)))}</ol>` : ""}
${(a.terms || []).length ? `<h2>Syarat ganjaran ${n}</h2><ul>${li(a.terms)}</ul>` : ""}
${v.length ? `<h2>Video tutorial ${n}</h2><ul class="vid">${v.map(x => `<li><a href="https://www.youtube.com/watch?v=${x.id}" rel="noopener">${esc(x.t)}</a></li>`).join("")}</ul>` : ""}
${(a.qa || []).length ? `<h2>Soal jawab ${n}</h2>${a.qa.map(x => `<h3>${esc(x.body)}</h3><p>${esc(x.answer)}</p>`).join("")}` : ""}
<h2>Kod app lain</h2><ul class="vid">${same(a).map(b => `<li><a href="/${slug(b)}/">${kind(b)} ${esc(b.name)}</a></li>`).join("")}</ul></article>`; };
const ld = (a, u) => `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "ImranWafi", item: HOME + "/" }, { "@type": "ListItem", position: 2, name: `${kind(a)} ${a.name}`, item: u }] }).replace(/</g, "\\u003c")}</script>`;
const og = (t, d, u, i) => `<meta property="og:type" content="website">\n<meta property="og:site_name" content="ImranWafi">\n<meta property="og:title" content="${esc(t)}">\n<meta property="og:description" content="${esc(d)}">\n<meta property="og:url" content="${u}">\n<meta property="og:image" content="${i}">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta name="twitter:card" content="summary_large_image">\n<link rel="canonical" href="${u}">`;
shot("laman", `<div class="all">${me}<h1>Kod dan link app dalam video saya</h1></div><div class="g">${Array.from({ length: 20 }, (_, i) => icon(apps[i % apps.length])).join("")}</div>`);
for (const a of apps) {
  const s = slug(a), r = a.reward || "Daftar guna link ini";
  shot(s, `<div class="app">${me}<div class="t" style="--c:${hex(a.color)};--i:${ink(a.color)}"><div class="a"><p class="n">${icon(a)}<span>${esc(a.name)}</span></p><p class="r${r.length > 26 ? " s" : ""}">${esc(r)}</p></div><div class="c"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></div></div></div>`);
  mkdirSync(at(s), { recursive: true }); 
  const u = `${HOME}/${s}/`, h1 = `${kind(a)} ${a.name}${a.reward ? ": " + a.reward : ""}`, ds = (a.code ? `Guna kod referral ${a.name} ${a.code}.` : `Link daftar ${a.name}.`) + (a.reward ? ` Ganjaran: ${a.reward}.` : "") + " Cara daftar, syarat dan video tutorial.";
  W(at(s + "/index.html"), page.replace(/<!--og-->[\s\S]*<!--\/og-->/, () => og(`${a.name}: ${r}`, a.code ? "Salin kod dan lihat cara daftar di ImranWafi." : "Lihat link dan cara daftar di ImranWafi.", u, `${HOME}/img/kongsi/${s}.jpg?${now[s]}`) + "\n" + ld(a, u))
    .replace(/<title>.*<\/title>/, () => `<title>${esc(`${kind(a)} ${a.name}${a.code ? " " + a.code : ""}${r ? ": " + r : ""}`)} | ImranWafi</title>`).replace(/(<meta name="description" content=")[^"]*/, (_, m) => m + esc(ds))
    .replace("<body>", `<body data-app="${esc(a.id)}">`).replace('<h1 id="headline"></h1>', () => `<h1 id="headline">${esc(h1)}</h1>`).replace("<!--app-->", () => about(a)).replace('href="#senarai"', `href="/${s}/#senarai"`));
}
// Halaman setiap koleksi: senarai app sebagai teks biasa. Skrip menggantikannya dengan tiket, jadi teks hanya nampak jika skrip tidak berjalan dalam 4 saat.
const today = new Date(Date.now() + 288e5).toISOString().slice(0, 10), rate = a => (a.stat && !(a.until && a.until < today) ? a.stat : "");
for (const k of kols) {
  const u = `${HOME}/${k.slug}/`, n = k.list.map(a => a.name), ds = `${k.intro || k.title + "."} ${n.join(", ")}.`, vid = (k.videos || []).filter(x => /^[\w-]{11}$/.test(x.id));
  shot(k.slug, `<div class="kol" style="--c:${hex(k.color || "#007A86")}">${me}<h1>${esc(k.title)}</h1><div class="f">${k.list.slice(0, 6).map(icon).join("")}</div><i class="b"></i></div>`); mkdirSync(at(k.slug), { recursive: true });
  const text = `<article class="tentang">${k.intro ? `<p>${esc(k.intro)}</p>` : ""}${k.list.map(a => `<h2>${esc(a.name)}${a.tag ? ` (${esc(a.tag)})` : ""}${rate(a) ? ": " + esc(rate(a)) : ""}</h2><p>${esc(a.note || "")}${a.code ? ` Kod referral: <strong>${esc(a.code)}</strong>.` : ""}</p>`).join("")}${k.foot ? `<p>${esc(k.foot)}</p>` : ""}${vid.length ? `<h2>Video berkaitan</h2><ul class="vid">${vid.map(x => `<li><a href="https://www.youtube.com/watch?v=${x.id}" rel="noopener">${esc(x.t)}</a></li>`).join("")}</ul>` : ""}${kols.length > 1 ? `<h2>Koleksi lain</h2><ul class="vid">${kols.filter(x => x !== k).map(x => `<li><a href="/${x.slug}/">${esc(x.title)}</a></li>`).join("")}</ul>` : ""}</article>`;
  const crumb = `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "ImranWafi", item: HOME + "/" }, { "@type": "ListItem", position: 2, name: k.title, item: u }] }).replace(/</g, "\\u003c")}</script>`;
  W(at(k.slug + "/index.html"), page.replace(/<!--og-->[\s\S]*<!--\/og-->/, () => og(k.title, k.intro || "Senarai app di ImranWafi.", u, `${HOME}/img/kongsi/${k.slug}.jpg?${now[k.slug]}`) + "\n" + crumb + "\n<style>.tentang{animation:t 0s 4s both}@keyframes t{from{visibility:hidden}}</style>")
    .replace(/<title>.*<\/title>/, () => `<title>${esc(k.title)}: ${esc(n.slice(0, 3).join(", "))} | ImranWafi</title>`).replace(/(<meta name="description" content=")[^"]*/, (_, m) => m + esc(ds))
    .replace("<body>", '<body class="kol">').replace('<h1 id="headline"></h1>', () => `<h1 id="headline">${esc(k.title)}</h1>`).replace("<!--app-->", () => text));
}
put("404.html", '<meta name="robots" content="noindex">');
for (const k in old) if (!now[k] && /^[a-z0-9-]+$/.test(k) && !TAKEN.includes(k)) { rmSync(at(k), { recursive: true, force: true }); rmSync(at(`img/kongsi/${k}.jpg`), { force: true }); }
W(at("sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${["", ...kols.map(k => k.slug + "/"), ...apps.map(a => slug(a) + "/")].map(x => `<url><loc>${HOME}/${x}</loc></url>`).join("\n")}\n</urlset>\n`);
W(at("robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${HOME}/sitemap.xml\n`);
W(book, JSON.stringify(now, null, 1)); rmSync(tmp, { force: true }); rmSync(png, { force: true }); console.log(apps.length, "app,", kols.length, "koleksi");
