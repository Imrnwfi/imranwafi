-- Jalankan selepas sandaran.sql. Soalan penonton untuk setiap app; hanya soalan yang sudah dijawab keluar di laman.
create table if not exists public.questions (id bigint generated always as identity primary key, app_id text not null references public.apps(id) on delete cascade, body text not null check (char_length(body) between 5 and 200), answer text not null default '' check (char_length(answer) <= 800), status text not null default 'menunggu' check (status in ('menunggu','tunjuk')), visitor text, net text, created_at timestamptz not null default now(), check (status = 'menunggu' or answer <> ''));
create index if not exists questions_app on public.questions (app_id, status);
alter table public.questions enable row level security;
drop policy if exists "baca jawapan" on public.questions;
drop policy if exists "admin urus soalan" on public.questions;
create policy "baca jawapan" on public.questions for select using (status = 'tunjuk' or (select public.is_admin()));
create policy "admin urus soalan" on public.questions for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
revoke all on public.questions from anon, authenticated;
grant select (id, app_id, body, answer, status, created_at) on public.questions to anon, authenticated;
grant insert (app_id, body, answer, status), update (body, answer, status), delete on public.questions to authenticated;

create or replace function public.ask_question(aid text, question text, visitor text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare q text := btrim(regexp_replace(coalesce(question,''), '\s+', ' ', 'g')); v text := left(visitor, 40); n text; r bigint;
begin
  if char_length(q) not between 5 and 200 or v is null or char_length(v) < 8 or not exists (select 1 from public.apps where id = aid and published) then return jsonb_build_object('state','salah'); end if;
  if q ~* '(https?:|www\.|[<>]|\S@\S)' then return jsonb_build_object('state','link'); end if;
  if regexp_replace(q, '[\s().+-]', '', 'g') ~ '\d{8,}' then return jsonb_build_object('state','nombor'); end if;
  begin n := md5(split_part(coalesce(current_setting('request.headers', true)::json->>'x-forwarded-for',''), ',', 1)); exception when others then n := ''; end;
  if (select count(*) from public.questions x where x.visitor = v and x.created_at > now() - interval '1 day') >= 5
    or (select count(*) from public.questions x where x.net = n and x.created_at > now() - interval '1 day') >= 15
    or (select count(*) from public.questions x where x.status = 'menunggu') >= 500 then return jsonb_build_object('state','had'); end if;
  insert into public.questions (app_id, body, visitor, net) values (aid, q, v, n) returning id into r;
  return jsonb_build_object('state','ok','id',r);
end $$;
revoke all on function public.ask_question(text, text, text) from public, anon, authenticated;
grant execute on function public.ask_question(text, text, text) to anon, authenticated;
