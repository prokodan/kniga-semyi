import type { common as RU } from "../ru/common";

export const common: Record<keyof typeof RU, string> = {
  brand: "Family Book",
  "meta.title": "Family Book",
  "meta.description": "Your elders' voices in a book for the grandchildren. Interviews, chapters from their stories, a PDF book.",
  "locale.label": "Interface language",
  "locale.hint": "This changes only the labels on screen. The storytelling language and the book languages are in the book settings.",
  // #2005: отправка форм — кнопка, пока идёт действие, и отказ рядом с ней
  "act.busy.wait": "Working on it…",
  "act.busy.save": "Saving…",
  "act.busy.send": "Sending…",
  "act.busy.create": "Creating…",
  "act.busy.add": "Adding…",
  "act.busy.delete": "Deleting…",
  "act.busy.open": "Opening…",
  "act.busy.check": "Checking…",
  "act.again": "Try again",
  "act.slow": "This is taking longer than usual. Please keep this page open.",
  "act.err.net": "No connection. Check your internet and try again.",
  "act.err.save": "We couldn't save this. Nothing is lost, please try again.",
  "act.err.late": "The server is taking too long. Please try again.",
  "act.err.latePay": "The server is taking too long. Check the book page first: if your purchase is already there, you don't need to pay again.",
};
