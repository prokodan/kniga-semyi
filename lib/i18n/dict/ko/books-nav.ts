// Р2б (books_nav 플래그): 내 책, “책: … ▾” 줄, 책 바꾸기 시트, 녹음 전 확인 질문. 번역: Claude, 원어민 검수는 별도 issue.
import type { booksNav as RU } from "../ru/books-nav";

export const booksNav: Record<keyof typeof RU, string> = {
  "bn.bar": "책: {name}",
  "bn.bar.aria": "책: {name}. 다른 책으로 이동",
  "bn.lead": "지금 열려 있는 책에 표시가 있어요.",
  "bn.current": "지금 열려 있어요",
  "bn.go": "이동",
  "bn.all": "모든 책",
  "bn.loading": "내 책을 불러오고 있어요…",
  "bn.err": "책 목록을 불러오지 못했어요.",
  "bn.retry": "다시 시도하기",
  "bn.login": "로그인하면 내 책이 모두 여기에 나와요. 로그인하지 않았다면 책의 링크로 열어 주세요.",
  "bn.link": "다른 책은 그 책의 링크로 열어 주세요.",
  "bn.single": "아직은 이 책 한 권이에요.",
  "bn.busy.title": "먼저 녹음을 마쳐 주세요",
  "bn.busy.text": "지금 이 책에 이야기를 녹음하고 있어요: {name}. 먼저 보낸 뒤 다른 책으로 이동해 주세요. 다른 책에 녹음하려던 거라면 녹음을 멈추고 “{again}” 버튼을 눌러 주세요.",
  "bn.ask.title": "지금 녹음할 책: {name}. 맞나요?",
  "bn.ask.text": "이야기는 이 책에 담겨요.",
  "bn.ask.yes": "네",
  "bn.ask.other": "다른 책 고르기",
  "bn.new": "새 책 시작하기",
  "bn.done": "모든 장을 이야기했어요: {total} / {total}",
  "bn.free.started": "무료 장 “뿌리”를 시작했어요",
  "bn.free.none": "무료 장 “뿌리”부터 시작할 수 있어요",
};
