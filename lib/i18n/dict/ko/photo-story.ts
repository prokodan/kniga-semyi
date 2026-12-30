// П0 (30.12), дальше Ф2: рассказ по снимку (docs/v3/PRINT.md §9). Ключи — ps.*. Новые строки — сюда, на шести языках сразу.
// Перевод Claude, без вычитки носителем (#1176).
import type { photoStory as RU } from "../ru/photo-story";

export const photoStory: Record<keyof typeof RU, string> = {
  "ps.ask": "이 사진에는 어떤 이야기가 담겨 있나요?",
  "ps.title": "사진 이야기",
  "ps.link": "사진으로 이야기하기",
  "ps.lead": "오래된 사진을 고르고 무엇이 담겨 있는지 들려주세요. 이야기는 책의 장에 들어가고, 사진은 그 옆에 놓입니다.",
  "ps.add": "사진 추가",
  "ps.next": "사진 더 추가",
  "ps.waiting": "이야기를 기다리는 사진",
  "ps.tell": "이야기하기",
  "ps.chapterAsk": "이 사진은 어느 장에 넣을까요?",
  "ps.chapterOther": "다른 장",
  "ps.otherPhoto": "다른 사진",
  "ps.alt": "지금 이야기하는 사진",
  "ps.back": "← 질문으로",
  "ps.toQuestions": "질문으로",
  "ps.done.title": "고맙습니다!",
  "ps.done.text": "이야기는 「{chapter}」 장에 들어가고, 사진은 그 옆에 놓입니다.",
  "ps.done.slow": "이야기가 저장되었습니다. 아직 녹음을 듣고 있지만 기다리지 않으셔도 됩니다. 사진은 저절로 「{chapter}」 장에 들어갑니다.",
  "ps.caption.text": "말씀하신 내용이 사진 설명이 되었습니다. 사진은 「{chapter}」 장에 들어갑니다.",
  "ps.more": "더 자세히 이야기하기",
  "ps.none.title": "괜찮습니다",
  "ps.none.text": "사진은 기다릴게요. 이야기하고 싶으실 때 들려주세요.",
  "ps.again": "지금 이야기하기",
  "ps.err.many": "먼저 기다리고 있는 사진 이야기를 들려주시거나, 필요 없는 사진을 빼 주세요.",
};
