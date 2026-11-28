# Глоссарий: корё мар и реалии → 한국어

**Переехал (#381, решение Данила 28.11):** глоссарий корейского теперь в коде пакета —
[`content/packs/koryo/glossary.ts`](../content/packs/koryo/glossary.ts) (`KORYO_GLOSSARY`), как казахский
[`content/packs/kz/glossary.ts`](../content/packs/kz/glossary.ts). Там же — как читать поля и правила перевода,
которые раньше были в этом файле; содержимое перенесено без изменений.

- Кто читает: kr-check (`npx tsx scripts/kr-check.ts`), eval (строка «KR без ИИ»), подсказки расшифровке
  (`lib/interview/names.ts`, тест сверяет), quality-propose (#354 — термины из отзывов носителей, через eval «до / после»).
- Переводчику ru → ko правила и примеры корё мар даёт `prompts/translate.ko.md` — он при переносе не менялся.
- Править термин — в `glossary.ts`; новое слово корё мар — ещё и в `GLOSSARY_KORYO` (`lib/interview/names.ts`).
