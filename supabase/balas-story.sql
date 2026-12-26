-- Jalankan selepas story.sql. Balasan penonton kepada story. Hanya admin boleh baca; dipadam sendiri selepas 30 hari.
create table if not exists public.story_replies (
  id bigint generated always as identity primary key, story_id bigint not null, about text not null default 'Story', body text not null check (char_length(body) between 1 and 200),
  seen boolean not null default false, visitor text, net text, created_at timestamptz not null default now()
);
create index if not exists story_replies_visitor on public.story_replies (visitor, created_at);
create index if not exists story_replies_net on public.story_replies (net, created_at);
alter table public.story_replies enable row level security;
drop policy if exists "admin urus balasan" on public.story_replies;
create policy "admin urus balasan" on public.story_replies for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
revoke all on public.story_replies from anon, authenticated;
grant select (id, story_id, about, body, seen, created_at), update (seen), delete on public.story_replies to authenticated;

create or replace function public.reply_story(sid bigint, reply text, visitor text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare q text := btrim(regexp_replace(coalesce(reply,''), '\s+', ' ', 'g')); v text := left(reply_story.visitor, 40); n text; t text;
begin
  if char_length(q) not between 1 and 200 or v is null or char_length(v) < 8 then return jsonb_build_object('state','salah'); end if;
  select coalesce(nullif(s.caption, ''), a.data->>'name', 'Story') into t from public.stories s left join public.apps a on a.id = s.app_id where s.id = sid and s.expires_at > now();
  if t is null then return jsonb_build_object('state','tamat'); end if;
  if q ~* '(https?:|www\.|[<>]|\S@\S)' then return jsonb_build_object('state','link'); end if;
  if regexp_replace(q, '[\s().+-]', '', 'g') ~ '\d{8,}' then return jsonb_build_object('state','nombor'); end if;
  begin n := md5(split_part(coalesce(current_setting('request.headers', true)::json->>'x-forwarded-for',''), ',', 1)); exception when others then n := ''; end;
  if (select count(*) from public.story_replies x where x.visitor = v and x.story_id = sid) >= 5
    or (select count(*) from public.story_replies x where x.visitor = v and x.created_at > now() - interval '1 day') >= 15
    or (select count(*) from public.story_replies x where x.net = n and x.created_at > now() - interval '1 day') >= 40
    or (select count(*) from public.story_replies) >= 5000 then return jsonb_build_object('state','had'); end if;
  insert into public.story_replies (story_id, about, body, visitor, net) values (sid, left(t, 120), q, v, n);
  return jsonb_build_object('state','ok');
end $$;
revoke all on function public.reply_story(bigint, text, text) from public, anon, authenticated;
grant execute on function public.reply_story(bigint, text, text) to anon, authenticated;
do $$ begin if exists (select 1 from pg_extension where extname = 'pg_cron') then
  perform cron.schedule('padam-balasan-story', '23 3 * * *', $c$delete from public.story_replies where created_at < now() - interval '30 days'$c$); end if; end $$;
