import type { FlagInfo } from "../info";

export default {
  description:
    "Рассказ по-казахски #234 / #300: на /start вариант «По-казахски»; расшифровка знает язык рассказа (ru+kk, kk) — " +
    "казахские слова казахскими буквами (prompts/transcribe.kk.md, подсказки пакета kz). RU+KR не меняется.",
  owner: "Данил",
  issue: 234,
  v2plus: true,
} satisfies FlagInfo;
