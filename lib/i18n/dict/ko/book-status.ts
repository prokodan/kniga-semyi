// Л2f (#1177): 장 상태와 책 이정표 — 해요체. 원어민 검수 전 (#1176).
import type { bookStatus as RU } from "../ru/book-status";

export const bookStatus: Record<keyof typeof RU, string> = {
  "book.status.recorded": "녹음 완료",
  "book.status.skipped": "이야기하는 분이 건너뛰었어요",
  "book.status.adding": "이어서 채우는 중이에요 ({total}개 중 {told}개)",
  "book.status.notStarted": "아직 시작하지 않았어요",
  "book.milestone.recorded": "책 녹음이 끝났어요",
  "book.milestone.adding": "책 녹음이 끝났어요 · 이어서 채우는 중",
  "book.summary.recorded": "{n}개 녹음 완료",
  "book.summary.skipped": "{n}개 건너뜀",
  "book.summary.adding": "{n}개 채우는 중",
  "book.summary.line": "{chapters}: {parts}",
  "book.summary.chapters.one": "{n}개 장",
  "book.summary.chapters.few": "{n}개 장",
  "book.summary.chapters.many": "{n}개 장",
  "book.summary.chapters.other": "{n}개 장",
  "book.skippedButton.chapter": "건너뛴 장 녹음하기",
  "book.skippedButton.questions": "건너뛴 질문에 답하기",
};
