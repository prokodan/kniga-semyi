// Л1b (#1270): корейский — общие строки. 해요체, бренд — «가족의 책».
import type { common as RU } from "../ru/common";

export const common: Partial<Record<keyof typeof RU, string>> = {
  brand: "가족의 책",
  "meta.title": "가족의 책",
  "meta.description": "어르신의 목소리를 손주를 위한 책에 담아요. 인터뷰, 이야기로 만든 장, PDF 책.",
  "locale.label": "화면 언어",
  "locale.hint": "화면의 글자만 바뀌어요. 이야기 언어와 책 언어는 책 설정에서 정해요.",
  // #2005: отправка форм — кнопка, пока идёт действие, и отказ рядом с ней
  "act.busy.wait": "처리하고 있어요…",
  "act.busy.save": "저장하고 있어요…",
  "act.busy.send": "보내고 있어요…",
  "act.busy.create": "만들고 있어요…",
  "act.busy.add": "추가하고 있어요…",
  "act.busy.delete": "삭제하고 있어요…",
  "act.busy.open": "열고 있어요…",
  "act.busy.check": "확인하고 있어요…",
  "act.again": "다시 시도",
  "act.slow": "평소보다 오래 걸려요. 페이지를 닫지 마세요.",
  "act.err.net": "인터넷에 연결되어 있지 않아요. 연결을 확인하고 다시 시도해 주세요.",
  "act.err.save": "저장하지 못했어요. 사라진 내용은 없으니 다시 시도해 주세요.",
  "act.err.late": "서버가 오랫동안 응답하지 않아요. 다시 시도해 주세요.",
  "act.err.latePay": "서버가 오랫동안 응답하지 않아요. 먼저 책 페이지를 확인해 주세요. 구매한 내용이 이미 있으면 다시 결제하지 않아도 돼요.",
};
