## Блокеры
- ~~Сверить актуальные имена моделей~~ → Actions → ai-models (вручную) подбирает и проверяет модели. Бесплатные квоты в сутки задаются входами workflow — сверить с AI Studio → Rate limits.

## Ручные шаги после W0 (Данил)
- [x] Vercel: импорт репозитория, Environment Variables (прод отвечает, ИИ в режиме auto)
- [x] GitHub Secrets: Supabase, `PROD_URL`, Telegram (smoke проверяет базу и шлёт в бота)
- [x] Actions → migrate (14 таблиц и 4 хранилища на проде)
- [x] Actions → smoke → зелёный
- [x] Защита main: ruleset `main` активен (обязательная проверка `ci`; API «Branch not protected» смотрит старый тип защиты)
- [x] `OPENAI_API_KEY` в GitHub Secrets (23.11; ai-models проверил gpt-5-mini) — обратный перевод другой моделью (I11, V2); в Vercel — картинки сказки и резерв

## Утро 27.11 (Данил)
1. Голоса 7 глав + запись согласия загружены в `/admin` с галочкой согласия (8 файлов; сброс их не стирает).
2. Vercel → `STAGE_MODE=1` → Redeploy.
3. `/admin` → «Сбросить демо» → «Готовых глав: 7 из 7», «История киоска: есть».
4. Actions → smoke → Run workflow → **stage: on** → 🟢.
5. Пройти ссылки «Пульта питча» с телефона. На сцене не жать «Написать сказку заново».
6. После питча: убрать `STAGE_MODE` → Redeploy → smoke со stage: off.
