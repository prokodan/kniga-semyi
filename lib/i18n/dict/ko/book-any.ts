// Л2c (#1336): 어떤 언어로든 만드는 책 — 장 주변의 인터페이스 문구(해요체). Claude가 번역했고 원어민 검토 전입니다.
import type { bookAny as RU } from "../ru/book-any";

export const bookAny: Record<keyof typeof RU, string> = {
  "bookAny.chapterN": "{n}장",
  "bookAny.section": "책의 부분",
  "bookAny.byStories": "장 전체의 「{lang}」 번역은 아직 확인 중이에요. 이 언어로 된 글은 아래 각 이야기에 있어요.",
  "bookAny.check": "수정한 내용이 저장됐어요. 이 부분의 이야기가 바뀌었으니 확인해 주세요.",
  "bookAny.edit.title": "장 고치기",
  "bookAny.edit.lead": "틀린 곳이 있나요? 문단을 고쳐 주세요. 장이 다시 만들어져도 수정한 내용은 남아요.",
  "bookAny.edit.button": "고치기",
  "bookAny.edit.save": "저장",
  "bookAny.edit.cancel": "취소",
  "bookAny.edit.mine": "직접 고친 부분",
  "bookAny.edit.saved": "수정한 내용이 저장됐어요. 확인해 주세요",
  "bookAny.edit.empty": "문단을 비우면 책의 원래 글로 돌아가요. 그래도 괜찮아요.",
  "bookAny.edit.error.forbidden": "책은 이야기하는 분과 공동 작성자가 고칠 수 있어요.",
  "bookAny.edit.error.bad": "문단이 너무 길어요. 두 개로 나눠 주세요.",
  "bookAny.edit.tooLong": "너무 길어요. 글자 수는 최대 {max}, 지금은 {n}. 줄이거나 두 문단으로 나눠 주세요.",
  "bookAny.edit.error.missing": "이 언어의 장이 바뀌었어요. 페이지를 새로 고쳐 주세요.",
  "bookAny.edit.error.error": "저장하지 못했어요. 다시 시도해 주세요.",
  "bookAny.sheet.title": "손주들을 위한 책",
  "bookAny.sheet.lead": "처음 누르면 책의 주 언어(1), 두 번째는 둘째 언어(2)예요. 다시 누르면 빠져요.",
  "bookAny.sheet.one": "한 언어로만 만들어도 돼요. 언어 추가는 나중에 — {price}",
  "bookAny.sheet.preview": "장은 이렇게 보여요",
  "bookAny.sheet.main": "주 언어",
  "bookAny.sheet.second": "둘째 언어",
  "bookAny.sheet.none": "언어를 하나 이상 골라 주세요",
};
