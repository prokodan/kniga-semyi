// В2b (#1485, флаг book_editions): «Голоса семьи» — чистые правила без окружения и без базы (тесты — ./core.test.ts).
//
// Родные (сын, внучка…) по своей ссылке «Расскажите о <рассказчик>» записывают 1–2 минуты о рассказчике. Это голоса живых
// людей о живом человеке: запись — их собственная, с их согласием, подписанная их именем и тем, кто они рассказчику. Никаких
// «цифровых двойников»: голос рассказчика не синтезируется, чужие слова ему не приписываются.
//
// Правила:
//   • согласие КАЖДОГО записывающего до записи: галочка + имя + кто он рассказчику (parseConsent);
//   • запись 1–2 минуты (VOICE_MAX_SEC), не короче VOICE_MIN_SEC;
//   • 1–3 голоса на книгу: лимит — из профиля версии (content/editions.ts voices, только Полная, #1488); VOICES_MAX — запасное;
//   • свою запись можно удалить ключом, который получил браузер записавшего (owner key, в базе — sha256);
//   • в книге — глава «Голоса семьи»: цитата словами родного и подпись «Имя, внучка», QR к каждому голосу.
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

/** Запасной лимит голосов на книгу (действующий — профиль версии, lib/voices/flag.ts voiceLimit, #1488). */
export const VOICES_MAX = 3;
/** Длина записи: «1–2 минуты» — предел рекордера 2:00, короче 5 секунд — это не рассказ. */
export const VOICE_MAX_SEC = 120;
export const VOICE_MIN_SEC = 5;
/** Файл записи: 2 минуты opus / aac — меньше мегабайта; 8 МБ — с большим запасом (и под предел тела запроса Vercel). */
export const VOICE_MAX_BYTES = 8 * 1024 * 1024;
/** Версия текста согласия (меняется вместе с текстом fv.consent.* — старые записи остаются со своей версией). */
/** Версия текста согласия: fv-2 (Х1 #1574) — голос звучит в книге и в аудиокниге; fv-1 — только книга. */
export const CONSENT_VERSION = "fv-2";
/** Х1 (#1574): в аудиокнигу идут только голоса с согласием на аудиокнигу (fv-1 — только книга). */
export const audiobookConsent = (v: string | null | undefined): boolean => Boolean(v) && v !== "fv-1";
/**
 * П1 (#1591, решение Данила 19.12): голос со старым согласием (fv-1 — только книга) остаётся в книге, а в аудиокнигу идёт, когда
 * записавший сам одним нажатием по своей ссылке разрешил: версия становится fv-1+ab (книга по fv-1 + отдельно аудиокнига).
 */
export const CONSENT_AUDIOBOOK_LATER = "fv-1+ab";
/** Голос ждёт согласия записавшего на аудиокнигу (метка у владельца, кнопка у записавшего). */
export const awaitsAudiobookConsent = (v: string | null | undefined): boolean => v === "fv-1";

/** Кто записывающий рассказчику. other — своими словами (relationText). */
export const RELATIONS = [
  "son",
  "daughter",
  "grandson",
  "granddaughter",
  "husband",
  "wife",
  "brother",
  "sister",
  "nephew",
  "niece",
  "son_in_law",
  "daughter_in_law",
  "great_grandchild",
  "friend",
  "other",
] as const;
export type Relation = (typeof RELATIONS)[number];

export const NAME_MAX = 60;
export const RELATION_TEXT_MAX = 40;

export interface VoiceConsent {
  name: string;
  relation: Relation;
  /** Своими словами — только у relation = other */
  relationText?: string;
}

export type ConsentError = "consent_required" | "name_required" | "relation_required";

const clean = (v: unknown, max: number): string =>
  typeof v === "string"
    ? v
        .replace(/[\u0000-\u001f\u007f<>]/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, max)
    : "";

/**
 * Согласие записывающего: галочка (agree === true или "on" / "true"), имя и кто он рассказчику. Без любого из трёх —
 * ошибка, записи нет. Имя и подпись — без управляющих знаков и угловых скобок, с пределом длины.
 */
export function parseConsent(raw: { agree?: unknown; name?: unknown; relation?: unknown; relationText?: unknown }): { ok: true; consent: VoiceConsent } | { ok: false; error: ConsentError } {
  const agree = raw.agree === true || raw.agree === "true" || raw.agree === "on" || raw.agree === "1";
  if (!agree) return { ok: false, error: "consent_required" };
  const name = clean(raw.name, NAME_MAX);
  if (!name) return { ok: false, error: "name_required" };
  const relation = (RELATIONS as readonly string[]).includes(String(raw.relation)) ? (raw.relation as Relation) : null;
  if (!relation) return { ok: false, error: "relation_required" };
  if (relation === "other") {
    const relationText = clean(raw.relationText, RELATION_TEXT_MAX);
    if (!relationText) return { ok: false, error: "relation_required" };
    return { ok: true, consent: { name, relation, relationText } };
  }
  return { ok: true, consent: { name, relation } };
}

export type VoiceStatus = "uploaded" | "processing" | "ready" | "failed";

/** Строка базы (служебные поля, без имён и текстов). */
export interface VoiceRow {
  id: string;
  family_id: string;
  link_id: string | null;
  status: VoiceStatus;
  lang: string | null;
  mime: string;
  duration_sec: number;
  consent_version: string;
  consent_at: string;
  owner_key_hash: string;
  attempts: number;
  error: string | null;
  created_at: string;
  updated_at: string;
}

/** Содержимое записи — файл семьи (шифруется ключом семьи): кто записал, расшифровка и правленый текст. */
export interface VoiceContent {
  v: 1;
  name: string;
  relation: Relation;
  relationText?: string;
  /** Язык интерфейса записавшего — подсказка расшифровке */
  hint?: string;
  transcript?: string;
  /** Лёгкая правка (шаг ИИ edit) — то, что печатается в книге */
  text?: string;
}

/** Сколько голосов ещё можно записать: считаются все, кроме упавших (их можно убрать и записать заново). */
export function voicesLeft(rows: readonly Pick<VoiceRow, "status">[], max: number = VOICES_MAX): number {
  const used = rows.filter((r) => r.status !== "failed").length;
  return Math.max(0, max - used);
}

/** Длина записи годится: 5 с … 2 мин (секунда запаса на округление рекордера). */
export function durationOk(sec: number): boolean {
  return Number.isFinite(sec) && sec >= VOICE_MIN_SEC && sec <= VOICE_MAX_SEC + 1;
}

/** Тип файла записи: аудио из рекордера или загруженный файл. Без параметров кодека. */
export function audioMime(raw: string | null | undefined): string | null {
  const m = (raw ?? "").split(";")[0]!.trim().toLowerCase();
  return /^audio\/(webm|ogg|mp4|mpeg|aac|x-m4a|m4a|wav|x-wav|3gpp)$/.test(m) ? m : null;
}

const EXT: Record<string, string> = {
  "audio/webm": "webm",
  "audio/ogg": "ogg",
  "audio/mp4": "m4a",
  "audio/x-m4a": "m4a",
  "audio/m4a": "m4a",
  "audio/aac": "aac",
  "audio/mpeg": "mp3",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
  "audio/3gpp": "3gp",
};

/** Файлы записи — в папке семьи бакета audio (шифруются ключом семьи): голос и содержимое. */
export function voicePaths(familyId: string, voiceId: string, mime: string): { audio: string; content: string } {
  const base = `${familyId.toLowerCase()}/voices/${voiceId}`;
  return { audio: `${base}.${EXT[mime] ?? "webm"}`, content: `${base}.json` };
}

/** Ключ, которым записавший удаляет свою запись: 32 случайных байта (hex) — браузеру; в базу — sha256. */
export function newOwnerKey(): { key: string; hash: string } {
  const key = randomBytes(32).toString("hex");
  return { key, hash: ownerKeyHash(key) };
}

export function ownerKeyHash(key: string): string {
  return createHash("sha256").update(`fv-owner:${key}`, "utf8").digest("hex");
}

/** #816: ключ записи придумывает телефон — один на дубль, поэтому повтор отправки узнаётся; чужой вид не принимаем. */
export const isOwnerKey = (key: string | null | undefined): key is string => Boolean(key && /^[0-9a-f]{64}$/.test(key));

/** #816: id записи — из семьи и ключа: тот же дубль отправили ещё раз — та же строка (в базе — только он и хэш ключа). */
export function voiceIdOf(familyId: string, key: string): string {
  const h = createHash("sha256").update(`fv-id:${familyId}:${key}`, "utf8").digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

/** Ключ подходит записи (в постоянное время). */
export function ownerKeyMatches(key: string | null | undefined, hash: string): boolean {
  if (!isOwnerKey(key)) return false;
  const a = Buffer.from(ownerKeyHash(key), "hex");
  const b = Buffer.from(hash, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Подпись под голосом в книге: «Анна, внучка» (имя записавшего + кто он рассказчику на языке книги). */
export function voiceSignature(c: Pick<VoiceContent, "name" | "relation" | "relationText">, relationLabel: (r: Exclude<Relation, "other">) => string): string {
  const who = c.relation === "other" ? (c.relationText ?? "").trim() : relationLabel(c.relation);
  return who ? `${c.name}, ${who}` : c.name;
}

/** Текст голоса для книги: правленый, иначе расшифровка; пусто — голос в главу не попадает (только QR нечего показать). */
export function voiceText(c: Pick<VoiceContent, "text" | "transcript">): string {
  return (c.text ?? c.transcript ?? "").trim();
}

/** Голос в главе «Голоса семьи»: цитата, подпись, ссылка QR. */
export interface FamilyVoiceEntry {
  id: string;
  text: string;
  signature: string;
  lang: string | null;
  voiceUrl: string;
}

/**
 * Глава «Голоса семьи»: готовые голоса по времени записи (первый записанный — первым), не больше max. Нет ни одного —
 * главы нет (пустой список: книга как раньше).
 */
export function familyVoicesChapter(
  voices: readonly { row: Pick<VoiceRow, "id" | "status" | "lang" | "created_at">; content: VoiceContent | null }[],
  o: { relationLabel: (r: Exclude<Relation, "other">) => string; voiceUrl: (id: string) => string; max?: number },
): FamilyVoiceEntry[] {
  return [...voices]
    .filter((v) => v.row.status === "ready" && v.content && voiceText(v.content))
    .sort((a, b) => a.row.created_at.localeCompare(b.row.created_at) || a.row.id.localeCompare(b.row.id))
    .slice(0, o.max ?? VOICES_MAX)
    .map((v) => ({ id: v.row.id, text: voiceText(v.content!), signature: voiceSignature(v.content!, o.relationLabel), lang: v.row.lang, voiceUrl: o.voiceUrl(v.row.id) }));
}

/** Ключ подписи QR голоса: свой префикс — подпись истории не подходит голосу и наоборот (lib/book/qr: listen:<ключ>). */
export const voiceListenKey = (familyId: string, voiceId: string) => `voice:${familyId}:${voiceId}`;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const isVoiceId = (id: string | null | undefined): id is string => Boolean(id && UUID_RE.test(id));
