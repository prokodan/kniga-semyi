-- Т10 (#1099; флаг accounts_v1): роль «читатель» — приглашение читателем. Только расширяет check: у family_invites.role
-- теперь 'editor' (соавтор) и 'viewer' (читатель: видит и слушает книгу, без записи и правок). family_members.role уже
-- допускает 'viewer' (миграция accounts). Новых таблиц нет — grant и RLS не нужны.
alter table public.family_invites drop constraint if exists family_invites_role_check;
alter table public.family_invites add constraint family_invites_role_check check (role in ('editor', 'viewer'));
