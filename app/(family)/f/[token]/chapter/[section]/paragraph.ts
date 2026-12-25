// Правка абзаца главы: общее для экрана (ChapterEdit) и сервера (actions). Без server-only.
/** Сколько знаков помещается в абзац; больше — говорим семье, а не отрезаем молча (#1964). */
export const PARAGRAPH_MAX = 4_000;

/** Тот же текст (без учёта пробелов по краям и лишних между словами). */
export const sameText = (a: string, b: string): boolean => a.replace(/\s+/g, " ").trim() === b.replace(/\s+/g, " ").trim();
