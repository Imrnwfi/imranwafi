// Baca video dalam playlist YouTube setiap app. Dipanggil setiap 20 minit; setiap playlist disemak kira-kira sekali sejam.
// Jika satu playlist gagal dibaca, senarai lama dikekalkan.
import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type" };
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const listId = (u: string) => (/[?&]list=([\w-]{10,64})/.exec(u) ?? /^((?:PL|UU|FL|OL)[\w-]{8,64})$/.exec(u.trim()))?.[1] ?? "";
const DAYS: Record<string, number> = { second: 0, minute: 0, hour: 0, day: 1, week: 7, month: 30, year: 365 };

async function read(list: string) {
  const r = await fetch(`https://www.youtube.com/playlist?list=${list}&hl=en`, { headers: { "Accept-Language": "en" }, signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error("HTTP " + r.status);
  const all = (await r.text()).split('"lockupViewModel":{').slice(1).map((b, n) => {
    const id = /"contentId":"([\w-]{11})"/.exec(b)?.[1], t = /"lockupMetadataViewModel":\{"title":\{"content":"((?:[^"\\]|\\.)*)"/.exec(b)?.[1];
    const g = /"accessibilityLabel":"[^"]*?(\d+) (second|minute|hour|day|week|month|year)s? ago"/.exec(b.slice(b.indexOf('"metadataRows"')));
    return id && t ? { id, t: JSON.parse(`"${t}"`) as string, d: /"thumbnailBadgeViewModel":\{"text":"([\d:]+)"/.exec(b)?.[1] ?? "", a: g ? +g[1] * DAYS[g[2]] : 9999, n } : null;
  }).filter((v) => v !== null);
  if (!all.length) throw new Error("tiada video dijumpai");
  all.sort((x, y) => x.a - y.a || y.n - x.n); // terbaru dahulu
  const titles = all.map(({ n: _n, ...v }) => v); // semua tajuk, untuk carian
  return { total: titles.length, data: titles.slice(0, 8), titles };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  const [{ data: apps }, { data: rows }] = await Promise.all([db.from("apps").select("id,data"), db.from("videos").select("app_id,list,checked_at")]);
  if (!apps || !rows) return Response.json({ error: "database tidak menjawab" }, { status: 503, headers: cors });
  const old = new Map(rows.map((r) => [r.app_id, r]));
  const want = apps.map((a) => ({ id: a.id as string, list: listId(a.data?.playlist ?? "") })).filter((a) => a.list);
  const gone = [...old.keys()].filter((id) => !want.some((w) => w.id === id));
  if (gone.length) await db.from("videos").delete().in("app_id", gone);
  const last = (w: { id: string; list: string }) => { const o = old.get(w.id); return o && o.list === w.list ? Date.parse(o.checked_at) : 0; };
  const due = want.filter((w) => Date.now() - last(w) > 45 * 6e4).sort((x, y) => last(x) - last(y)).slice(0, 7), log: Record<string, string> = {};
  for (const w of due) {
    const now = new Date().toISOString();
    try { const v = await read(w.list); const { error } = await db.from("videos").upsert({ app_id: w.id, list: w.list, ...v, checked_at: now }); log[w.id] = error?.message ?? `${v.total} video`; }
    catch (e) { log[w.id] = String(e); if (last(w)) await db.from("videos").update({ checked_at: now }).eq("app_id", w.id); }
  }
  return Response.json({ log, menunggu: want.length - due.length }, { headers: cors });
});
