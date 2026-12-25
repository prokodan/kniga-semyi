// Л2c (#1336): книга будь-якою мовою — підписи інтерфейсу довкола розділу (на «ви»). Переклав Claude, носієм не вичитано.
import type { bookAny as RU } from "../ru/book-any";

export const bookAny: Record<keyof typeof RU, string> = {
  "bookAny.chapterN": "Розділ {n}",
  "bookAny.section": "Частина книги",
  "bookAny.byStories": "Переклад розділу повністю мовою «{lang}» ще перевіряємо — текст цією мовою є в кожній розповіді розділу нижче.",
  "bookAny.check": "Вашу правку збережено — перевірте: розповідь у цьому місці змінилася.",
  "bookAny.edit.title": "Виправити розділ",
  "bookAny.edit.lead": "Знайшли неточність? Виправте абзац — правка залишиться, навіть коли розділ зберуть заново.",
  "bookAny.edit.button": "Виправити",
  "bookAny.edit.save": "Зберегти",
  "bookAny.edit.cancel": "Скасувати",
  "bookAny.edit.mine": "ваша правка",
  "bookAny.edit.saved": "Вашу правку збережено — перевірте",
  "bookAny.edit.empty": "Порожній абзац поверне текст книги — так теж можна.",
  "bookAny.edit.error.forbidden": "Виправляти книгу можуть оповідач і співавтори.",
  "bookAny.edit.error.bad": "Абзац задовгий — розділіть його на два.",
  "bookAny.edit.tooLong": "Не вміщується: до {max} знаків, зараз {n}. Скоротіть або поділіть на два абзаци.",
  "bookAny.edit.error.missing": "Розділ цією мовою оновився — оновіть сторінку.",
  "bookAny.edit.error.error": "Не вдалося зберегти — спробуйте ще раз.",
  "bookAny.sheet.title": "Книга для онуків",
  "bookAny.sheet.lead": "Перший дотик — основна мова книги (1), другий — друга мова (2). Ще раз — прибрати.",
  "bookAny.sheet.one": "Лише однією мовою — теж можна. Ще одна мова пізніше — {price}",
  "bookAny.sheet.preview": "Так виглядатиме розділ",
  "bookAny.sheet.main": "основна",
  "bookAny.sheet.second": "друга",
  "bookAny.sheet.none": "Виберіть хоча б одну мову",
};
