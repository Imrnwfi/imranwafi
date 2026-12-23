-- Jalankan selepas supabase.sql.
alter table public.videos add column if not exists titles jsonb not null default '[]';

-- Hasil semakan link. Diisi oleh supabase/functions/semak-link (sekali sehari), dibaca admin sahaja.
create table if not exists public.link_checks (app_id text primary key references public.apps(id) on delete cascade, url text not null, state text not null, note text not null default '', fails int not null default 0, checked_at timestamptz not null default now());
alter table public.link_checks enable row level security;
drop policy if exists "admin baca semakan" on public.link_checks;
create policy "admin baca semakan" on public.link_checks for select to authenticated using ((select public.is_admin()));
revoke all on public.link_checks from anon, authenticated;
grant select on public.link_checks to authenticated;
grant select, insert, update, delete on public.link_checks to service_role;

-- Cadangan app. Penonton hanya boleh menghantar dan mengundi melalui fungsi di bawah.
create table if not exists public.requests (id bigint generated always as identity primary key, name text not null check (char_length(name) between 2 and 40), norm text not null unique, votes int not null default 0, status text not null default 'menunggu' check (status in ('menunggu','tunjuk','siap')), created_at timestamptz not null default now());
create table if not exists public.request_votes (request_id bigint not null references public.requests(id) on delete cascade, visitor text not null, net text not null, at timestamptz not null default now(), primary key (request_id, visitor));
create index if not exists request_votes_net on public.request_votes (net, at);
alter table public.requests enable row level security;
alter table public.request_votes enable row level security;
drop policy if exists "baca permintaan" on public.requests;
drop policy if exists "admin urus permintaan" on public.requests;
drop policy if exists "admin buang permintaan" on public.requests;
create policy "baca permintaan" on public.requests for select using (status = 'tunjuk' or (select public.is_admin()));
create policy "admin urus permintaan" on public.requests for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin buang permintaan" on public.requests for delete to authenticated using ((select public.is_admin()));
revoke all on public.requests, public.request_votes from anon, authenticated;
grant select on public.requests to anon, authenticated;
grant update (status), delete on public.requests to authenticated;

create or replace function public.vote_app(rid bigint, visitor text) returns int
language plpgsql security definer set search_path = '' as $$
declare v text := left(visitor, 40); n text; r int; c int;
begin
  if v is null or char_length(v) < 8 then return null; end if;
  begin n := md5(split_part(coalesce(current_setting('request.headers', true)::json->>'x-forwarded-for',''), ',', 1)); exception when others then n := ''; end;
  if (select count(*) from public.request_votes where net = n and at > now() - interval '1 day') >= 60 then return null; end if;
  if not exists (select 1 from public.requests where id = rid and status <> 'siap') then return null; end if;
  insert into public.request_votes (request_id, visitor, net) values (rid, v, n) on conflict do nothing;
  get diagnostics c = row_count;
  update public.requests set votes = votes + c where id = rid returning votes into r;
  return r;
end $$;

create or replace function public.request_app(app_name text, visitor text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare nm text := btrim(regexp_replace(coalesce(app_name,''), '\s+', ' ', 'g')); k text; a text; q public.requests; v text := left(visitor, 40);
begin
  k := lower(regexp_replace(nm, '[^[:alnum:]]', '', 'g'));
  if char_length(nm) not between 2 and 40 or char_length(k) < 2 or nm ~* '(https?:|www\.|[<>@])' or v is null or char_length(v) < 8 then return jsonb_build_object('state','salah'); end if;
  select id into a from public.apps where published and lower(regexp_replace(data->>'name', '[^[:alnum:]]', '', 'g')) = k limit 1;
  if a is not null then return jsonb_build_object('state','ada','app',a); end if;
  select * into q from public.requests where norm = k;
  if not found then
    if (select count(*) from public.requests where created_at > now() - interval '1 day') >= 100
      or (select count(*) from public.request_votes rv join public.requests r on r.id = rv.request_id where rv.visitor = v and r.created_at > now() - interval '1 day') >= 5 then return jsonb_build_object('state','had'); end if;
    insert into public.requests (name, norm) values (nm, k) on conflict (norm) do update set norm = excluded.norm returning * into q;
  end if;
  perform public.vote_app(q.id, v);
  return jsonb_build_object('state', q.status);
end $$;
revoke all on function public.vote_app(bigint, text), public.request_app(text, text) from public, anon, authenticated;
grant execute on function public.vote_app(bigint, text), public.request_app(text, text) to anon, authenticated;
