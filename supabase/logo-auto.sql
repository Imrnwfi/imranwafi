-- Logo app ikut kedai app, disemak setiap hari oleh fungsi logo-app. Juga teks story, untuk pembaca skrin dan senarai Admin.
create table if not exists public.icon_checks (id text primary key, state text not null, note text not null default '', checked_at timestamptz not null default now(), changed_at timestamptz);
alter table public.icon_checks enable row level security;
revoke all on public.icon_checks from anon, authenticated;
grant select on public.icon_checks to authenticated;
grant select, insert, update, delete on public.icon_checks to service_role;
drop policy if exists "admin baca semakan logo" on public.icon_checks;
create policy "admin baca semakan logo" on public.icon_checks for select to authenticated using ((select public.is_admin()));

-- Tukar logo sahaja, supaya suntingan lain yang dibuat serentak dalam Admin tidak hilang. cid diisi untuk app luar dalam koleksi.
create or replace function public.set_icon(aid text, icon text, cid text default null) returns boolean
language plpgsql security definer set search_path = '' as $$
declare i text := set_icon.icon; n int;
begin
  if i is null or i !~ '^data:image/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$' or octet_length(i) > 90000 then return false; end if;
  if cid is null then
    update public.apps a set data = jsonb_set(a.data, '{icon}', to_jsonb(i)) where a.id = aid and coalesce(a.data->>'icon_auto', 'true') <> 'false' and a.data->>'icon' is distinct from i;
  else
    update public.collections c set data = jsonb_set(c.data, '{items}', (select jsonb_agg(case when e->>'id' = aid then jsonb_set(e, '{icon}', to_jsonb(i)) else e end order by o) from jsonb_array_elements(c.data->'items') with ordinality as t(e, o)))
      where c.id = cid and exists (select 1 from jsonb_array_elements(c.data->'items') e where e->>'id' = aid and coalesce(e->>'app', '') = '' and coalesce(e->>'icon_auto', 'true') <> 'false' and e->>'icon' is distinct from i);
  end if;
  get diagnostics n = row_count; return n > 0;
end $$;
revoke all on function public.set_icon(text, text, text) from public, anon, authenticated;
grant execute on function public.set_icon(text, text, text) to service_role;

alter table public.stories add column if not exists teks text not null default '' check (char_length(teks) <= 200);
grant insert (teks) on public.stories to authenticated;
-- reply_story: tajuk balasan ambil teks story jika tiada ayat
do $$ declare f text := pg_get_functiondef('public.reply_story(bigint,text,text)'::regprocedure); begin
  if f not like '%s.teks%' then execute replace(f, 'nullif(s.caption, '''')', 'nullif(s.caption, ''''), nullif(s.teks, '''')'); end if; end $$;
-- Jadual: cron.schedule('logo-app', '51 21 * * *', ...) panggil fungsi logo-app dengan {"sync":true}  (5:51 pagi waktu Malaysia)
