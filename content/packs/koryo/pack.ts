// Слой koryo — корё-сарам (#230, docs/v2/LANGUAGES.md §2). Вместе с general даёт ровно банк V0, который семьи слышат
// сегодня (тест content/packs/index.test.ts сверяет с content/packs/bank-v0.snapshot.json: id, порядок, ru, ko, minimum).
// Тексты корейского проверены по content/questions/ko-review.md (V2) — править только вместе с шпаргалкой.
import type { CulturePack } from "../types";

export const KORYO_PACK: CulturePack = {
  id: "koryo",
  title: "Корё-сарам",
  ops: [
    { op: "reword", id: "hardship-03", text: { ru: "Что вы помните или слышали о переселении 1937 года? Расскажите только то, чем хочется поделиться.", ko: "1937년 강제 이주에 대해 기억하시거나 들으신 이야기가 있으세요? 나누고 싶은 만큼만 말씀해 주세요.", en: "What do you remember or what did you hear about the 1937 resettlement? Share only what you would like to." }, minimum: ["кто из семьи переселялся", "откуда и куда", "что помнит или что рассказывали", "живая деталь или чувство"] },
    { op: "reword", id: "traditions-01", text: { ru: "Какие корейские блюда готовили у вас дома?", ko: "집에서는 어떤 한국 음식을 만드셨어요?", en: "What Korean dishes were cooked in your home?" } },
    { op: "reword", id: "traditions-02", text: { ru: "Кто у вас лучше всех готовил чимчи или кукси? Как это делали?", ko: "집에서 김치나 국수를 누가 제일 잘 만드셨어요? 어떻게 만드셨어요?", en: "Who in your family made the best chimchi or kuksi? How did they make it?" } },
    { op: "reword", id: "traditions-03", text: { ru: "Какие праздники отмечали в вашей семье — асянди, хвангаб, Ханщи?", ko: "집안에서 어떤 명절이나 잔치를 지내셨어요? 돌잔치, 환갑, 한식 같은 날이요.", en: "What holidays did your family celebrate — asyandi, hwangap, Hanshik?" } },
    { op: "reword", id: "traditions-04", text: { ru: "Какие слова на корё мар вы помните с детства?", ko: "어릴 때부터 기억나는 고려말 단어가 있으세요?", en: "What words in Koryo-mar do you remember from childhood?" } },
    { op: "reword", id: "legacy-04", text: { ru: "Что внукам важно знать о своих корейских корнях?", ko: "손주들이 고려인의 뿌리에 대해 무엇을 꼭 알았으면 하세요?", en: "What is important for your grandchildren to know about their Korean roots?" } },
  ],
  // Глоссарий корё мар, топонимы и фамилии → 한국어 — KORYO_GLOSSARY в glossary.ts (#381; раньше docs/glossary.md).
  // Его читают kr-check, eval и подсказки расшифровке (lib/interview/names.ts сверяется тестом).
  glossary: { file: "content/packs/koryo/glossary.ts" },
  kinship: [
    { term: "аппади", relation: "отец" },
    { term: "омани", relation: "мать" },
    { term: "хальмони", relation: "бабушка" },
    { term: "харабоджи", relation: "дедушка" },
  ],
  // Пока не используются конвейером (hints — списки lib/interview/names.ts по glossary.ts) — подключаются в #234.
  hints: ["Уштобе", "Бастобе", "Кзыл-Орда", "Ташкент", "Владивосток", "Приморье"],
  sensitive: [{ topic: "переселение 1937 года", questionIds: ["hardship-03"] }],
  tone: [
    "Вопросы — на «вы», корейский — 해요체 с -시-",
    "В главах — 한다체; о своих родителях 아버지 / 어머니; к внукам — 해라체",
    "Слова корё мар — как сказаны, перевод в скобках при первом упоминании",
  ],
};
