-- Jalankan selepas balas-story.sql. Suka pada story: satu bagi setiap pelawat, boleh dibatalkan. Dipadam bersama story.
create table if not exists public.story_likes (story_id bigint not null references public.stories(id) on delete cascade, visitor text not null, primary key (story_id, visitor));
alter table public.story_likes enable row level security;
revoke all on public.story_likes from anon, authenticated;

create or replace function public.like_story(sid bigint, liked boolean, visitor text) returns void
language plpgsql security definer set search_path = '' as $$
declare v text := left(like_story.visitor, 40);
begin
  if v is null or char_length(v) < 8 or liked is null or not exists (select 1 from public.stories s where s.id = sid and s.expires_at > now()) then return; end if;
  if not liked then delete from public.story_likes l where l.story_id = sid and l.visitor = v; return; end if;
  if (select count(*) from public.story_likes l where l.story_id = sid) >= 100000 then return; end if;
  insert into public.story_likes (story_id, visitor) values (sid, v) on conflict on constraint story_likes_pkey do nothing;
end $$;
create or replace function public.story_like_counts() returns table (id bigint, n int)
language sql stable security definer set search_path = '' as $$
  select l.story_id, count(*)::int from public.story_likes l where public.is_admin() group by 1 $$;
revoke all on function public.like_story(bigint, boolean, text), public.story_like_counts() from public, anon, authenticated;
grant execute on function public.like_story(bigint, boolean, text) to anon, authenticated;
grant execute on function public.story_like_counts() to authenticated;
