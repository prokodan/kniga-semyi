// #1970 (чат 3В): «Сообщить о проблеме», баннер «Тестовый запуск» и подсказка под кнопкой без галочки согласия. Перевод Claude, без вычитки носителем (#1176).
import type { feedback as RU } from "../ru/feedback";

export const feedback: Record<keyof typeof RU, string> = {
  "fb.open": "Report a problem",
  "fb.title": "What happened?",
  "fb.legend": "Type of problem",
  "fb.kind.record": "Recording or sound doesn't work",
  "fb.kind.open": "It doesn't open or freezes",
  "fb.kind.pay": "Payment or plan",
  "fb.kind.other": "Something else",
  "fb.words": "A few words",
  "fb.optional": "(if you like)",
  "fb.placeholder": "For example: I tap “Record” and nothing happens",
  "fb.private": "We don't need the text of your stories — only what went wrong.",
  "fb.send": "Send",
  "fb.sending": "Sending…",
  "fb.cancel": "Cancel",
  "fb.done": "Thank you for writing! We have your message and will look into it soon.",
  "fb.err.kind": "Please choose what happened",
  "fb.err.words": "Please write a few words about what happened",
  "fb.err.fail": "We couldn't send it. Please try again in a minute",
  "fb.test.lead": "Test launch:",
  "fb.test.text": "payment is a demo, no money is charged.",
  "fb.test.button": "If something is wrong, use the “Report a problem” button at the bottom of the page.",
  "fb.test.write": "If something is wrong, write to us.",
  "consent.hint": "Tick the consent box and you'll be able to create the book.",
  "consent.screenHint": "Tick the consent box and you'll be able to continue.",
};
