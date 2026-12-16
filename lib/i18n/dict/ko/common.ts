// Л1b (#1270): корейский — общие строки. 해요체, бренд — «가족의 책».
import type { common as RU } from "../ru/common";

export const common: Partial<Record<keyof typeof RU, string>> = {
  brand: "가족의 책",
  "meta.title": "가족의 책",
  "meta.description": "어르신의 목소리를 손주를 위한 책에 담아요. 인터뷰, 이야기로 만든 장, PDF 책.",
  "locale.label": "화면 언어",
  "locale.hint": "화면의 글자만 바뀌어요. 이야기 언어와 책 언어는 책 설정에서 정해요.",
};
