-- Р6а (docs/v3/ROD.md §11, флаг rod_discount): счётчик скидок и зачёт Рода. Только добавляет столбцы; RLS и права у таблиц уже есть
-- (20261223000000_rod.sql). С выключенным флагом сюда никто не пишет.
--
-- rod_discounts: кто пригласил (книга и её владелец в день скидки) и кому скидка. «5 семей за 365 дней» считается и по ним, а не только
-- по Роду: «Отдельный Род» счёт заново не начинает (#1765). held_until — место занято, пока семья платит.
-- Ссылка set null, а не cascade: книги или аккаунта уже нет, а место занято.
alter table public.rod_discounts add column if not exists sponsor_family uuid references public.families(id) on delete set null;
alter table public.rod_discounts add column if not exists sponsor_account uuid references public.accounts(id) on delete set null;
alter table public.rod_discounts add column if not exists account_id uuid references public.accounts(id) on delete set null;
alter table public.rod_discounts add column if not exists held_until timestamptz;
create index if not exists rod_discounts_sponsor_family_idx on public.rod_discounts (sponsor_family) where sponsor_family is not null;
create index if not exists rod_discounts_sponsor_account_idx on public.rod_discounts (sponsor_account) where sponsor_account is not null;
create index if not exists rod_discounts_account_idx on public.rod_discounts (account_id) where account_id is not null;

-- rod_credits: used_order_id + held_until — зачёт сейчас применён в этом заказе, до этого времени другому не отдаём.
alter table public.rod_credits add column if not exists held_until timestamptz;
