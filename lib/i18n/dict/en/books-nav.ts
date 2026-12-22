// Р2б (books_nav flag): My books, the “Book: … ▾” bar, the switch sheet, the “We are recording: …” question. Translation by Claude, proofreading — separate issue.
import type { booksNav as RU } from "../ru/books-nav";

export const booksNav: Record<keyof typeof RU, string> = {
  "bn.bar": "Book: {name}",
  "bn.bar.aria": "Book: {name}. Switch to another book",
  "bn.lead": "The book you have open now is marked.",
  "bn.current": "Open now",
  "bn.go": "Go",
  "bn.all": "All books",
  "bn.loading": "Loading your books…",
  "bn.err": "The list of books could not be loaded.",
  "bn.retry": "Try again",
  "bn.login": "Sign in and all your books will appear here. Without signing in, open a book by its link.",
  "bn.link": "Open another book by its link.",
  "bn.single": "This is your only book so far.",
  "bn.busy.title": "Finish the recording first",
  "bn.busy.text": "A story is being recorded for this book: {name}. Send it, then switch to another one. If this is the wrong book, stop the recording and press “{again}”.",
  "bn.ask.title": "We are recording: {name}. Is that right?",
  "bn.ask.text": "The story will go into this book.",
  "bn.ask.yes": "Yes",
  "bn.ask.other": "Choose another book",
  "bn.new": "Start a new book",
  "bn.done": "All chapters are told: {total} of {total}",
  "bn.free.started": "The free chapter “Roots” is started",
  "bn.free.none": "You can start with the free chapter “Roots”",
};
