// В2a (#1487): «Внуки спрашивают» — вопросы родных к рассказчику. Чистый модуль (без базы и ИИ): проверка того, что
// прислали по ссылке родных, этический фильтр (те же правила, что у интервью) и выбор вопроса, который можно задать сейчас.
//
// Правила фильтра (docs/AUTHZ.md §2, заметки PR #1487):
//   • форма: вопрос 5–300 знаков, имя 1–40, возраст 1–120; без ссылок, почты и телефонов — иначе «bad» (не сохраняем);
//   • трудная тема (смерть близкого, горе) — «hard»: сохраняем, владелец видит пометку, в интервью вопрос не звучит;
//   • исторические темы (война, голод 1930-х, переселение 1937, Желтоқсан, девяностые) — по окнам года рождения
//     (content/questions/spine.ts historyWindow): окно «skip» — вопрос не звучит (решается на интервью, год известен там);
//   • отказ: рассказчик уже отказался от вопроса банка этой темы (skipped) — вопрос родных о ней тоже не звучит.
import { HISTORY_WINDOWS, historyWindow, type HistoryTopic } from "@/content/questions/spine";
import { griefPause, saysDeath } from "./policy";

export const KIN_TEXT_MIN = 5;
export const KIN_TEXT_MAX = 300;
export const KIN_NAME_MAX = 40;
/** Сколько вопросов семьи ждут ответа одновременно (лимит на семью): больше — «вопросов уже много». */
export const KIN_MAX_ACTIVE = 20;
/** Сколько вопросов родных звучит за одну сессию интервью — остальные в следующей. */
export const KIN_PER_SESSION = 5;

export { KIN_QID, isKinAnswer, kinQid, kinRowId } from "@/content/questions/kin";

export type KinInputError = "short" | "long" | "name" | "age" | "link";
export type KinInput = { text: string; name: string; age: number | null };
export type KinVerdict = "ok" | "hard";

const squash = (s: string) => s.replace(/\s+/gu, " ").trim();
const LINKISH = [/https?:\/\//iu, /\bwww\./iu, /[\p{L}\d._%+-]+@[\p{L}\d.-]+\.\p{L}{2,}/u, /(?:\+?\d[\s().-]*){9,}/u, /\b[a-z0-9-]+\.(?:ru|kz|com|net|org|me|io|kr|ua)\b/iu];

/** Проверка формы. Вернёт очищенные поля или код ошибки (текст ошибки — словарь kin.*). */
export function kinCheckInput(raw: { text?: unknown; name?: unknown; age?: unknown }): { ok: true; value: KinInput } | { ok: false; error: KinInputError } {
  const text = squash(String(raw.text ?? ""));
  const name = squash(String(raw.name ?? ""));
  if (text.length < KIN_TEXT_MIN) return { ok: false, error: "short" };
  if (text.length > KIN_TEXT_MAX) return { ok: false, error: "long" };
  if (!name || name.length > KIN_NAME_MAX || /[<>]/u.test(name)) return { ok: false, error: "name" };
  let age: number | null = null;
  if (raw.age !== undefined && raw.age !== null && String(raw.age).trim() !== "") {
    const n = Number(String(raw.age).trim());
    if (!Number.isInteger(n) || n < 1 || n > 120) return { ok: false, error: "age" };
    age = n;
  }
  if (LINKISH.some((r) => r.test(text) || r.test(name))) return { ok: false, error: "link" };
  return { ok: true, value: { text, name, age } };
}

/** Трудная тема (смерть, горе) — вопрос сохраняем, но в интервью он не звучит. */
export function kinVerdict(text: string): KinVerdict {
  return saysDeath(text) || griefPause(text) ? "hard" : "ok";
}

/** Слова исторических тем на пяти языках (основы — по вхождению, без учёта регистра). */
const TOPIC_WORDS: Record<HistoryTopic, string[]> = {
  war: ["войн", "фронт", "блокад", "эвакуац", "трудармия", "трудармии", "соғыс", "майдан", "war", "the front", "전쟁", "війн", "фронті"],
  asharshylyk: ["голод", "ашаршылық", "ашаршылык", "голодомор", "famine", "기근", "굶주"],
  deportation_1937: ["депортац", "переселен", "выселен", "1937", "deportation", "deported", "강제이주", "강제 이주", "депортаці", "виселен"],
  zheltoksan: ["желтоксан", "желтоқсан", "1986", "декабрьск", "jeltoqsan", "zheltoksan"],
  nineties: ["девяност", "90-е", "90-х", "90е", "nineties", "1990", "90s", "90년대", "дев'яност", "дев’яност", "тоқсаныншы"],
};

/** Какие исторические темы задевает вопрос (по словам). */
export function kinTopics(text: string): HistoryTopic[] {
  const t = text.toLowerCase().replace(/ё/gu, "е");
  // латинские слова — целым словом («war», но не «warm»); остальное — по основе
  const hit = (w: string) => (/^[a-z' ]+$/u.test(w) ? new RegExp(`\\b${w}s?\\b`, "u").test(t) : t.includes(w));
  return (Object.keys(TOPIC_WORDS) as HistoryTopic[]).filter((k) => TOPIC_WORDS[k].some(hit));
}

export interface KinAskCtx {
  birthYear: number | null | undefined;
  packs: readonly string[] | null | undefined;
  /** Тема уже звучала в рассказе (окно «память семьи» с условием). */
  heard: (topic: HistoryTopic) => boolean;
  /** Вопросы банка, от которых рассказчик отказался или которые пропустил. */
  skipped: readonly string[];
}

/** Можно ли задать вопрос родных сейчас: не трудная тема, окно года открыто, от темы не отказывались. */
export function kinAskable(text: string, verdict: string, ctx: KinAskCtx): boolean {
  if (verdict !== "ok" || kinVerdict(text) !== "ok") return false;
  for (const topic of kinTopics(text)) {
    if (historyWindow(topic, { birthYear: ctx.birthYear ?? null, packs: ctx.packs ?? [], topicHeard: ctx.heard(topic) }) === "skip") return false;
    const qs = HISTORY_WINDOWS.find((w) => w.topic === topic)?.questions ?? [];
    if (qs.some((q) => ctx.skipped.some((s) => s === q || s.startsWith(`${q}-`)))) return false;
  }
  return true;
}

/** Подпись к вопросу: «спрашивает Аня, 9 лет» — имя и возраст как есть; слово «спрашивает» — из словаря экрана. */
export interface KinAsk {
  /** id строки kin_questions */
  id: string;
  text: string;
  by: string;
  age: number | null;
  /** id рассказчика, которому адресован вопрос; null — любому рассказчику книги */
  storytellerId: string | null;
  verdict: string;
}
