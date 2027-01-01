// Ambil logo app daripada link App Store atau Google Play. Hanya admin boleh guna.
// Link pendek atau link referral diikut sehingga ia sampai ke salah satu kedai app.
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type" };
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const MAX = 3e6;
class Salah extends Error {}

type Kedai = { kind: "apple"; id: string; cc: string } | { kind: "google"; id: string };
export function kedai(link: string): Kedai | null {
  let u: URL; try { u = new URL(link); } catch { return null; }
  const pkg = (s: string | null) => (/^[A-Za-z][\w]*(\.[\w]+)+$/.test(s ?? "") ? s! : "");
  if (u.hostname === "apps.apple.com" || u.hostname === "itunes.apple.com") {
    const id = /\/id(\d{5,15})(?:\/|$)/.exec(u.pathname)?.[1]; return id ? { kind: "apple", id, cc: /^\/([a-z]{2})\//.exec(u.pathname)?.[1] ?? "my" } : null;
  }
  if (u.hostname === "play.google.com" || u.protocol === "market:") { const id = pkg(u.searchParams.get("id")); return id ? { kind: "google", id } : null; }
  return null;
}

// Laman awam sahaja: https, nama domain biasa, bukan nombor IP atau rangkaian dalaman
export const awam = (u: URL) => u.protocol === "https:" && !u.port && /^(?!.*\.(?:local|internal|localhost)$)(?:[a-z0-9-]+\.)+[a-z][a-z0-9-]+$/i.test(u.hostname);

async function cari(link: string): Promise<Kedai> {
  for (let i = 0; i < 6; i++) {
    const k = kedai(link); if (k) return k;
    let u: URL; try { u = new URL(link); } catch { break; }
    if (u.protocol === "http:") u.protocol = "https:";
    if (!awam(u)) break;
    const r = await fetch(u, { redirect: "manual", headers: { "User-Agent": UA, "Accept-Language": "ms,en" }, signal: AbortSignal.timeout(8000) }); await r.body?.cancel();
    const to = r.headers.get("location"); if (!to) break; link = new URL(to, u).href;
  }
  throw new Salah("Link ini tidak menuju ke App Store atau Google Play.");
}

async function gambar(k: Kedai): Promise<string> {
  if (k.kind === "apple") {
    for (const cc of new Set([k.cc, "my", "us"])) {
      const r = await fetch(`https://itunes.apple.com/lookup?id=${k.id}&country=${cc}`, { signal: AbortSignal.timeout(10000) }), a = r.ok ? (await r.json()).results?.[0] : null;
      const p = a?.artworkUrl512 ?? a?.artworkUrl100; if (p) return p;
    }
    throw new Salah("App ini tidak dijumpai di App Store.");
  }
  const r = await fetch(`https://play.google.com/store/apps/details?id=${k.id}&hl=en&gl=MY`, { headers: { "Accept-Language": "en" }, signal: AbortSignal.timeout(12000) });
  if (r.status === 404) throw new Salah("App ini tidak dijumpai di Google Play.");
  const h = r.ok ? await r.text() : "", m = /<meta[^>]+(?:property|name)="(?:og|twitter):image"[^>]+content="([^"]+)"/i.exec(h) ?? /<meta[^>]+content="([^"]+)"[^>]+(?:property|name)="(?:og|twitter):image"/i.exec(h);
  if (!m) throw new Salah("Google Play tidak memberi logo app ini.");
  return m[1].replaceAll("&amp;", "&").replace(/=[a-z0-9-]+$/i, "") + "=s256";
}

export async function ambil(link: string) {
  const k = await cari(link), u = new URL(await gambar(k));
  if (!(awam(u) && (/\.mzstatic\.com$/.test(u.hostname) || /\.googleusercontent\.com$/.test(u.hostname)))) throw new Salah("Logo app ini tidak dapat dibaca.");
  const r = await fetch(u, { signal: AbortSignal.timeout(12000) }), type = (r.headers.get("content-type") ?? "").split(";")[0];
  if (!r.ok || !/^image\/(png|jpeg|webp)$/.test(type)) throw new Salah("Logo app ini tidak dapat dibaca.");
  const b = new Uint8Array(await r.arrayBuffer()); if (b.length > MAX) throw new Salah("Logo app ini terlalu besar.");
  let s = ""; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192));
  return { from: k.kind === "apple" ? "App Store" : "Google Play", image: `data:${type};base64,${btoa(s)}` };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  const out = (x: unknown, status = 200) => Response.json(x, { status, headers: cors });
  try {
    const me = await fetch(Deno.env.get("SUPABASE_URL") + "/rest/v1/rpc/is_admin", { method: "POST", headers: { apikey: Deno.env.get("SUPABASE_ANON_KEY")!, Authorization: req.headers.get("Authorization") ?? "", "Content-Type": "application/json" }, body: "{}" });
    if (!me.ok || (await me.json()) !== true) return out({ error: "Hanya admin boleh ambil logo." }, 403);
    const { url } = await req.json(); if (typeof url !== "string" || url.length > 2000) return out({ error: "Link tidak sah." }, 400);
    return out(await ambil(url.trim()));
  } catch (e) { return out({ error: e instanceof Salah ? e.message : "Kedai app tidak menjawab. Cuba lagi sebentar." }, e instanceof Salah ? 422 : 502); }
});
