import "server-only";
// В2b (#1485, флаг book_editions): «Голоса семьи» — сервис для ручек, страниц и книги. Правила — ./core.ts, строки базы —
// lib/db/voices (Kysely, регион семьи), содержимое — файлы семьи в бакете audio (шифруются ключом семьи, ADR 0002):
//   <семья>/voices/<id>.<ext>  — голос;   <семья>/voices/<id>.json — кто записал (имя, кто он рассказчику), расшифровка, текст.
// Ссылка для родных: токен выводится из id строки voice_links и перца ссылок (TOKEN_PEPPER) — показать её семье снова можно,
// хранить открытым текстом не нужно; в базе — HMAC токена (та же формула, что у ссылок семьи) и запись в token_index (регион).
// Права ссылки — только «записать свой голос» (lib/authz: requireVoiceLink → действие voice_add).
import { createHash, randomUUID } from "node:crypto";
import { familyRegion, setFamilyRegion, openRegionScope } from "@/lib/db/region-scope";
import { indexTokenHash, regionForFamily, regionForToken, regionIndexOn, tokenHmac } from "@/lib/db/region-index";
import { getFamilyStore, type FamilyView } from "@/lib/db/access";
import { voiceStore } from "@/lib/db/voices";
import { MemoryObjectStore, type ObjectStore } from "@/lib/db/storage";
import { objectStoreOrNull } from "@/lib/db/storage/server";
import { readBytes } from "@/lib/db/storage/types";
import { BUCKETS } from "@/lib/db";
import { DEFAULT_DATA_REGION } from "@/lib/regions";
import { tokenConfig } from "@/lib/db/token-service";
import { voiceLinkTokenOf } from "@/lib/db/token-core";
import { appEnvRaw } from "@/lib/hosting";
import { voiceLimit } from "./flag";
import { flag } from "@/lib/flags";
import { deletionScheduledAt } from "@/lib/db/cabinet";
export { voiceLimit, voicesOn } from "./flag";
import { signListen, verifyListen } from "@/lib/book/qr";
import { transcribeFamilyVoice } from "@/lib/pipeline/family-voice";
import {
  CONSENT_VERSION,
  CONSENT_AUDIOBOOK_LATER,
  awaitsAudiobookConsent,
  durationOk,
  isVoiceId,
  isOwnerKey,
  newOwnerKey,
  ownerKeyHash,
  ownerKeyMatches,
  voiceIdOf,
  voicePaths,
  voicesLeft,
  voiceListenKey,
  voiceSignature,
  type Relation,
  type VoiceConsent,
  type VoiceContent,
  type VoiceRow,
} from "./core";

const BUCKET = BUCKETS.audio;
/** Запись «в работе» дольше — считаем зависшей (функцию убили), её можно взять снова. */
export const STALE_MS = 3 * 60_000;
/** Сколько раз пробуем расшифровать одну запись. */
export const MAX_ATTEMPTS = 3;

export class VoicesError extends Error {
  constructor(readonly code: "off" | "limit" | "bad_audio" | "not_found" | "unavailable") {
    super(code);
    this.name = "VoicesError";
  }
}

// ---------------------------------------------------------------- семья и флаг

type FamilyCtx = Pick<FamilyView["family"], "id" | "labs" | "source">;

function store() {
  const s = voiceStore();
  if (!s) throw new VoicesError("unavailable");
  return s;
}

const g = globalThis as { __voicesFiles?: MemoryObjectStore };

/** Хранилище файлов региона семьи; без настройки — вне Production память процесса (локально, e2e). */
function files(): ObjectStore {
  const s = objectStoreOrNull();
  if (s) return s;
  if (appEnvRaw() === "production") throw new VoicesError("unavailable");
  return (g.__voicesFiles ??= new MemoryObjectStore());
}

// ---------------------------------------------------------------- ссылка

const LOCAL_SECRET = "kniga-semyi-local-voice-link";

/** Токен ссылки «Расскажите о…» — из id строки и перца (как ссылка киоска: derivedLinkToken). */
export function voiceLinkToken(rowId: string, pepper: string | null = tokenConfig().pepper): string {
  return voiceLinkTokenOf(rowId, pepper ?? LOCAL_SECRET);
}

/** Хэш токена в базе: HMAC перцем (= token_index), без перца (локально) — sha256. */
export function voiceTokenHash(token: string): string {
  return tokenHmac(token) ?? createHash("sha256").update(`voice-link-hash:${token}`, "utf8").digest("hex");
}

const TOKEN_RE = /^[0-9a-f]{64}$/;

/** Действующая ссылка семьи (токен) или null. */
export async function currentVoiceLink(familyId: string): Promise<string | null> {
  const l = await store().activeLink(familyId);
  return l ? voiceLinkToken(l.id) : null;
}

/** Ссылка семьи: есть — она; renew или нет — новая (старые отозваны). */
export async function issueVoiceLink(family: Pick<FamilyView["family"], "id" | "data_region">, o: { renew?: boolean } = {}): Promise<string> {
  const s = store();
  if (!o.renew) {
    const cur = await s.activeLink(family.id);
    if (cur) return voiceLinkToken(cur.id);
  } else await s.revokeLinks(family.id);
  const id = randomUUID();
  const token = voiceLinkToken(id);
  const hash = voiceTokenHash(token);
  await s.insertLink(family.id, id, hash);
  if (tokenHmac(token)) await indexTokenHash(hash, family.id, family.data_region ?? familyRegion()); // А2г-2: регион по ссылке
  return token;
}

/** Владелец запросил удаление книги (S2d): в эти дни закрыты и книга, и всё, что из неё открывается по ссылкам и QR. */
export async function bookDeleting(familyId: string): Promise<boolean> {
  return flag("accounts_v1") && Boolean(await deletionScheduledAt(familyId).catch(() => null));
}

/** Ссылка по токену: id строки и семьи. Регион ставится по token_index (как у ссылки семьи). null — нет / отозвана / книга к удалению. */
export async function resolveVoiceLink(token: string | null | undefined): Promise<{ linkId: string; familyId: string } | null> {
  const box = openRegionScope();
  if (!token || !TOKEN_RE.test(token)) return null;
  if (regionIndexOn()) setFamilyRegion((await regionForToken(token)) ?? DEFAULT_DATA_REGION, box);
  const s = voiceStore();
  if (!s) return null;
  const l = await s.linkByHash(voiceTokenHash(token));
  if (!l) return null;
  // Х3 (#1533): книга назначена к удалению (S2d) — голоса не принимаем, как у ссылки «Задайте вопрос» (kinFamilyByToken)
  if (await bookDeleting(l.family_id)) return null;
  return { linkId: l.id, familyId: l.family_id };
}

/** Регион семьи по id (страница QR голоса и файл голоса: токена нет, есть только id семьи из подписанной ссылки). */
export async function enterFamilyRegion(familyId: string): Promise<void> {
  const box = openRegionScope();
  if (regionIndexOn()) setFamilyRegion((await regionForFamily(familyId)) ?? DEFAULT_DATA_REGION, box);
}

/** Семья по id (для страницы ссылки: имя книги и рассказчика; рассказы наружу не отдаём). */
export async function familyForVoices(familyId: string): Promise<FamilyView | null> {
  return getFamilyStore().getFamilyById(familyId);
}

// ---------------------------------------------------------------- записи

async function readContent(familyId: string, row: Pick<VoiceRow, "id" | "mime">): Promise<VoiceContent | null> {
  try {
    const obj = await files().get(BUCKET, voicePaths(familyId, row.id, row.mime).content);
    if (!obj) return null;
    const c = JSON.parse(new TextDecoder().decode(await readBytes(obj))) as VoiceContent;
    return c && c.v === 1 ? c : null;
  } catch (e) {
    console.warn(`[voices] ${familyId.slice(0, 8)}: содержимое записи не прочиталось — ${e instanceof Error ? e.message.slice(0, 80) : "ошибка"}`);
    return null;
  }
}

async function writeContent(familyId: string, row: Pick<VoiceRow, "id" | "mime">, c: VoiceContent): Promise<void> {
  await files().put(BUCKET, voicePaths(familyId, row.id, row.mime).content, new TextEncoder().encode(JSON.stringify(c)), { contentType: "application/json", familyId });
}

export interface SavedVoice {
  id: string;
  ownerKey: string;
}

/**
 * Новая запись родного: согласие уже проверено (parseConsent), длина и тип — здесь. Сначала строка (лимит — в транзакции),
 * потом файлы; файлы не записались — строка убирается. Возвращает ключ удаления — его получает только браузер записавшего.
 */
export async function saveVoice(v: { familyId: string; linkId: string; limit: number; consent: VoiceConsent; audio: Uint8Array; mime: string; durationSec: number; hint: string | null; key?: string | null }): Promise<SavedVoice> {
  if (v.limit <= 0) throw new VoicesError("off");
  if (!durationOk(v.durationSec) || v.audio.byteLength < 512) throw new VoicesError("bad_audio");
  const s = store();
  // #816: ответ потерялся, телефон отправил тот же дубль ещё раз — тот же ключ, та же строка, второго голоса нет
  const key = isOwnerKey(v.key) ? v.key : null;
  const owner = key ? { key, hash: ownerKeyHash(key) } : newOwnerKey();
  const row = await s.insertWithin(
    {
      ...(key ? { id: voiceIdOf(v.familyId, key) } : {}),
      family_id: v.familyId,
      link_id: v.linkId,
      lang: null,
      mime: v.mime,
      duration_sec: Math.max(1, Math.round(v.durationSec)),
      consent_version: CONSENT_VERSION,
      consent_at: new Date().toISOString(),
      owner_key_hash: owner.hash,
    },
    v.limit,
  );
  if (!row) throw new VoicesError("limit");
  if (key && (row.status !== "uploaded" || (await readContent(v.familyId, row)))) return { id: row.id, ownerKey: key };
  try {
    await files().put(BUCKET, voicePaths(v.familyId, row.id, row.mime).audio, v.audio, { contentType: v.mime, familyId: v.familyId });
    await writeContent(v.familyId, row, { v: 1, name: v.consent.name, relation: v.consent.relation, ...(v.consent.relationText ? { relationText: v.consent.relationText } : {}), ...(v.hint ? { hint: v.hint } : {}) });
  } catch (e) {
    await removeFiles(v.familyId, row).catch(() => undefined);
    await s.delete(v.familyId, row.id).catch(() => undefined);
    throw e;
  }
  return { id: row.id, ownerKey: owner.key };
}

export interface VoiceItem {
  row: VoiceRow;
  content: VoiceContent | null;
}

export async function listVoices(familyId: string): Promise<VoiceItem[]> {
  const rows = await store().list(familyId);
  return Promise.all(rows.map(async (row) => ({ row, content: await readContent(familyId, row) })));
}

/** Сколько голосов ещё можно записать семье. */
export async function voicesLeftFor(family: FamilyCtx): Promise<number> {
  const limit = await voiceLimit(family);
  if (!limit) return 0;
  return voicesLeft(await store().list(family.id), limit);
}

async function removeFiles(familyId: string, row: Pick<VoiceRow, "id" | "mime">): Promise<void> {
  const p = voicePaths(familyId, row.id, row.mime);
  await files().delete(BUCKET, [p.audio, p.content]);
}

/** Убрать запись (семья: владелец / рассказчик со страницы голосов). Файлы — сразу. */
export async function removeVoice(familyId: string, id: string): Promise<boolean> {
  const s = store();
  const row = await s.get(familyId, id);
  if (!row) return false;
  await removeFiles(familyId, row);
  return s.delete(familyId, id);
}

/** Записавший убирает свою запись ключом из своего браузера. Чужой ключ — false (запись остаётся). */
export async function removeOwnVoice(familyId: string, id: string, ownerKey: string | null | undefined): Promise<boolean> {
  const row = await store().get(familyId, id);
  if (!row || !ownerKeyMatches(ownerKey, row.owner_key_hash)) return false;
  return removeVoice(familyId, id);
}

/**
 * П1 (#1591): записавший по своей ссылке и ключу своей записи разрешает голосу звучать в аудиокниге (было согласие fv-1 —
 * только книга). Чужой ключ или чужая запись — false. Уже разрешено (или согласие новое) — true без изменений.
 */
export async function allowOwnVoiceAudiobook(familyId: string, id: string, ownerKey: string | null | undefined): Promise<boolean> {
  const s = store();
  const row = await s.get(familyId, id);
  if (!row || !ownerKeyMatches(ownerKey, row.owner_key_hash)) return false;
  if (awaitsAudiobookConsent(row.consent_version)) {
    await s.update(familyId, id, { consent_version: CONSENT_AUDIOBOOK_LATER });
    // Ф1 (#1622): готовая «Книга вслух» с главой «Голоса семьи» — пересборка затронутых глав (бесплатно, без повторного
    // подтверждения). Сбой постановки не мешает разрешению: голос подхватит следующая пересборка.
    await import("@/lib/audiobook")
      .then((m) => m.voicesChanged(familyId))
      .catch((e: unknown) => console.warn(`[voices] аудиокнига после разрешения голоса: ${e instanceof Error ? e.message.slice(0, 80) : "ошибка"}`));
  }
  return true;
}

/** Голос записи (байты и тип) — для страницы голоса и плеера; файл семьи расшифровывается прозрачно. */
export async function voiceAudio(familyId: string, id: string): Promise<{ bytes: Uint8Array; mime: string } | null> {
  const row = await voiceStore()?.get(familyId, id);
  if (!row) return null;
  const obj = await files().get(BUCKET, voicePaths(familyId, row.id, row.mime).audio);
  return obj ? { bytes: await readBytes(obj), mime: row.mime } : null;
}

/** Запись по id без семьи (страница QR голоса): только строка из базы региона запроса. */
export async function voiceById(familyId: string, id: string): Promise<VoiceItem | null> {
  const row = await voiceStore()?.get(familyId, id);
  return row ? { row, content: await readContent(familyId, row) } : null;
}

// ---------------------------------------------------------------- расшифровка

/**
 * Расшифровать и слегка поправить запись (шаги ИИ transcribe → edit). Идемпотентно: взять в работу может один вызов
 * (claim); готовую — не трогаем; после MAX_ATTEMPTS — failed. Ошибка ИИ — failed с текстом, запись можно убрать и записать снова.
 */
export async function processVoice(familyId: string, id: string, o: { storytellerName: string; deadline?: number }): Promise<VoiceStatus | null> {
  const s = store();
  const row = await s.get(familyId, id);
  if (!row || row.status === "ready") return row?.status ?? null;
  if (row.attempts >= MAX_ATTEMPTS && row.status === "failed") return "failed";
  if (!(await s.claim(familyId, id, STALE_MS))) return "processing";
  try {
    const audio = await voiceAudio(familyId, id);
    const content = await readContent(familyId, row);
    if (!audio || !content) throw new Error("нет файла записи");
    const speaker = voiceSignature(content, (r) => r);
    const out = await transcribeFamilyVoice({ familyId, audio: audio.bytes, mime: audio.mime, durationSec: row.duration_sec, hint: content.hint ?? null, speaker, question: `Расскажите о человеке по имени ${o.storytellerName}` }, o.deadline);
    if (!out.transcript) throw new Error("в записи не слышно слов");
    await writeContent(familyId, row, { ...content, transcript: out.transcript, text: out.text });
    await s.update(familyId, id, { status: "ready", lang: out.lang, error: null });
    return "ready";
  } catch (e) {
    const msg = (e instanceof Error ? e.message : "ошибка").slice(0, 200);
    console.warn(`[voices] ${familyId.slice(0, 8)}/${id.slice(0, 8)}: расшифровка не удалась — ${msg.slice(0, 80)}`);
    await s.update(familyId, id, { status: "failed", error: msg }).catch(() => undefined);
    return "failed";
  }
}

type VoiceStatus = VoiceRow["status"];

/** Записи, которые пора (до)расшифровать: загружены или зависли в работе, попытки не кончились. */
export function needsProcessing(rows: readonly VoiceRow[], now = Date.now()): VoiceRow[] {
  return rows.filter((r) => r.attempts < MAX_ATTEMPTS && (r.status === "uploaded" || (r.status === "processing" && now - Date.parse(r.updated_at) > STALE_MS)));
}

// ---------------------------------------------------------------- QR и подписи

/** Путь страницы голоса для QR: /listen/voice/<id>?s=<подпись> (подпись — своим ключом voice:<id>, к истории не подходит). */
export function voiceListenPath(familyId: string, voiceId: string): string {
  return `/listen/voice/${familyId}/${voiceId}?s=${signListen(voiceListenKey(familyId, voiceId))}`;
}

/** Абсолютная ссылка QR голоса (книга, PDF). */
export function voiceListenUrl(origin: string, familyId: string, voiceId: string): string {
  return `${origin.replace(/\/+$/, "")}${voiceListenPath(familyId, voiceId)}`;
}

/** Подпись ссылки голоса верна (страница QR и файл голоса). */
export function voiceSigOk(familyId: string, voiceId: string, sig: string | null | undefined): boolean {
  return isVoiceId(familyId) && isVoiceId(voiceId) && verifyListen(voiceListenKey(familyId, voiceId), sig);
}

/** Адрес голоса для плеера: /api/voices/audio/<id>?s=<подпись> (та же подпись, что у страницы QR). */
export function voiceAudioPath(familyId: string, voiceId: string): string {
  return `/api/voices/audio/${familyId}/${voiceId}?s=${signListen(voiceListenKey(familyId, voiceId))}`;
}

export type { Relation };
