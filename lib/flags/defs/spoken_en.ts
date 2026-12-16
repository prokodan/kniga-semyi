import type { FlagInfo } from "../info";

export default {
  description:
    "Рассказ по-английски (Л2d, эпик Л; для диаспоры): на /start и в листе «Вопросы» вариант «По-английски»; вопросы банка " +
    "показываются по-английски (content/packs, тёплое «you») — текстом, без голоса (голос en — волна Л3); фразы движка — " +
    "из каталога при interview_lang_full; расшифровка — prompts/transcribe.en.md. Выключен — варианта нет, всё как раньше.",
  owner: "Данил",
  issue: 1309,
} satisfies FlagInfo;
