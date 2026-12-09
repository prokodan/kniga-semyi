-- А1г (ARCH_PLAN §2, оптимизации № 2 и № 10): только добавляет индексы, данные и поведение не меняет.
-- № 10: 17 внешних ключей без индекса (советник Supabase unindexed_foreign_keys). Сейчас таблицы маленькие, индексы нужны
-- каскадам (delete семьи / истории проверяет дочерние строки) и соединениям при тысячах семей.
-- № 2: частичные индексы для таймера kick (/api/cron/kick) — «истории в работе дольше 5 минут» и «готовые истории за
-- последние 48 часов» (dueChapters, 2 420 вызовов × 15,6 мс за 18 дней в проде). Предикаты совпадают с запросами в
-- lib/pipeline/kick.ts и lib/book/assemble/job.ts — планировщик берёт индекс, а не просматривает таблицу.
-- Неиспользуемые индексы (советник unused_index) НЕ снимаем: миграции только добавляют, снятие — отдельным решением.
-- Новых таблиц нет — grant и RLS не нужны. if not exists — повторный прогон безопасен.

create index if not exists ai_usage_story_id_idx on public.ai_usage (story_id);
create index if not exists book_chapters_storyteller_id_idx on public.book_chapters (storyteller_id);
create index if not exists book_lang_consents_storyteller_id_idx on public.book_lang_consents (storyteller_id);
create index if not exists chapter_refresh_storyteller_id_idx on public.chapter_refresh (storyteller_id);
create index if not exists family_consents_storyteller_id_idx on public.family_consents (storyteller_id);
create index if not exists family_entities_same_as_idx on public.family_entities (same_as) where same_as is not null;
create index if not exists family_relations_from_entity_id_idx on public.family_relations (from_entity_id);
create index if not exists family_relations_to_entity_id_idx on public.family_relations (to_entity_id);
create index if not exists family_spellings_entity_id_idx on public.family_spellings (entity_id);
create index if not exists quality_digest_items_digest_id_idx on public.quality_digest_items (digest_id);
create index if not exists quality_findings_feedback_id_idx on public.quality_findings (feedback_id);
create index if not exists sessions_storyteller_id_idx on public.sessions (storyteller_id);
create index if not exists sessions_volunteer_id_idx on public.sessions (volunteer_id) where volunteer_id is not null;
create index if not exists stories_session_id_idx on public.stories (session_id) where session_id is not null;
create index if not exists storytellers_entity_id_idx on public.storytellers (entity_id) where entity_id is not null;
create index if not exists tale_access_order_id_idx on public.tale_access (order_id) where order_id is not null;
create index if not exists voice_events_family_id_idx on public.voice_events (family_id);

-- № 2: таймер kick
create index if not exists stories_kick_active_idx on public.stories (updated_at)
  where status in ('uploaded', 'transcribing', 'editing', 'translating');
create index if not exists stories_ready_top_idx on public.stories (updated_at desc)
  where status = 'ready' and parent_story_id is null and block is not null;
