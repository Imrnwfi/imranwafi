// Bina 404.html, halaman pendek setiap app (/luno/) dan gambar kongsi (img/kongsi/*.jpg).
// Guna: node alat/bina.mjs [data.json]. Tanpa fail, data dibaca daripada Supabase (app yang ditunjukkan sahaja).
import { readFileSync as R, writeFileSync as W, mkdirSync, rmSync, existsSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../", import.meta.url)), at = p => root + p, HOME = "https://imranwafi.my";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const chrome = process.env.CHROME || ["/usr/bin/google-chrome", "/usr/bin/chromium"].find(existsSync);
let apps;
if (process.argv[2]) apps = JSON.parse(R(process.argv[2], "utf8"));
else {
  const c = R(at("js/config.js"), "utf8"), g = k => new RegExp(k + ': "([^"]+)"').exec(c)[1];
  const r = await fetch(g("url") + "/rest/v1/apps?select=id,data&published=is.true&order=sort.asc,id.asc", { headers: { apikey: g("key") } }); if (!r.ok) throw new Error("Supabase " + r.status);
  apps = (await r.json()).map(x => ({ ...x.data, id: x.id }));
}
const TAKEN = ["admin", "css", "js", "img", "fonts", "supabase", "alat", "index", "sw", "404"];
const slug = a => a.slug || a.id; apps = apps.filter(a => /^[a-z0-9][a-z0-9-]{0,59}$/.test(slug(a)) && !TAKEN.includes(slug(a)) && !/^[ytl]\d{1,6}$/.test(slug(a)));
const hex = c => (/^#[0-9a-f]{6}$/i.test(c || "") ? c : "#FFC93C"), icon = a => (/^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(a.icon || "") ? `<img src="${a.icon}">` : `<b class="l" style="background:${hex(a.color)}">${esc((a.name || "?")[0])}</b>`);
const b64 = (p, t) => `data:${t};base64,` + R(at(p)).toString("base64");
const css = `@font-face{font-family:G;src:url(${b64("fonts/gabarito.woff2", "font/woff2")});font-weight:400 900}*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;background:radial-gradient(80% 110% at 104% -10%,#0B9A9C 0,#07608C 34%,#04204A00 72%),#04204A;color:#fff;font-family:G}
.me{display:flex;align-items:center;gap:20px;font-size:44px;font-weight:800;letter-spacing:-.02em}.me img{width:76px;height:76px;border-radius:50%;border:4px solid #5BE4EA}
.app{padding:52px 64px}.t{display:flex;align-items:stretch;margin-top:44px;height:406px;border-radius:44px;overflow:hidden;background:#fff;color:#06234A;-webkit-mask:radial-gradient(circle at 890px 0,#0000 27px,#000 28px) top/100% 51% no-repeat,radial-gradient(circle at 890px 100%,#0000 27px,#000 28px) bottom/100% 51% no-repeat}
.a{width:890px;padding:44px 48px;display:flex;flex-direction:column;justify-content:space-between}.n{display:flex;align-items:center;gap:28px;font-size:58px;font-weight:700;letter-spacing:-.02em;line-height:1}.n img,.n .l{width:126px;height:126px;border-radius:32px;display:grid;place-items:center}
.r{font-size:80px;font-weight:800;line-height:1;letter-spacing:-.035em;text-wrap:balance}.r.s{font-size:62px}.c{flex:1;background:var(--c);position:relative;display:grid;place-items:center}.c svg{width:104px;fill:none;stroke:var(--i);stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
.all{padding:52px 0 0 64px}.all h1{font-size:86px;line-height:.98;letter-spacing:-.035em;font-weight:800;width:510px;margin-top:52px}.g{position:absolute;right:-64px;top:-46px;display:grid;grid-template-columns:repeat(4,132px);gap:24px;transform:rotate(-8deg)}.g img,.g .l{width:132px;height:132px;border-radius:32px;display:grid;place-items:center;font-size:60px;box-shadow:0 0 0 2px #ffffff30}`;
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
const og = (t, d, u, i) => `<meta property="og:type" content="website">\n<meta property="og:site_name" content="ImranWafi">\n<meta property="og:title" content="${esc(t)}">\n<meta property="og:description" content="${esc(d)}">\n<meta property="og:url" content="${u}">\n<meta property="og:image" content="${i}">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta name="twitter:card" content="summary_large_image">\n<link rel="canonical" href="${u}">`;
shot("laman", `<div class="all">${me}<h1>Kod dan link app dalam video saya</h1></div><div class="g">${Array.from({ length: 20 }, (_, i) => icon(apps[i % apps.length])).join("")}</div>`);
for (const a of apps) {
  const s = slug(a), r = a.reward || "Daftar guna link ini";
  shot(s, `<div class="app">${me}<div class="t" style="--c:${hex(a.color)};--i:${ink(a.color)}"><div class="a"><p class="n">${icon(a)}<span>${esc(a.name)}</span></p><p class="r${r.length > 26 ? " s" : ""}">${esc(r)}</p></div><div class="c"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></div></div></div>`);
  mkdirSync(at(s), { recursive: true }); put(s + "/index.html", og(`${a.name}: ${r}`, a.code ? "Salin kod dan lihat cara daftar di ImranWafi." : "Lihat link dan cara daftar di ImranWafi.", `${HOME}/${s}/`, `${HOME}/img/kongsi/${s}.jpg?${now[s]}`));
}
put("404.html", '<meta name="robots" content="noindex">');
for (const k in old) if (!now[k] && /^[a-z0-9-]+$/.test(k) && !TAKEN.includes(k)) { rmSync(at(k), { recursive: true, force: true }); rmSync(at(`img/kongsi/${k}.jpg`), { force: true }); }
W(book, JSON.stringify(now, null, 1)); rmSync(tmp, { force: true }); rmSync(png, { force: true }); console.log(apps.length, "app");
