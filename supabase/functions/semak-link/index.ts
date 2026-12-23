// Semak link setiap app sekali sehari, atau bila admin tekan "Semak sekarang".
// rosak = halaman tiada atau pelayan tidak menjawab dua kali; ragu = laman menghalang semakan automatik.
import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type" };
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

async function check(url: string): Promise<{ state: string; note: string }> {
  try {
    const r = await fetch(url, { redirect: "follow", headers: { "Accept-Language": "ms,en", Accept: "text/html,*/*" }, signal: AbortSignal.timeout(15000) });
    const h = (await r.text()).slice(0, 200000), t = (/<title[^>]*>([^<]{0,120})/i.exec(h)?.[1] ?? "").trim();
    if (r.status === 404 || r.status === 410 || /not found|\b404\b|tidak dijumpai/i.test(t)) return { state: "rosak", note: "Halaman tidak dijumpai" };
    if (r.status >= 500) return { state: "gagal", note: "Pelayan bermasalah (" + r.status + ")" };
    if (!r.ok) return { state: "ragu", note: "Laman ini menghalang semakan automatik" };
    return { state: "ok", note: "" };
  } catch (e) {
    return /http2|stream|protocol/i.test(String(e)) ? { state: "ragu", note: "Laman ini menghalang semakan automatik" } : { state: "gagal", note: "Pelayan tidak menjawab" };
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  const [{ data: apps }, { data: rows }] = await Promise.all([db.from("apps").select("id,data"), db.from("link_checks").select("*")]);
  if (!apps || !rows) return Response.json({ error: "database tidak menjawab" }, { status: 503, headers: cors });
  const old = new Map(rows.map((r) => [r.app_id, r]));
  const want = apps.map((a) => ({ id: a.id as string, url: String(a.data?.link ?? "") })).filter((a) => /^https?:\/\//.test(a.url));
  const gone = [...old.keys()].filter((id) => !want.some((w) => w.id === id));
  if (gone.length) await db.from("link_checks").delete().in("app_id", gone);
  const due = want.filter((w) => { const o = old.get(w.id); return !o || o.url !== w.url || Date.now() - Date.parse(o.checked_at) > 5 * 6e4; });
  const out: Record<string, string> = {};
  for (let i = 0; i < due.length; i += 5) await Promise.all(due.slice(i, i + 5).map(async (w) => {
    const o = old.get(w.id), r = await check(w.url), fails = r.state === "gagal" ? (o && o.url === w.url ? o.fails : 0) + 1 : 0;
    if (r.state === "gagal") r.state = fails >= 2 ? "rosak" : "ragu";
    const { error } = await db.from("link_checks").upsert({ app_id: w.id, url: w.url, ...r, fails, checked_at: new Date().toISOString() });
    out[w.id] = error?.message ?? r.state + (r.note ? ": " + r.note : "");
  }));
  return Response.json(out, { headers: cors });
});
