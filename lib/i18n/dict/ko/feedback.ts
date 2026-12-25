// #1970 (чат 3В): «Сообщить о проблеме», баннер «Тестовый запуск» и подсказка под кнопкой без галочки согласия. Перевод Claude, без вычитки носителем (#1176).
import type { feedback as RU } from "../ru/feedback";

export const feedback: Record<keyof typeof RU, string> = {
  "fb.open": "문제 알리기",
  "fb.title": "무슨 일이 있었나요?",
  "fb.legend": "문제 종류",
  "fb.kind.record": "녹음이 안 되거나 소리가 안 들려요",
  "fb.kind.open": "열리지 않거나 멈춰요",
  "fb.kind.pay": "결제 또는 요금제",
  "fb.kind.other": "기타",
  "fb.words": "간단한 설명",
  "fb.optional": "(원하시면)",
  "fb.placeholder": "예: “녹음”을 눌러도 아무 일도 일어나지 않아요",
  "fb.private": "이야기 내용은 필요하지 않아요. 무엇이 잘못됐는지만 알려 주세요.",
  "fb.send": "보내기",
  "fb.sending": "보내는 중…",
  "fb.cancel": "취소",
  "fb.done": "알려 주셔서 고맙습니다! 메시지를 받았고 곧 확인할게요.",
  "fb.err.kind": "무슨 일이 있었는지 골라 주세요",
  "fb.err.words": "무슨 일이 있었는지 간단히 적어 주세요",
  "fb.err.fail": "보내지 못했어요. 잠시 후 다시 시도해 주세요",
  "fb.test.lead": "시험 운영:",
  "fb.test.text": "결제는 데모이며 돈이 빠져나가지 않아요.",
  "fb.test.button": "문제가 있으면 페이지 아래의 “문제 알리기” 버튼을 눌러 주세요.",
  "fb.test.write": "문제가 있으면 저희에게 알려 주세요.",
  "consent.hint": "동의에 체크하시면 책을 만들 수 있어요.",
  "consent.screenHint": "동의에 체크하시면 계속할 수 있어요.",
};
