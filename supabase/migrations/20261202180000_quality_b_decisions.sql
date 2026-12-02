-- #477 (контур качества B, #465): решения и находки про банк — из jsonb в схему. Только добавляет.
-- Было (без миграции): решение по находке — в quality_findings.fix.decision; «Непонятен оригинал» — отметка в
-- review_feedback.terms["$"] (orig / skip = orig_unclear), карточка банка строилась на лету; «Оставить» писало kept в
-- terms — триггер set_updated_at двигал updated_at, и quality-digest разбирал текст ещё раз (лишний вызов ИИ).
-- Стало:
--   • quality_findings.decision jsonb — {verdict: accepted | second | rejected, at, note?}; fix.decision остаётся на месте
--     (старый код ещё читает его на превью других веток), новый код читает сначала колонку;
--   • status + 'accepted' — «Принято, ждёт предложения (PR)»; раньше это было new + fix.decision.verdict = accepted;
--   • component + 'bank' — находка про текст банка («непонятен оригинал»), одна на текст ссылки (fingerprint
--     'bank:<review_items.id>'); решение «Оставить» / «Текст в архив» — в ней (status = dismissed + decision),
--     review_feedback больше не трогаем → updated_at не двигается, разбор текст заново не разбирает.
-- Новых таблиц нет; grant и RLS для quality_findings повторены здесь же (правило AGENTS.md, идемпотентно).

alter table public.quality_findings add column if not exists decision jsonb;

alter table public.quality_findings drop constraint if exists quality_findings_component_check;
alter table public.quality_findings
  add constraint quality_findings_component_check check (component in ('prompt', 'glossary', 'check_rule', 'names', 'model_route', 'bank'));

alter table public.quality_findings drop constraint if exists quality_findings_status_check;
alter table public.quality_findings
  add constraint quality_findings_status_check check (status in ('new', 'accepted', 'proposed', 'dismissed'));

alter table public.quality_findings drop constraint if exists quality_findings_decision_check;
alter table public.quality_findings
  add constraint quality_findings_decision_check check (decision is null or jsonb_typeof(decision) = 'object');

-- Перенос решений: fix.decision → decision; «принято» среди новых → status accepted.
update public.quality_findings
   set decision = fix -> 'decision'
 where decision is null
   and jsonb_typeof(fix -> 'decision') = 'object'
   and fix -> 'decision' ->> 'verdict' in ('accepted', 'second', 'rejected');

update public.quality_findings
   set status = 'accepted'
 where status = 'new'
   and proposal_id is null
   and decision ->> 'verdict' = 'accepted';

-- Перенос «непонятен оригинал»: одна находка component = bank на текст ссылки. Все отметки текста уже «оставлены»
-- (kept) — находка закрыта (dismissed) с решением rejected; иначе new — ждёт решения в «Что сделать сейчас».
insert into public.quality_findings
  (feedback_id, feedback_ids, item_ids, link_ids, pair, component, severity, summary, evidence, fix, fingerprint, count, status, decision)
select
  (array_agg(f.id order by f.paragraph))[1],
  array_agg(f.id order by f.paragraph),
  array[i.id],
  array[l.id],
  l.pair,
  'bank',
  'minor',
  left('Непонятен оригинал: ' || coalesce(nullif(btrim(i.title), ''), 'текст без названия'), 400),
  '[]'::jsonb,
  '{}'::jsonb,
  'bank:' || i.id::text,
  1,
  case when bool_and(coalesce(f.terms -> '$' ->> 'kept', '') = 'true') then 'dismissed' else 'new' end,
  case
    when bool_and(coalesce(f.terms -> '$' ->> 'kept', '') = 'true')
      then jsonb_build_object(
        'verdict', 'rejected',
        'at', to_char(max(f.updated_at) at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
        'note', 'текст оставлен (перенос отметки kept, #477)')
  end
from public.review_feedback f
join public.review_items i on i.id = f.item_id
join public.review_links l on l.id = i.link_id
where l.pair ~ '^[a-z]{2}-[a-z]{2}$'
  and jsonb_typeof(f.terms -> '$') = 'object'
  and (f.terms -> '$' ->> 'orig' = 'true' or f.terms -> '$' ->> 'skip' = 'orig_unclear')
  and not exists (select 1 from public.quality_findings q where q.component = 'bank' and q.fingerprint = 'bank:' || i.id::text)
group by i.id, i.title, l.id, l.pair;

create index if not exists quality_findings_bank_idx on public.quality_findings (fingerprint) where component = 'bank';

alter table public.quality_findings enable row level security;
grant all on table public.quality_findings to service_role;
