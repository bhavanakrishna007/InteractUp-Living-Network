-- Run once in a NEW Supabase project. Do not run against a production InteractUp database.
begin;
create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 role text not null default 'participant' check(role in ('participant','team','admin')),
 alias text not null check(char_length(alias) between 1 and 70),
 created_at timestamptz not null default now()
);
create function public.new_profile() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.profiles(id,alias) values(new.id,'Member-'||left(new.id::text,8)) on conflict do nothing;
 return new;
end $$;
revoke all on function public.new_profile() from public,anon,authenticated;
create trigger iu_new_profile after insert on auth.users for each row execute function public.new_profile();
insert into public.profiles(id,alias) select id,'Member-'||left(id::text,8) from auth.users on conflict do nothing;
create function public.is_admin() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.profiles where id=(select auth.uid()) and role='admin')
$$;
create function public.is_team() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.profiles where id=(select auth.uid()) and role in ('team','admin'))
$$;
revoke all on function public.is_admin(),public.is_team() from public,anon,authenticated;
grant execute on function public.is_admin(),public.is_team() to authenticated,anon;

create table public.announcements (
 id uuid primary key default gen_random_uuid(), title text not null check(char_length(title) between 1 and 160),
 category text not null check(char_length(category) between 1 and 60), body text not null check(char_length(body) between 1 and 5000),
 published boolean not null default false, created_at timestamptz not null default now()
);
create table public.events (
 id uuid primary key default gen_random_uuid(), title text not null check(char_length(title) between 1 and 160),
 description text not null check(char_length(description) between 1 and 5000), starts_at timestamptz not null,
 published boolean not null default false, registration_open boolean not null default false
);
create table public.registrations (
 event_id uuid references public.events(id) on delete cascade, user_id uuid default auth.uid() references public.profiles(id) on delete cascade,
 created_at timestamptz not null default now(), primary key(event_id,user_id)
);
create table public.applications (
 id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
 programme text not null check(char_length(programme) between 1 and 120), message text not null check(char_length(message) between 1 and 1500),
 status text not null default 'submitted' check(status in ('submitted','reviewing','accepted','declined')),
 created_at timestamptz not null default now()
);
create table public.tasks (
 id uuid primary key default gen_random_uuid(), title text not null check(char_length(title) between 1 and 160),
 description text not null check(char_length(description) between 1 and 3000), open boolean not null default true,
 created_at timestamptz not null default now()
);
create table public.task_claims (
 task_id uuid references public.tasks(id) on delete cascade, user_id uuid default auth.uid() references public.profiles(id) on delete cascade,
 status text not null default 'claimed' check(status in ('claimed','submitted','approved','returned')),
 updated_at timestamptz not null default now(), primary key(task_id,user_id)
);
create table public.results (
 event_id uuid references public.events(id) on delete cascade, user_id uuid references public.profiles(id) on delete cascade,
 outcome text not null check(outcome in ('win','loss')), recorded_at timestamptz not null default now(), primary key(event_id,user_id)
);
create table public.certificates (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles(id) on delete cascade,
 title text not null check(char_length(title) between 1 and 160), issued_at timestamptz not null default now(),
 revoked boolean not null default false, code uuid not null unique default gen_random_uuid()
);
create table public.drafts (
 user_id uuid default auth.uid() references public.profiles(id) on delete cascade,
 kind text not null check(kind in ('pitch','lesson')), content jsonb not null check(jsonb_typeof(content)='object' and octet_length(content::text)<=20000),
 updated_at timestamptz not null default now(), primary key(user_id,kind)
);
-- Explicit grants, no reliance on default grants.
do $$ declare t text; begin
 foreach t in array array['profiles','announcements','events','registrations','applications','tasks','task_claims','results','certificates','drafts'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from public,anon,authenticated',t);
 end loop;
end $$;
grant select on public.announcements,public.events to anon,authenticated;
grant insert,update,delete on public.announcements,public.events to authenticated;
grant select on public.profiles,public.registrations,public.applications,public.tasks,public.task_claims,public.results,public.certificates,public.drafts to authenticated;
grant insert(event_id) on public.registrations to authenticated;
grant delete on public.registrations to authenticated;
grant insert(programme,message) on public.applications to authenticated;
grant update(status) on public.applications to authenticated;
grant insert,update,delete on public.tasks,public.results,public.certificates to authenticated;
grant insert(user_id,kind,content,updated_at),update(user_id,kind,content,updated_at) on public.drafts to authenticated;
grant delete on public.drafts to authenticated;

create policy profile_read on public.profiles for select using(id=(select auth.uid()) or public.is_admin());
create policy news_read on public.announcements for select using(published or public.is_admin());
create policy news_admin on public.announcements for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy event_read on public.events for select using(published or public.is_admin());
create policy event_admin on public.events for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy registration_read on public.registrations for select to authenticated using(user_id=(select auth.uid()) or public.is_admin());
create policy registration_create on public.registrations for insert to authenticated with check(user_id=(select auth.uid()) and exists(select 1 from public.events e where e.id=event_id and e.published and e.registration_open and e.starts_at>now()));
create policy registration_remove on public.registrations for delete to authenticated using(user_id=(select auth.uid()));
create policy application_read on public.applications for select to authenticated using(user_id=(select auth.uid()) or public.is_admin());
create policy application_create on public.applications for insert to authenticated with check(user_id=(select auth.uid()) and status='submitted');
create policy application_review on public.applications for update to authenticated using(public.is_admin()) with check(public.is_admin());
create policy task_read on public.tasks for select to authenticated using(public.is_team());
create policy task_admin on public.tasks for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy claims_read on public.task_claims for select to authenticated using((user_id=(select auth.uid()) and public.is_team()) or public.is_admin());
create policy results_read on public.results for select to authenticated using(user_id=(select auth.uid()) or public.is_admin());
create policy results_admin on public.results for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy cert_read on public.certificates for select to authenticated using(user_id=(select auth.uid()) or public.is_admin());
create policy cert_admin on public.certificates for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy draft_owner on public.drafts for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));

-- Stateful writes through guarded RPCs, never permit client-side role or point escalation.
create function public.set_member_role(member uuid, new_role text) returns void language plpgsql security definer set search_path='' as $$
begin
 if not public.is_admin() or new_role not in ('participant','team') then raise exception 'Not authorised'; end if;
 update public.profiles set role=new_role where id=member and role<>'admin';
 if not found then raise exception 'Member not found or protected'; end if;
end $$;
create function public.claim_task(task uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 if not public.is_team() then raise exception 'Team access required'; end if;
 if not exists(select 1 from public.tasks where id=task and open) then raise exception 'Task not open'; end if;
 insert into public.task_claims(task_id,user_id) values(task,auth.uid()) on conflict do nothing;
end $$;
create function public.submit_task(task uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 if not public.is_team() then raise exception 'Team access required'; end if;
 update public.task_claims set status='submitted',updated_at=now() where task_id=task and user_id=auth.uid() and status in ('claimed','returned');
 if not found then raise exception 'No claim ready for submission'; end if;
end $$;
create function public.review_task(task uuid,member uuid,decision text) returns void language plpgsql security definer set search_path='' as $$
begin
 if not public.is_admin() or decision not in ('approved','returned') then raise exception 'Not authorised'; end if;
 update public.task_claims set status=decision,updated_at=now() where task_id=task and user_id=member and status='submitted';
 if not found then raise exception 'Task is not awaiting review'; end if;
end $$;
-- Public verification deliberately returns no identity/contact details. A long random code is required.
create function public.verify_certificate(verification_code uuid) returns table(title text,issued_at timestamptz,valid boolean) language sql stable security definer set search_path='' as $$
 select c.title,c.issued_at,not c.revoked from public.certificates c where c.code=verification_code
$$;
-- Verified competition results only. Only pseudonymous aliases are returned. Streak is most recent consecutive wins.
create function public.leaderboard() returns table(alias text,total_wins bigint,streak bigint) language sql stable security definer set search_path='' as $$
 with ordered as (
 select r.user_id,r.outcome,row_number() over(partition by r.user_id order by e.starts_at desc,e.id desc) as rn
 from public.results r join public.events e on e.id=r.event_id
 where e.published and e.starts_at<=now()
 ), stats as (
 select user_id,count(*) filter(where outcome='win') as wins,
 coalesce(min(rn) filter(where outcome='loss')-1,count(*)) as run
 from ordered group by user_id
 ) select p.alias,s.wins,s.run from stats s join public.profiles p on p.id=s.user_id order by s.wins desc,s.run desc,p.alias limit 100
$$;
create function public.my_streak() returns table(total_wins bigint,streak bigint) language sql stable security definer set search_path='' as $$
 with ordered as (
 select r.outcome,row_number() over(order by e.starts_at desc,e.id desc) as rn
 from public.results r join public.events e on e.id=r.event_id where r.user_id=auth.uid() and e.published and e.starts_at<=now()
 ) select count(*) filter(where outcome='win'),coalesce(min(rn) filter(where outcome='loss')-1,count(*)) from ordered
$$;
revoke all on function public.set_member_role(uuid,text),public.claim_task(uuid),public.submit_task(uuid),public.review_task(uuid,uuid,text),public.verify_certificate(uuid),public.leaderboard(),public.my_streak() from public,anon,authenticated;
grant execute on function public.set_member_role(uuid,text),public.claim_task(uuid),public.submit_task(uuid),public.review_task(uuid,uuid,text),public.leaderboard(),public.my_streak() to authenticated;
grant execute on function public.verify_certificate(uuid) to anon,authenticated;
create index on public.applications(user_id);
create index on public.registrations(user_id);
create index on public.task_claims(user_id);
create index on public.results(user_id);
create index on public.certificates(user_id);
-- Public event gallery. Only administrators can publish non-sensitive images.
create table public.gallery_assets (
 id uuid primary key default gen_random_uuid(),
 title text not null check(char_length(title) between 1 and 160),
 object_path text not null unique check(object_path ~ '^[a-f0-9-]{36}[.](jpg|png|webp)$'),
 created_at timestamptz not null default now()
);
alter table public.gallery_assets enable row level security;
revoke all on public.gallery_assets from public,anon,authenticated;
grant select on public.gallery_assets to anon,authenticated;
grant insert,delete on public.gallery_assets to authenticated;
create policy gallery_read on public.gallery_assets for select using(true);
create policy gallery_admin on public.gallery_assets for all to authenticated using(public.is_admin()) with check(public.is_admin());
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values('iu-public-gallery','iu-public-gallery',true,5242880,array['image/jpeg','image/png','image/webp']);
create policy iu_gallery_admin_insert on storage.objects for insert to authenticated
 with check(bucket_id='iu-public-gallery' and public.is_admin() and name ~ '^[a-f0-9-]{36}[.](jpg|png|webp)$');
create policy iu_gallery_admin_read on storage.objects for select to authenticated
 using(bucket_id='iu-public-gallery' and public.is_admin());
create policy iu_gallery_admin_delete on storage.objects for delete to authenticated
 using(bucket_id='iu-public-gallery' and public.is_admin());

-- Permanent claim uses one verified win per block. Serialize claims by account to prevent double-spending.
create table public.territory_claims (
 block integer primary key check(block between 1 and 24),
 user_id uuid not null references public.profiles(id) on delete cascade,
 created_at timestamptz not null default now()
);
alter table public.territory_claims enable row level security;
revoke all on public.territory_claims from public,anon,authenticated;
grant select on public.territory_claims to authenticated;
create policy territory_own on public.territory_claims for select to authenticated using(user_id=(select auth.uid()) or public.is_admin());
create function public.claim_territory(block_number integer) returns void language plpgsql security definer set search_path='' as $$
declare available bigint; used bigint;
begin
 if auth.uid() is null then raise exception 'Sign in first'; end if;
 if block_number not between 1 and 24 then raise exception 'Invalid block'; end if;
 perform 1 from public.profiles where id=auth.uid() for update;
 if not found then raise exception 'Member not found'; end if;
 select total_wins into available from public.my_streak();
 select count(*) into used from public.territory_claims where user_id=auth.uid();
 if available<=used then raise exception 'An unused verified win is required'; end if;
 insert into public.territory_claims(block,user_id) values(block_number,auth.uid());
end $$;
create function public.territory_map() returns table(block integer,alias text,mine boolean) language sql stable security definer set search_path='' as $$
 select t.block,p.alias,t.user_id=auth.uid() from public.territory_claims t join public.profiles p on p.id=t.user_id order by t.block
$$;
revoke all on function public.claim_territory(integer),public.territory_map() from public,anon,authenticated;
grant execute on function public.claim_territory(integer),public.territory_map() to authenticated;
commit;
