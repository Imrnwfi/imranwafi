-- Jalankan selepas soal-jawab.sql. Story bergambar: admin muat naik, penonton nampak selama 24 jam, kemudian dipadam sendiri.
create table if not exists public.stories (id bigint generated always as identity primary key, app_id text references public.apps(id) on delete set null, caption text not null default '' check (char_length(caption) <= 120),
  img text not null check (img ~ '^data:image/(webp|jpeg);base64,[A-Za-z0-9+/=]+$' and octet_length(img) <= 700000), thumb text not null check (thumb ~ '^data:image/(webp|jpeg);base64,[A-Za-z0-9+/=]+$' and octet_length(thumb) <= 40000),
  created_at timestamptz not null default now(), expires_at timestamptz not null default now() + interval '24 hours');
create table if not exists public.story_views (story_id bigint not null references public.stories(id) on delete cascade, visitor text not null, primary key (story_id, visitor));
alter table public.stories enable row level security;
alter table public.story_views enable row level security;
drop policy if exists "baca story aktif" on public.stories;
drop policy if exists "admin urus story" on public.stories;
create policy "baca story aktif" on public.stories for select using (expires_at > now());
create policy "admin urus story" on public.stories for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
revoke all on public.stories, public.story_views from anon, authenticated;
grant select on public.stories to anon, authenticated;
grant insert (app_id, caption, img, thumb), delete on public.stories to authenticated;

create or replace function public.story_seen(sid bigint, visitor text) returns void
language plpgsql security definer set search_path = '' as $$
declare v text := left(story_seen.visitor, 40);
begin
  if v is null or char_length(v) < 8 or not exists (select 1 from public.stories s where s.id = sid and s.expires_at > now()) or (select count(*) from public.story_views w where w.story_id = sid) >= 100000 then return; end if;
  insert into public.story_views (story_id, visitor) values (sid, v) on conflict on constraint story_views_pkey do nothing;
end $$;
create or replace function public.story_counts() returns table (id bigint, n int)
language sql stable security definer set search_path = '' as $$
  select w.story_id, count(*)::int from public.story_views w where public.is_admin() group by 1 $$;
revoke all on function public.story_seen(bigint, text), public.story_counts() from public, anon, authenticated;
grant execute on function public.story_seen(bigint, text) to anon, authenticated;
grant execute on function public.story_counts() to authenticated;
do $$ begin if exists (select 1 from pg_extension where extname = 'pg_cron') then
  perform cron.schedule('padam-story', '13 * * * *', 'delete from public.stories where expires_at < now()'); end if; end $$;
