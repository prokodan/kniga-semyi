// Л2c (#1336): кез келген тілдегі кітап — тарау маңындағы интерфейс жазулары, «Сіз» нысаны. Аударманы Claude жасады, ана тілінде сөйлейтін адам тексерген жоқ.
import type { bookAny as RU } from "../ru/book-any";

export const bookAny: Record<keyof typeof RU, string> = {
  "bookAny.chapterN": "{n}-тарау",
  "bookAny.section": "Кітап бөлімі",
  "bookAny.byStories": "Тараудың «{lang}» тіліндегі толық аудармасын әлі тексеріп жатырмыз — бұл тілдегі мәтін төмендегі әр әңгімеде бар.",
  "bookAny.check": "Түзетуіңіз сақталды — тексеріп шығыңыз: бұл жерде әңгіме өзгерді.",
  "bookAny.edit.title": "Тарауды түзету",
  "bookAny.edit.lead": "Қате таптыңыз ба? Абзацты түзетіңіз — тарау қайта жиналса да, түзетуіңіз сақталады.",
  "bookAny.edit.button": "Түзету",
  "bookAny.edit.save": "Сақтау",
  "bookAny.edit.cancel": "Бас тарту",
  "bookAny.edit.mine": "сіздің түзетуіңіз",
  "bookAny.edit.saved": "Түзетуіңіз сақталды — тексеріп шығыңыз",
  "bookAny.edit.empty": "Бос абзац кітаптың мәтінін қайтарады — бұл да болады.",
  "bookAny.edit.error.forbidden": "Кітапты әңгімелеуші мен бірлескен авторлар түзете алады.",
  "bookAny.edit.error.bad": "Абзац тым ұзын — оны екіге бөліңіз.",
  "bookAny.edit.tooLong": "Сыймайды: {max} таңбаға дейін, қазір {n}. Қысқартыңыз немесе екі абзацқа бөліңіз.",
  "bookAny.edit.error.missing": "Бұл тілдегі тарау жаңарды — бетті жаңартыңыз.",
  "bookAny.edit.error.error": "Сақтау мүмкін болмады — қайта көріңізші.",
  "bookAny.sheet.title": "Немерелерге арналған кітап",
  "bookAny.sheet.lead": "Бірінші басу — кітаптың негізгі тілі (1), екінші — екінші тіл (2). Тағы басу — алып тастау.",
  "bookAny.sheet.one": "Тек бір тілде де болады. Тағы бір тіл кейінірек — {price}",
  "bookAny.sheet.preview": "Тарау осылай көрінеді",
  "bookAny.sheet.main": "негізгі",
  "bookAny.sheet.second": "екінші",
  "bookAny.sheet.none": "Кемінде бір тілді таңдаңыз",
};
