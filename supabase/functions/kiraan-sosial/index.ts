// Baca kiraan subscriber dan follower daripada halaman awam channel (setiap 15 minit), dan logo sekali sehari.
// Jika satu halaman gagal dibaca, nombor lama dikekalkan.
import { createClient } from "jsr:@supabase/supabase-js@2";
import { encodeBase64 } from "jsr:@std/encoding@1/base64";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const page = async (u: string) => {
  const r = await fetch(u, { headers: { "Accept-Language": "en" }, signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error("HTTP " + r.status);
  return await r.text();
};
// Hanya terima link profil YouTube atau TikTok yang sah
const profile = (u: string, host: string) => {
  try { const x = new URL(u); if (x.protocol === "https:" && (x.hostname === host || x.hostname === "www." + host) && /^\/@[\w.-]+\/?$/.test(x.pathname)) return x.pathname.replace(/\/$/, ""); } catch { /* abaikan */ }
  return null;
};
const big = (n: string, s = "") => Math.round(parseFloat(n.replace(/,/g, "")) * ({ k: 1e3, t: 1e3, m: 1e6, b: 1e9 }[s.trim()[0]?.toLowerCase()] ?? 1));
const near = (h: string, w: string) => { const i = h.search(new RegExp(w, "i")); return `${h.length}: ` + (i < 0 ? h.slice(0, 150) : h.slice(Math.max(0, i - 80), i + 60)); };

Deno.serve(async () => {
  const { data: row } = await db.from("social").select("data,checked_at").eq("id", 1).single();
  if (row?.checked_at && Date.now() - Date.parse(row.checked_at) < 12 * 6e4) return Response.json({ skipped: true });
  const { data: st } = await db.from("settings").select("data").eq("id", 1).single();
  const out = { ...(row?.data ?? {}) }, log: Record<string, string> = {};
  const yt = profile(st?.data?.youtube ?? "", "youtube.com"), tt = profile(st?.data?.tiktok ?? "", "tiktok.com");
  if (yt) try {
    const h = await page(`https://www.youtube.com${yt}?hl=en`), m = h.match(/"([\d.,]+)\s?(K|M|B|thousand|million|billion)? subscribers?\b/), i = h.match(/<meta property="og:image" content="(https:\/\/yt3\.(?:googleusercontent|ggpht)\.com\/[^"]+)"/);
    if (m) { out.youtube = big(m[1], m[2]); log.youtube = "ok"; } else log.youtube = near(h, "subscribers");
    if (i && (!out.logo || Date.now() - (out.logo_at ?? 0) > 864e5)) {
      const r = await fetch(i[1].replace(/=s\d+/, "=s176"), { signal: AbortSignal.timeout(15000) }), t = (r.headers.get("content-type") ?? "").split(";")[0], b = new Uint8Array(await r.arrayBuffer());
      if (r.ok && /^image\/(png|jpeg|webp)$/.test(t) && b.length < 80000) { out.logo = `data:${t};base64,${encodeBase64(b)}`; out.logo_at = Date.now(); log.logo = "ok"; } else log.logo = `${t} ${b.length}`;
    }
  } catch (e) { log.youtube = String(e); }
  if (tt) try {
    // Halaman embed rasmi TikTok untuk profil awam
    const h = await page(`https://www.tiktok.com/embed${tt}`), m = h.match(/\\?"followerCount\\?":\s*\\?"?(\d+)/);
    if (m && +m[1] > 0) { out.tiktok = +m[1]; log.tiktok = "ok"; } else log.tiktok = near(h, "follower");
  } catch (e) { log.tiktok = String(e); }
  const { error } = await db.from("social").update({ data: out, checked_at: new Date().toISOString() }).eq("id", 1);
  return Response.json({ log, error: error?.message ?? null, youtube: out.youtube, tiktok: out.tiktok });
});
