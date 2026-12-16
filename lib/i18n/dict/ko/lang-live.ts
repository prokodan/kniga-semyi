// Л2f (#1298): смена языка на лету (Л1d) — перевод корейский, 해요체. Полный словарь по ключам ru.
// Перевод не вычитан носителем — слой ui в реестре beta; вычитка вместе с #1176.
import type { langLive as RU } from "../ru/lang-live";

export const langLive: Record<keyof typeof RU, string> = {
  "lang.live.chip": "질문 언어: {lang}",
  "lang.live.chipAria": "질문 언어 바꾸기. 지금: {lang}",
  "lang.live.name.ru": "러시아어",
  "lang.live.name.kk": "카자흐어",
  "lang.live.name.en": "영어",
  "lang.live.name.uk": "우크라이나어",
  "lang.live.sheet.title": "어떤 언어로 질문할까요?",
  "lang.live.sheet.lead": "다음 질문부터 바뀌어요. 이미 녹음한 내용은 그대로 남아요.",
  "lang.live.textOnly": "질문이 글로만 나와요",
  "lang.live.saving": "저장하고 있어요…",
  "lang.live.saved": "완료했어요. 다음 질문부터: {lang}.",
  "lang.live.error": "언어를 바꾸지 못했어요. 다시 한번 시도해 주세요.",
  "lang.site.button": "사이트 언어: {lang}",
  "lang.site.sheet.title": "사이트 언어",
  "lang.site.sheet.lead": "이 기기에서 바로 바뀌어요. 책과 질문 음성에는 영향을 주지 않아요.",
  "lang.site.error": "언어를 바꾸지 못했어요. 다시 한번 시도해 주세요.",
  // Л2d (флаг lang_add_sheet): «Добавить язык» на странице семьи — чипы и лист с поиском (макет LangAdd)
  "lang.add.title": "책 언어",
  "lang.add.lead": "추가한 언어는 책 전체의 또 다른 판이에요. 화면, PDF, 인쇄본 모두에 들어가요.",
  "lang.add.open": "+ 언어 추가",
  "lang.add.spokenMark": "이야기",
  "lang.add.sheet": "책 언어 추가",
  "lang.add.search": "언어 찾기",
  "lang.add.recommended": "가족에게 추천해요",
  "lang.add.all": "모든 언어",
  "lang.add.can": "추가할 수 있어요",
  "lang.add.soon": "곧 나와요",
  "lang.add.why.spoken": "이야기 언어",
  "lang.add.why.culture": "가족 전통",
  "lang.add.none": "아직 없는 언어예요",
  "lang.add.done": "완료",
  "lang.add.close": "닫기",
  "lang.add.add": "{lang} 추가 · {price}",
};
