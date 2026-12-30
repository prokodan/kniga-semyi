import "server-only";
// В2a (#1487, «Внуки спрашивают»): ссылка родных «Задайте вопрос бабушке» и вопросы по ней. Только сервер.
//   • Ссылка — своя таблица kin_links (а не family_tokens): токен родных никогда не открывает книгу. В базе — только HMAC
//     токена (перец ссылок семей); сам токен выводится из id строки — владелец видит ссылку снова, хранить её не нужно.
//   • Вопрос и имя — шифртекстом ключом семьи (lib/db/kin/fields.ts), если шифрование файлов настроено; иначе открыто, как
//     остальное содержимое семьи до А4.
//   • Без базы — память процесса (тесты, локальный запуск).
import { randomUUID } from "node:crypto";
import { getDbOrNullFor } from "../index";
import { plainRegion } from "../plain";
import { sqlForRegion } from "../sql";
import { familyRegion, openRegionScope, setFamilyRegion } from "../region-scope";
import { indexTokenHash, regionForToken, regionIndexOn, tokenHmac } from "../region-index";
import { DEFAULT_DATA_REGION } from "@/lib/regions";
import { flag } from "@/lib/flags";
import { flagFor } from "@/lib/source-flag";
import type { FamilySource } from "@/lib/source-rules";
import { tokenConfig } from "../token-service";
import { hashToken, kinLinkTokenOf } from "../token-core";
import { isTokenShape } from "../family/types";
import { filesEncState } from "../storage/files-enc";
import { deletionScheduledAt } from "../cabinet";
import { kinAad, openWith, parseSealed, sealPlain, sealWith, type KinField } from "./fields";
import { MemoryKinStore, SupabaseKinStore, KinTableMissing, type KinQuestionRow, type KinStore } from "./store";
import { SqlKinStore } from "./sql";
import type { FamilyKeys } from "../keys";
import { rekeySealed } from "../keys/texts";
import { KIN_MAX_ACTIVE, kinCheckInput, kinVerdict, type KinAsk, type KinInputError } from "@/lib/interview/kin";

export { KinTableMissing, MemoryKinStore };
export type { KinStore };

const SCOPE = "ask";
/** Без перца ссылок (локально, тесты) — свой постоянный секрет: ссылка всё равно выводится и хэшируется. */
const LOCAL_PEPPER = "kin-local-pepper-only-without-TOKEN_PEPPER";
const pepper = () => tokenConfig().pepper ?? LOCAL_PEPPER;

const g = globalThis as unknown as { __kinMemory?: MemoryKinStore; __kinStoreForTests?: KinStore | null };

/** Тесты: своё хранилище (null — снова по окружению). */
export function setKinStoreForTests(s: KinStore | null): void {
  g.__kinStoreForTests = s;
}

/** Хранилище региона семьи в этом запросе: supabase-js на service-ключе, без базы — память процесса. */
export function kinStore(region: string = familyRegion()): KinStore {
  if (g.__kinStoreForTests) return g.__kinStoreForTests;
  const db = getDbOrNullFor(region);
  const plain = plainRegion(db); // С2: обычный Postgres без Supabase — Kysely
  if (plain) return new SqlKinStore(sqlForRegion(plain));
  if (db) return new SupabaseKinStore(db);
  g.__kinMemory ??= new MemoryKinStore();
  return g.__kinMemory;
}

/** Токен ссылки родных из id строки kin_links. */
export function kinLinkToken(rowId: string, p: string = pepper()): string {
  return kinLinkTokenOf(rowId, p);
}

// ---------------- ссылка ----------------

/** Действующая ссылка родных (создаётся, если нет). Только для владельца — проверку делает вызывающий (lib/authz kin_manage). */
export async function kinLinkFor(familyId: string): Promise<string> {
  const store = kinStore();
  const [cur] = await store.activeLinks(familyId, SCOPE);
  if (cur) return kinLinkToken(cur.id);
  return issue(store, familyId);
}

/** Новая ссылка родных: прежние отозваны (вопросы по старой ссылке больше не принимаются, присланные остаются). */
export async function reissueKinLink(familyId: string): Promise<string> {
  const store = kinStore();
  await store.revokeLinks(familyId, SCOPE, new Date().toISOString());
  return issue(store, familyId);
}

async function issue(store: KinStore, familyId: string): Promise<string> {
  const id = randomUUID();
  const token = kinLinkToken(id);
  await store.insertLink({ id, family_id: familyId, token_hash: hashToken(token, pepper()), scope: SCOPE });
  const h = tokenHmac(token);
  if (h) await indexTokenHash(h, familyId, familyRegion()); // как личные ссылки: регион семьи по токену
  return token;
}

/** Семья по токену ссылки родных (только действующая ссылка вида ask). Иначе null. */
export async function kinFamilyByToken(token: string | null | undefined): Promise<{ familyId: string; linkId: string } | null> {
  const box = openRegionScope();
  if (!token || !isTokenShape(token)) return null;
  if (regionIndexOn()) setFamilyRegion((await regionForToken(token)) ?? DEFAULT_DATA_REGION, box);
  const row = await kinStore()
    .linkByHash(hashToken(token, pepper()))
    .catch((e) => {
      if (e instanceof KinTableMissing) return null;
      throw e;
    });
  if (!row || row.revoked_at || row.scope !== SCOPE) return null;
  // книга удаляется (S2d) — вопросы больше не принимаем
  if (flag("accounts_v1") && (await deletionScheduledAt(row.family_id).catch(() => null))) return null;
  return { familyId: row.family_id, linkId: row.id };
}

// ---------------- поля ----------------

async function keys() {
  const region = familyRegion();
  if (!filesEncState(process.env, region).active) return null;
  return (await import("../keys/server")).familyKeysFor(region);
}

async function seal(familyId: string, rowId: string, field: KinField, text: string): Promise<string> {
  const k = await keys();
  if (!k) return sealPlain(text);
  const { version, key } = await k.forWrite(familyId);
  try {
    return sealWith(key, version, text, kinAad(familyId, rowId, field));
  } finally {
    key.fill(0);
  }
}

async function open(familyId: string, rowId: string, field: KinField, value: string): Promise<string | null> {
  const v = parseSealed(value);
  if (!v) return null;
  if (v.kind === "plain") return v.text;
  const k = await keys().catch(() => null);
  if (!k) return null; // зашифровано, ключей нет — не показываем (и не роняем страницу)
  try {
    const key = await k.forRead(familyId, v.version);
    try {
      return openWith(key, v.data, kinAad(familyId, rowId, field));
    } finally {
      key.fill(0);
    }
  } catch {
    return null;
  }
}

/** #1774: ротация ключа семьи — вопросы и имена переписать действующей версией. Сколько полей осталось под старой. */
export async function kinRekey(region: string, k: Pick<FamilyKeys, "forWrite" | "forRead">, familyId: string, version: number): Promise<number> {
  const store = kinStore(region);
  let rows: KinQuestionRow[];
  try {
    rows = await store.questions(familyId);
  } catch (e) {
    if (e instanceof KinTableMissing) return 0;
    throw e;
  }
  const sealed = rows.map((r) => ({
    fields: [
      { value: r.question_enc, aad: kinAad(familyId, r.id, "question") },
      { value: r.asker_enc, aad: kinAad(familyId, r.id, "asker") },
    ],
    save: async ([question_enc, asker_enc]: readonly string[]) => void (await store.reseal(familyId, r.id, r, { question_enc: question_enc!, asker_enc: asker_enc! })),
  }));
  return rekeySealed(sealed, familyId, version, k);
}

// ---------------- вопросы ----------------

export interface KinQuestion extends KinAsk {
  status: "active" | "removed";
  answerStoryId: string | null;
  createdAt: string;
  lang: string | null;
}

export type SubmitResult = { ok: true; id: string; verdict: string } | { ok: false; error: KinInputError | "limit" };

/** Вопрос от родных: форма и фильтр (lib/interview/kin.ts), лимит на семью, шифрование. */
export async function submitKinQuestion(
  familyId: string,
  raw: { text?: unknown; name?: unknown; age?: unknown; storytellerId?: unknown; lang?: unknown },
  storytellerIds: readonly string[],
): Promise<SubmitResult> {
  const checked = kinCheckInput(raw);
  if (!checked.ok) return checked;
  const store = kinStore();
  const rows = await store.questions(familyId);
  if (rows.filter((r) => r.status === "active" && !r.answer_story_id).length >= KIN_MAX_ACTIVE) return { ok: false, error: "limit" };
  const id = randomUUID();
  const st = typeof raw.storytellerId === "string" && storytellerIds.includes(raw.storytellerId) ? raw.storytellerId : null;
  const lang = typeof raw.lang === "string" && /^[a-z]{2}$/.test(raw.lang) ? raw.lang : null;
  const verdict = kinVerdict(checked.value.text);
  await store.insertQuestion({
    id,
    family_id: familyId,
    storyteller_id: st,
    question_enc: await seal(familyId, id, "question", checked.value.text),
    asker_enc: await seal(familyId, id, "asker", checked.value.name),
    asker_age: checked.value.age,
    lang,
    verdict,
  });
  return { ok: true, id, verdict };
}

async function decode(familyId: string, r: KinQuestionRow): Promise<KinQuestion | null> {
  const [text, by] = await Promise.all([open(familyId, r.id, "question", r.question_enc), open(familyId, r.id, "asker", r.asker_enc)]);
  if (text === null || by === null) return null;
  return {
    id: r.id,
    text,
    by,
    age: r.asker_age,
    storytellerId: r.storyteller_id,
    verdict: r.verdict,
    status: r.status,
    answerStoryId: r.answer_story_id,
    createdAt: r.created_at,
    lang: r.lang,
  };
}

/** Все вопросы семьи (модерация владельца, глава книги). Нет таблицы (migrate ещё не прошёл) — пусто. */
export async function kinQuestions(familyId: string): Promise<KinQuestion[]> {
  let rows: KinQuestionRow[];
  try {
    rows = await kinStore().questions(familyId);
  } catch (e) {
    if (e instanceof KinTableMissing) return [];
    throw e;
  }
  const out = await Promise.all(rows.map((r) => decode(familyId, r)));
  return out.filter((q): q is KinQuestion => q !== null);
}

/** Вопросы, которые ещё могут прозвучать в интервью: не убраны, без ответа, не отклонены рассказчиком. */
export async function pendingKinAsks(familyId: string, storytellerId: string): Promise<KinAsk[]> {
  return (await kinQuestions(familyId)).filter((q) => q.status === "active" && !q.answerStoryId && q.verdict === "ok" && (!q.storytellerId || q.storytellerId === storytellerId));
}

/** Владелец убрал вопрос (или вернул). */
export async function setKinQuestionStatus(familyId: string, id: string, status: "active" | "removed"): Promise<boolean> {
  return kinStore().setStatus(familyId, id, status, new Date().toISOString());
}

/** Интервью: ответ на вопрос родных (запись) или отказ / пропуск (null — больше не задаём). */
export async function markKinAnswered(familyId: string, id: string, storyId: string | null): Promise<void> {
  const store = kinStore();
  if (storyId) await store.setAnswer(familyId, id, storyId);
  else await store.setVerdict(familyId, id, "declined");
}

/**
 * «Внуки спрашивают» действует для книги: флаг book_editions (в Production выключен) и версия «Полная» (право на заказ
 * book.full / upgrade.*.full — content/editions.ts). Сбой чтения прав — выключено (как до В2a).
 */
export async function kinOn(family: { id: string; labs?: readonly string[] | null; source: FamilySource }): Promise<boolean> {
  if (!flagFor("book_editions", { familyId: family.id, labs: family.labs ?? null, source: family.source })) return false;
  try {
    const [{ editionOf, profileOf }, { serverPayments }] = await Promise.all([import("@/content/editions"), import("@/lib/payments/server")]);
    const edition = editionOf({ entitlements: await serverPayments().store.entitlementsOf(family.id) });
    return profileOf(edition)?.newChapters.includes("grandkids_ask") ?? false;
  } catch {
    return false;
  }
}

/** Кому можно задать вопрос: семья (для флага) и имена рассказчиков — первое слово, без фамилий и годов. */
export async function kinTarget(
  familyId: string,
): Promise<{ family: { id: string; labs: string[] | null; source: FamilySource }; storytellers: { id: string; name: string }[] } | null> {
  const { getFamilyStore } = await import("../access");
  const view = await getFamilyStore().getFamilyById(familyId);
  if (!view) return null;
  return {
    family: { id: view.family.id, labs: view.family.labs ?? null, source: view.family.source },
    storytellers: view.storytellers.map((s) => ({ id: s.id, name: firstName(s.name) })),
  };
}

function firstName(name: string): string {
  return name.trim().split(/\s+/)[0]?.slice(0, 40) ?? "";
}
