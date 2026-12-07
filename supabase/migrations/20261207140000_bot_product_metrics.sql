-- P1b (флаг bot_v2): метрики продукта для бота — /today /funnel /unit /week, блок «Продукт» сводки 09:00 и недельный
-- отчёт по понедельникам. Принцип приватности №1: функции отдают только агрегаты (числа, доли, секунды, $), без имён,
-- текстов, токенов и id семей. Демо-семьи (families.is_demo) исключены везде. Порог k (K_MIN = 3) применяет бот.
--
-- 1) public.product_events — события, которых нет в таблицах: стена оплаты, «книга записана» (веха 1B), PDF открыт,
--    загрузка записи (платформа по user-agent, длительность), история готова. props — только числа и короткие коды,
--    без текста и имён (check на размер). family_id с каскадом: удаление семьи (delete-families) удаляет и её события.
--    Пишет public.product_track() (lib/analytics/track.ts, за флагом bot_v2): семья по id / токену ссылки / истории,
--    демо не пишутся, once — одно событие на семью (или на историю).
-- 2) public.bot_family_milestones(now) — вехи воронки на семью (без демо): время каждой вехи, без имён.
-- 3) public.bot_product_metrics(from, to, now) — всё для отчётов за окно [from, to): активность, воронка когорты окна,
--    когорта 7 / 14 дней, «застряли», качество, загрузки по платформам, центры, конверсия стены оплаты.
-- 4) public.bot_unit_costs(from, to, now) — расход ИИ на каждую книгу, записанную в окне (без id семей): $ и время.
-- 5) pg_cron 'bot-weekly' — понедельник 04:00 UTC (= 09:00 Алматы) → POST /api/cron/weekly (адрес из kick_url).
-- Границы суток / недель по Алматы (UTC+5) считает бот и передаёт готовыми timestamptz.

create table public.product_events (
  id bigint generated always as identity primary key,
  family_id uuid not null references public.families(id) on delete cascade,
  kind text not null check (kind ~ '^[a-z][a-z_]{1,39}$'),
  props jsonb not null default '{}'::jsonb check (jsonb_typeof(props) = 'object' and length(props::text) <= 400),
  created_at timestamptz not null default now()
);
create index product_events_kind_at on public.product_events (kind, created_at);
create index product_events_family_kind on public.product_events (family_id, kind);
grant all on table public.product_events to service_role;
grant usage, select on sequence public.product_events_id_seq to service_role;
alter table public.product_events enable row level security;

-- Событие продукта. Семья — p_family, иначе по токену ссылки (p_token), иначе по истории (p_story; story_id ляжет в props).
-- Демо и неизвестная семья — false, без записи. p_once: уже есть такое событие у семьи (с историей — у этой истории) — false.
create or replace function public.product_track(
  p_kind text,
  p_family uuid default null,
  p_token text default null,
  p_story uuid default null,
  p_props jsonb default '{}'::jsonb,
  p_once boolean default false
) returns boolean
language plpgsql security definer set search_path = '' as $fn$
declare
  fam uuid := p_family;
  props jsonb := case when jsonb_typeof(p_props) = 'object' then p_props else '{}'::jsonb end;
begin
  if fam is null and p_token is not null and p_token <> '' then
    select f.id into fam from public.families f where f.access_token = p_token;
  end if;
  if p_story is not null then
    if fam is null then
      select s.family_id into fam from public.stories s where s.id = p_story;
    end if;
    props := props || jsonb_build_object('story_id', p_story);
  end if;
  if fam is null or not exists (select 1 from public.families f where f.id = fam and not f.is_demo) then
    return false;
  end if;
  if p_once and exists (
    select 1 from public.product_events e
     where e.family_id = fam and e.kind = p_kind
       and (p_story is null or e.props->>'story_id' = p_story::text)
  ) then
    return false;
  end if;
  insert into public.product_events (family_id, kind, props) values (fam, p_kind, props);
  return true;
end
$fn$;

-- Вехи воронки на семью (без демо). least / greatest пропускают null.
--   consent_at    — первая галочка (family_consents) или голосовое согласие рассказчика (storytellers.consent_at)
--   first_story_at — первый основной рассказ (без уточнений и пропусков)
--   roots_at      — «Корни» готовы: глава roots в book_chapters (ready); у семьи без book_chapters (банк v1) — рассказ
--                   раздела roots в ready
--   paywall_at    — стена оплаты показана (событие paywall_shown) или семья дошла до оплаты (demo_orders, любой статус)
--   paid_at       — оплачена книга (demo_orders digital / print, paid_demo)
--   recorded_at   — «книга записана» (веха 1B, событие book_recorded)
--   pdf_at        — PDF собран (books ready), открыт (событие pdf_opened) или оплачена печать
--   last_activity_at — последний рассказ или начало сессии
create or replace function public.bot_family_milestones(p_now timestamptz default now())
returns table (
  family_id uuid, source text, archive_consent boolean, created_at timestamptz,
  consent_at timestamptz, first_story_at timestamptz, roots_at timestamptz, paywall_at timestamptz, paid_at timestamptz,
  recorded_at timestamptz, pdf_at timestamptz, last_activity_at timestamptz
)
language sql stable security definer set search_path = '' as $fn$
  select
    f.id,
    f.source::text,
    f.archive_consent,
    f.created_at,
    least(
      (select min(c.created_at) from public.family_consents c where c.family_id = f.id),
      (select min(s.consent_at) from public.storytellers s where s.family_id = f.id)),
    (select min(st.created_at) from public.stories st
      where st.family_id = f.id and st.parent_story_id is null and st.status::text not in ('skipped')),
    coalesce(
      (select min(bc.created_at) from public.book_chapters bc
        where bc.family_id = f.id and bc.block = 'roots' and bc.status = 'ready'),
      case when not exists (select 1 from public.book_chapters bc where bc.family_id = f.id) then
        (select min(st.updated_at) from public.stories st
          where st.family_id = f.id and st.block = 'roots' and st.status::text = 'ready') end),
    least(
      (select min(e.created_at) from public.product_events e where e.family_id = f.id and e.kind = 'paywall_shown'),
      (select min(o.created_at) from public.demo_orders o where o.family_id = f.id)),
    (select min(coalesce(o.paid_at, o.created_at)) from public.demo_orders o
      where o.family_id = f.id and o.status::text = 'paid_demo' and o.product in ('digital', 'print')),
    (select min(e.created_at) from public.product_events e where e.family_id = f.id and e.kind = 'book_recorded'),
    least(
      (select min(b.built_at) from public.books b where b.family_id = f.id and b.status::text = 'ready'),
      (select min(e.created_at) from public.product_events e where e.family_id = f.id and e.kind = 'pdf_opened'),
      (select min(coalesce(o.paid_at, o.created_at)) from public.demo_orders o
        where o.family_id = f.id and o.status::text = 'paid_demo' and o.product = 'print')),
    greatest(
      (select max(st.created_at) from public.stories st where st.family_id = f.id),
      (select max(se.started_at) from public.sessions se where se.family_id = f.id))
  from public.families f
  where not f.is_demo and f.created_at <= p_now
$fn$;

create or replace function public.bot_product_metrics(p_from timestamptz, p_to timestamptz, p_now timestamptz default now())
returns jsonb
language sql stable security definer set search_path = '' as $fn$
  with fm as (select * from public.bot_family_milestones(p_now)),
  -- записи окна (без демо и пропусков), уточнения — тоже записи
  st as (
    select s.id, s.family_id, s.storyteller_id, s.question_id, s.block, s.parent_story_id, s.status::text as status,
           s.duration_sec, s.transcript, s.created_at, s.updated_at
      from public.stories s join fm on fm.family_id = s.family_id
     where s.created_at >= p_from and s.created_at < p_to and s.status::text <> 'skipped'),
  se as (
    select x.* from public.sessions x join fm on fm.family_id = x.family_id
     where x.started_at >= p_from and x.started_at < p_to),
  cohort as (select * from fm where fm.created_at >= p_from and fm.created_at < p_to),
  -- вопрос → раздел: по рассказам (stories.question_id → block), иначе префикс id («roots-03» → roots)
  qmap as (
    select distinct on (s.question_id) s.question_id, s.block
      from public.stories s where s.question_id is not null and s.block is not null
     order by s.question_id, s.created_at),
  skipped as (
    select distinct x.storyteller_id, q.id as question_id
      from se x
      cross join lateral jsonb_array_elements_text(
        case when jsonb_typeof(x.state->'skipped_question_ids') = 'array' then x.state->'skipped_question_ids' else '[]'::jsonb end) q(id)),
  answered as (
    select distinct st.storyteller_id, st.question_id, st.block
      from st where st.parent_story_id is null and st.question_id is not null),
  skips as (
    select coalesce(m.block, nullif(split_part(k.question_id, '-', 1), k.question_id), 'other') as block, count(*) as n
      from skipped k left join qmap m on m.question_id = k.question_id group by 1),
  answers as (
    select coalesce(a.block, m.block, nullif(split_part(a.question_id, '-', 1), a.question_id), 'other') as block, count(*) as n
      from answered a left join qmap m on m.question_id = a.question_id group by 1),
  story_speed as (
    select extract(epoch from (coalesce(ev.at, s.updated_at) - s.created_at))::numeric as sec, ev.at is not null as from_event
      from public.stories s
      join fm on fm.family_id = s.family_id
      left join lateral (
        select min(e.created_at) as at from public.product_events e
         where e.family_id = s.family_id and e.kind = 'story_ready' and e.props->>'story_id' = s.id::text) ev on true
     where s.status::text = 'ready' and s.parent_story_id is null and s.created_at >= p_from and s.created_at < p_to),
  -- первая сборка главы: от последнего рассказа, который в неё вошёл к этому моменту, до создания главы (пересборки после
  -- правок имён и словаря не в счёт — иначе «глава» считалась бы днями)
  chapter_speed as (
    select extract(epoch from (bc.created_at - x.last_story))::numeric as sec
      from public.book_chapters bc join fm on fm.family_id = bc.family_id
      cross join lateral (select max(s.created_at) as last_story from public.stories s
                           where s.id = any(bc.story_order) and s.created_at <= bc.created_at) x
     where bc.status = 'ready' and bc.created_at >= p_from and bc.created_at < p_to and x.last_story is not null),
  uploads as (
    select coalesce(nullif(e.props->>'platform', ''), 'other') as platform,
           case when (e.props->>'sec') ~ '^[0-9]+(\.[0-9]+)?$' then (e.props->>'sec')::numeric else 0 end as sec
      from public.product_events e join fm on fm.family_id = e.family_id
     where e.kind = 'upload' and e.created_at >= p_from and e.created_at < p_to)
  select jsonb_build_object(
    'from', p_from, 'to', p_to, 'now', p_now,
    'activity', jsonb_build_object(
      'new_by_source', (select coalesce(jsonb_object_agg(c.source, c.n), '{}'::jsonb)
                          from (select cohort.source, count(*) as n from cohort group by 1) c),
      'storytellers', (select count(distinct st.storyteller_id) from st),
      'stories', (select count(*) from st where st.parent_story_id is null),
      'voice_min', (select round(coalesce(sum(st.duration_sec), 0) / 60.0, 1) from st),
      'chapters_ready', (select count(distinct (bc.family_id, bc.storyteller_id, bc.block))
                           from public.book_chapters bc join fm on fm.family_id = bc.family_id
                          where bc.status = 'ready' and bc.created_at >= p_from and bc.created_at < p_to),
      'books_recorded', (select count(*) from fm where fm.recorded_at >= p_from and fm.recorded_at < p_to)),
    'funnel', (select jsonb_build_object(
      'created', count(*), 'consent', count(c.consent_at), 'first_story', count(c.first_story_at), 'roots', count(c.roots_at),
      'paywall', count(c.paywall_at), 'paid', count(c.paid_at), 'recorded', count(c.recorded_at), 'pdf', count(c.pdf_at))
      from cohort c),
    'cohort', (select jsonb_build_object(
      'n', count(*),
      'roots7', count(*) filter (where c.roots_at <= c.created_at + interval '7 days'),
      'roots14', count(*) filter (where c.roots_at <= c.created_at + interval '14 days'),
      'rec7', count(*) filter (where c.recorded_at <= c.created_at + interval '7 days'),
      'rec14', count(*) filter (where c.recorded_at <= c.created_at + interval '14 days'),
      'open7', count(*) filter (where c.created_at + interval '7 days' > p_now),
      'open14', count(*) filter (where c.created_at + interval '14 days' > p_now))
      from cohort c),
    'stuck', jsonb_build_object(
      'no_story', (select count(*) from fm where fm.first_story_at is null
                     and fm.created_at < p_now - interval '48 hours' and fm.created_at >= p_now - interval '30 days'),
      'roots_idle', (select count(*) from fm where fm.roots_at is not null and fm.recorded_at is null
                       and coalesce(fm.last_activity_at, fm.roots_at) < p_now - interval '7 days'
                       and coalesce(fm.last_activity_at, fm.roots_at) >= p_now - interval '90 days')),
    'quality', jsonb_build_object(
      'skips', (select coalesce(jsonb_object_agg(b.block, jsonb_build_object('skipped', coalesce(k.n, 0), 'answered', coalesce(a.n, 0))), '{}'::jsonb)
                  from (select block from skips union select block from answers) b
                  left join skips k on k.block = b.block left join answers a on a.block = b.block),
      'repeats', (select count(*) from st
                   where st.transcript ~* '[уУ]же\s+(вам\s+|тебе\s+|об\s+этом\s+|про\s+это\s+|это\s+)?(рассказывал|рассказывала|говорил|говорила)'),
      'fact_rejected', (select coalesce(sum((x.state->'spine'->>'fact_rejected')::int), 0) from se x
                         where (x.state->'spine'->>'fact_rejected') ~ '^[0-9]{1,6}$'),
      'story_sec', (select jsonb_build_object('n', count(*), 'from_events', count(*) filter (where from_event),
                      'p50', round(percentile_cont(0.5) within group (order by sec)::numeric),
                      'p90', round(percentile_cont(0.9) within group (order by sec)::numeric)) from story_speed),
      'chapter_sec', (select jsonb_build_object('n', count(*),
                        'p50', round(percentile_cont(0.5) within group (order by sec)::numeric),
                        'p90', round(percentile_cont(0.9) within group (order by sec)::numeric)) from chapter_speed),
      'failed', (select jsonb_build_object('failed', count(*) filter (where st.status = 'failed'), 'total', count(*))
                   from st where st.parent_story_id is null)),
    'uploads', (select coalesce(jsonb_object_agg(u.platform, jsonb_build_object('n', u.n, 'empty', u.empty, 'short', u.short)), '{}'::jsonb)
                  from (select platform, count(*) as n, count(*) filter (where sec = 0) as empty,
                               count(*) filter (where sec > 0 and sec < 2) as short
                          from uploads group by 1) u),
    'centers', (select coalesce(jsonb_object_agg(c.source, jsonb_build_object(
                    'new', c.n, 'archive', c.archive,
                    'sessions', (select count(*) from se x join fm on fm.family_id = x.family_id
                                  where x.mode::text = 'kiosk' and fm.source = c.source))), '{}'::jsonb)
                  from (select s.source, (select count(*) from cohort where cohort.source = s.source) as n,
                               (select count(*) from cohort where cohort.source = s.source and cohort.archive_consent) as archive
                          from (select distinct fm.source from fm where fm.source <> 'family') s) c),
    'paywall_conv', jsonb_build_object(
      'd7', (select jsonb_build_object('roots', count(*), 'paid', count(fm.paid_at)) from fm
              where fm.roots_at >= p_now - interval '7 days' and fm.roots_at <= p_now),
      'd30', (select jsonb_build_object('roots', count(*), 'paid', count(fm.paid_at)) from fm
               where fm.roots_at >= p_now - interval '30 days' and fm.roots_at <= p_now))
  )
$fn$;

-- Себестоимость записанной книги: книги (веха «книга записана») в окне [from, to) и расход ИИ семьи (ai_usage.family_id,
-- все окружения) до вехи + 1 сутки — главы и перевод достраиваются сразу после записи. Без id семей: только время и $.
create or replace function public.bot_unit_costs(p_from timestamptz, p_to timestamptz, p_now timestamptz default now())
returns jsonb
language sql stable security definer set search_path = '' as $fn$
  select coalesce(jsonb_agg(jsonb_build_object('at', b.recorded_at, 'usd', b.usd) order by b.recorded_at), '[]'::jsonb)
    from (
      select fm.recorded_at,
             round(coalesce((select sum(u.cost_usd) from public.ai_usage u
                              where u.family_id = fm.family_id and u.created_at < fm.recorded_at + interval '1 day'), 0), 4) as usd
        from public.bot_family_milestones(p_now) fm
       where fm.recorded_at >= p_from and fm.recorded_at < p_to
    ) b
$fn$;

do $do$
declare
  fn text;
begin
  foreach fn in array array[
    'public.product_track(text, uuid, text, uuid, jsonb, boolean)',
    'public.bot_family_milestones(timestamptz)',
    'public.bot_product_metrics(timestamptz, timestamptz, timestamptz)',
    'public.bot_unit_costs(timestamptz, timestamptz, timestamptz)'
  ] loop
    execute format('revoke all on function %s from public', fn);
    execute format('grant execute on function %s to service_role', fn);
    begin
      execute format('revoke all on function %s from anon, authenticated', fn);
    exception when undefined_object then
      null;
    end;
  end loop;
end
$do$;

-- Недельный отчёт: понедельник 04:00 UTC = 09:00 Алматы. Адрес — секрет weekly_url, иначе из kick_url
-- (…/api/cron/kick → …/api/cron/weekly); секрет — cron_secret (тот же, что у kick и сводки). Без pg_cron — NOTICE.
do $do$
begin
  begin
    create extension if not exists pg_cron with schema pg_catalog;
    create extension if not exists pg_net with schema extensions;
  exception when others then
    raise notice 'bot_weekly: pg_cron / pg_net недоступны (%), задание не создано', sqlerrm;
    return;
  end;
  if to_regclass('vault.decrypted_secrets') is null then
    raise notice 'bot_weekly: нет Supabase Vault, задание не создано';
    return;
  end if;

  begin
  perform cron.schedule(
    'bot-weekly',
    '0 4 * * 1',
    $job$
      select net.http_post(
        url := s.url,
        headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || s.secret),
        body := '{}'::jsonb,
        timeout_milliseconds := 55000
      )
      from (
        select
          coalesce(
            (select decrypted_secret from vault.decrypted_secrets where name = 'weekly_url'),
            (select regexp_replace(decrypted_secret, '/api/cron/kick/?$', '/api/cron/weekly')
               from vault.decrypted_secrets where name = 'kick_url')) as url,
          (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret') as secret
      ) s
      where s.url like '%/api/cron/weekly' and s.secret is not null;
    $job$
  );
  exception when others then
    raise warning 'bot_weekly: задание не создано: %', sqlerrm;
  end;
end
$do$;
