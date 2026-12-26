-- BiGee 2027 : nouvelles tables. À lancer une fois dans Supabase > SQL Editor. Relançable sans danger.
-- Les anciennes tables (actions, messages, revues) ne sont ni modifiées ni supprimées.

create table if not exists plan_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  name text not null check (name in ('Diana','Daniel')),
  tz text not null default 'Africa/Lome',
  lang text not null default 'fr',
  feed_token uuid not null default gen_random_uuid() unique
);
-- Les deux comptes existants deviennent membres. Un autre compte ne verra rien.
insert into plan_members (user_id, name)
  select distinct on (raw_user_meta_data->>'prenom') id, raw_user_meta_data->>'prenom'
  from auth.users where raw_user_meta_data->>'prenom' in ('Diana','Daniel')
    and not exists (select 1 from plan_members m where m.name = raw_user_meta_data->>'prenom')
  order by raw_user_meta_data->>'prenom', created_at
  on conflict do nothing;

create or replace function plan_is_member() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from plan_members where user_id = auth.uid()) $$;
create or replace function plan_me() returns setof plan_members language sql stable security definer set search_path = public as
$$ select * from plan_members where user_id = auth.uid() $$;
create or replace function plan_set_me(p_tz text, p_lang text) returns void language sql security definer set search_path = public as
$$ update plan_members set tz = coalesce(p_tz, tz), lang = coalesce(p_lang, lang) where user_id = auth.uid() $$;

create table if not exists plan_items (
  id text primary key default gen_random_uuid()::text,
  key text,
  domain text not null,
  title text not null, title_en text,
  who text not null default 'Ensemble' check (who in ('Diana','Daniel','Ensemble','Chacun')),
  freq text not null default 'none' check (freq in ('none','once','daily','weekly','biweekly','monthly')),
  days int[] not null default '{}', nth int,
  start_date date, end_date date,
  time text check (time ~ '^\d\d:\d\d$'), duration int,
  measure text not null default 'check' check (measure in ('check','number')),
  target numeric, unit text, step numeric,
  reminders int[] not null default '{}',
  note text, tentative boolean not null default false,
  moves jsonb not null default '{}',
  archived boolean not null default false,
  created_by text, created_at timestamptz not null default now()
);
create table if not exists plan_logs (
  item_id text not null references plan_items(id) on delete cascade,
  day date not null, person text not null,
  value numeric not null default 1, at timestamptz not null default now(),
  primary key (item_id, day, person)
);
create table if not exists plan_goals (
  id text primary key default gen_random_uuid()::text,
  key text, domain text not null, title text not null, title_en text,
  who text not null default 'Ensemble',
  kind text not null default 'steps' check (kind in ('number','steps')),
  start_value numeric, current_value numeric, target_value numeric, unit text,
  due_date date, steps jsonb not null default '[]', note text, sort int not null default 0,
  created_at timestamptz not null default now()
);
create table if not exists plan_readings (
  id text primary key default gen_random_uuid()::text,
  start_date date not null, end_date date not null,
  passage text not null, passage_en text, theme text, theme_en text
);
create table if not exists plan_income (
  id text primary key default gen_random_uuid()::text,
  day date not null, person text not null, source text not null default '',
  amount numeric not null, created_at timestamptz not null default now()
);
create table if not exists plan_push (
  endpoint text primary key, p256dh text not null, auth text not null,
  person text not null, lang text not null default 'fr', updated_at timestamptz not null default now()
);
create table if not exists plan_secret (name text primary key, value text not null);
insert into plan_secret values ('cron', gen_random_uuid()::text || gen_random_uuid()::text) on conflict do nothing;
create table if not exists plan_sent (key text primary key, at timestamptz not null default now());

-- Droits : seuls les deux membres lisent et écrivent.
do $$ declare t text; begin
  foreach t in array array['plan_items','plan_logs','plan_goals','plan_readings','plan_income','plan_push'] loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists membres on %I', t);
    execute format('create policy membres on %I for all to authenticated using (plan_is_member()) with check (plan_is_member())', t);
    execute format('grant select, insert, update, delete on %I to authenticated', t);
    execute format('revoke all on %I from anon', t);
  end loop;
  foreach t in array array['plan_members','plan_secret','plan_sent'] loop
    execute format('alter table %I enable row level security', t);
    execute format('revoke all on %I from anon, authenticated', t);
  end loop;
  foreach t in array array['plan_items','plan_logs','plan_goals','plan_readings','plan_income'] loop
    begin execute format('alter publication supabase_realtime add table %I', t); exception when others then null; end;
  end loop;
end $$;

-- Lecture pour Google Agenda : adresse secrète propre à chaque personne.
create or replace function plan_feed(p_token uuid) returns json language sql stable security definer set search_path = public as $$
  select json_build_object('person', m.name, 'tz', m.tz, 'lang', m.lang,
    'items', (select coalesce(json_agg(i), '[]') from plan_items i where not archived),
    'readings', (select coalesce(json_agg(r), '[]') from plan_readings r))
  from plan_members m where m.feed_token = p_token $$;

-- Fonctions des rappels, protégées par le secret créé plus haut.
create or replace function plan_ok(p_secret text) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from plan_secret where name = 'cron' and value = p_secret) $$;
create or replace function plan_reminder_data(p_secret text) returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'items', (select coalesce(json_agg(i), '[]') from plan_items i where not archived),
    'members', (select coalesce(json_agg(json_build_object('name', name, 'tz', tz)), '[]') from plan_members),
    'logs', (select coalesce(json_agg(l), '[]') from plan_logs l where day > current_date - 45),
    'readings', (select coalesce(json_agg(r), '[]') from plan_readings r),
    'subs', (select coalesce(json_agg(p), '[]') from plan_push p))
  where plan_ok(p_secret) $$;
create or replace function plan_claim(p_secret text, p_keys text[]) returns setof text language plpgsql security definer set search_path = public as $$
begin
  if not plan_ok(p_secret) then return; end if;
  delete from plan_sent where at < now() - interval '7 days';
  return query insert into plan_sent (key) select unnest(p_keys) on conflict do nothing returning plan_sent.key;
end $$;
create or replace function plan_prune(p_secret text, p_endpoints text[]) returns void language sql security definer set search_path = public as
$$ delete from plan_push where endpoint = any(p_endpoints) and plan_ok(p_secret) $$;

revoke all on function plan_me(), plan_set_me(text, text), plan_ok(text) from public, anon;
grant execute on function plan_me(), plan_set_me(text, text) to authenticated;
grant execute on function plan_feed(uuid), plan_reminder_data(text), plan_claim(text, text[]), plan_prune(text, text[]) to anon, authenticated;

-- Réveil des rappels toutes les 5 minutes.
do $$ begin
  create extension if not exists pg_cron;
  create extension if not exists pg_net;
  perform cron.schedule('bigee-rappels', '*/5 * * * *', $c$
    select net.http_post(url := 'https://bi-gee.vercel.app/api/reminders', body := '{}'::jsonb,
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', (select value from public.plan_secret where name = 'cron'))) $c$);
exception when others then raise warning 'Rappels non programmés : %', sqlerrm;
end $$;
