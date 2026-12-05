-- Чат T (флаг chapter_fast): очередь пересборки главы раздела. Только добавляет: таблица, индекс, три функции.
--
-- Строка = «главу этого раздела пора пересобрать». markDirty (chapter_refresh_mark) ставит due_at — скользящее окно
-- тишины с потолком: due_at = min(now + окно, first_marked_at + потолок); «сразу» — окно 0. Кто запускает сборку
-- (after() после отметки, опрос страницы раздела, pg_cron /api/cron/kick), всегда идёт через chapter_refresh_claim —
-- атомарный захват: побеждает один, один раздел — один исполнитель, на семью — не больше p_max_family разделов разом.
-- Отметка во время сборки → rerun = true → по окончании (chapter_refresh_finish) строка остаётся и ровно одна
-- пересборка; без новых отметок строка удаляется. Сборка сама решает, есть ли что собирать (source_hash).
-- Без флага строк нет: код их не пишет и не читает.

create table if not exists public.chapter_refresh (
  family_id uuid not null references public.families(id) on delete cascade,
  storyteller_id uuid not null references public.storytellers(id) on delete cascade,
  block text not null,
  first_marked_at timestamptz not null default now(),
  due_at timestamptz not null default now(),
  reasons text[] not null default '{}',
  running_until timestamptz,
  rerun boolean not null default false,
  -- чей захват идёт: шаги одной сборки (каждый — своя функция) продлевают аренду только своим run_id
  run_id uuid,
  updated_at timestamptz not null default now(),
  primary key (family_id, storyteller_id, block)
);

grant all on table public.chapter_refresh to service_role;
alter table public.chapter_refresh enable row level security;

create index if not exists chapter_refresh_due_idx on public.chapter_refresh (due_at);

-- Отметка «пора пересобрать». p_window_ms = 0 — сразу (раздел закрыт), иначе окно тишины (правка в «Решениях»).
-- Идёт сборка (running_until в будущем) — rerun = true; первая отметка во время сборки начинает новое окно.
create or replace function public.chapter_refresh_mark(
  p_family uuid,
  p_storyteller uuid,
  p_block text,
  p_reason text,
  p_window_ms integer,
  p_ceiling_ms integer,
  p_now timestamptz default now()
) returns public.chapter_refresh
language plpgsql
as $$
declare
  r public.chapter_refresh;
begin
  insert into public.chapter_refresh as c (family_id, storyteller_id, block, first_marked_at, due_at, reasons, updated_at)
  values (
    p_family, p_storyteller, p_block, p_now,
    p_now + make_interval(secs => greatest(p_window_ms, 0) / 1000.0),
    array[p_reason], p_now
  )
  on conflict (family_id, storyteller_id, block) do update set
    first_marked_at = case
      when c.running_until is not null and c.running_until > p_now and not c.rerun then p_now
      else c.first_marked_at
    end,
    due_at = least(
      p_now + make_interval(secs => greatest(p_window_ms, 0) / 1000.0),
      (case
        when c.running_until is not null and c.running_until > p_now and not c.rerun then p_now
        else c.first_marked_at
      end) + make_interval(secs => greatest(p_ceiling_ms, 0) / 1000.0)
    ),
    rerun = c.rerun or (c.running_until is not null and c.running_until > p_now),
    reasons = (select coalesce(array_agg(x order by i), '{}') from (
      select x, max(i) as i from unnest(c.reasons || p_reason) with ordinality as u(x, i) group by x
      order by max(i) desc limit 10
    ) t),
    updated_at = p_now
  returning * into r;
  return r;
end;
$$;

-- Захват: строка созрела (due_at <= now) и никто не собирает (или аренда истекла). Побеждает один: замок семьи
-- (advisory, до конца транзакции) + условие в update. У семьи уже p_max_family других сборок — не захватываем.
create or replace function public.chapter_refresh_claim(
  p_family uuid,
  p_storyteller uuid,
  p_block text,
  p_run uuid,
  p_lease_ms integer,
  p_max_family integer default 2,
  p_now timestamptz default now()
) returns setof public.chapter_refresh
language plpgsql
as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('chapter_refresh:' || p_family::text, 0));
  if (
    select count(*) from public.chapter_refresh
    where family_id = p_family and running_until is not null and running_until > p_now
      and not (storyteller_id = p_storyteller and block = p_block)
  ) >= p_max_family then
    return;
  end if;
  return query
    update public.chapter_refresh
    set running_until = p_now + make_interval(secs => p_lease_ms / 1000.0), run_id = p_run, rerun = false, updated_at = p_now
    where family_id = p_family and storyteller_id = p_storyteller and block = p_block
      and due_at <= p_now and (running_until is null or running_until <= p_now)
    returning *;
end;
$$;

-- Конец сборки: новых отметок не было — строку удаляем; были (rerun) — снимаем захват, строка ждёт своего due_at.
-- Возвращает строку, если пересборка нужна (rerun), иначе ничего. Чужой run_id — ничего не трогаем.
create or replace function public.chapter_refresh_finish(
  p_family uuid,
  p_storyteller uuid,
  p_block text,
  p_run uuid,
  p_now timestamptz default now()
) returns setof public.chapter_refresh
language plpgsql
as $$
begin
  delete from public.chapter_refresh
  where family_id = p_family and storyteller_id = p_storyteller and block = p_block and run_id = p_run and not rerun;
  if found then
    return;
  end if;
  return query
    update public.chapter_refresh
    set running_until = null, run_id = null, rerun = false, updated_at = p_now
    where family_id = p_family and storyteller_id = p_storyteller and block = p_block and run_id = p_run
    returning *;
end;
$$;
