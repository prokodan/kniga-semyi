import "server-only";
// Л2e (#1306, флаг review_v2): задания Н2 носителю — «Книга: сравнение», «Нас понимают?», «Живой диалог». Хранилище — то же,
// что у «Проверок» и v2: review_links / review_items / review_feedback через checkStore(). Только вымышленные тексты:
// сборка двумя путями — вымышленный персонаж (демо-заглушка до персонажей eval Л2b-2 на языках), диалог — каталог фраз движка (заглушка до Л2a),
// подсказки «Нас понимают?» — уточняющие вопросы интервью. Токен — только в ссылке; в логах — 8 знаков id ссылки.
import { checkStore } from "@/app/admin/quality/checks/_lib/store";
import type { CheckBundle, CheckLink } from "@/app/admin/quality/checks/_lib/repo";
import type { CheckItemSeed } from "@/app/admin/quality/checks/_lib/materials";
import { TOKEN_RE, hashReviewToken, linkStatus, newReviewToken, reviewerLabel } from "@/app/admin/reviews/_lib/core";
import { rememberRewardContact } from "@/app/admin/languages/_lib/rewards";
import { ai } from "@/lib/ai";
import type { ReviewTaskLang } from "@/lib/types";
import { langOfPair, languageHint, pairOf } from "../v2/core";
import { saveContactFor } from "../v2/store";
import {
  ASR_MAX_SEC,
  N2_ANSWER_KEY,
  blindOrder,
  cmpTag,
  isN2Kind,
  n2Persona,
  parseN2Answer,
  type N2Kind,
} from "./core";
import { COMPARE_LANGS, asrPrompts, assembleTwoWays, dialogScript } from "./fixtures";

export class N2Error extends Error {}

export interface NewN2Task {
  lang: ReviewTaskLang;
  kind: N2Kind;
  /** «Книга: сравнение»: вымышленный персонаж (из песочницы) */
  persona?: string;
  reviewer?: string;
  days?: number;
}

/** Карточки задания. Пусто — нечего проверять (язык без сравнения, пустой каталог). */
export function seedsFor(i: NewN2Task, seed: number): CheckItemSeed[] {
  const base = { source_lang: "ru" as const, target_lang: i.lang as CheckItemSeed["target_lang"], focus_terms: null, item_ref: null };
  if (i.kind === "book_compare") {
    if (!COMPARE_LANGS.includes(i.lang)) return [];
    const two = assembleTwoWays(i.persona ?? "fic-ushtobe-1941", i.lang);
    if (!two) return [];
    const order = blindOrder(seed);
    return [
      {
        ...base,
        position: 0,
        kind: "chapter",
        title: two.title,
        source_text: two.chapters[order[0]],
        model_text: two.chapters[order[1]],
        prompt_version: cmpTag(order),
        persona: n2Persona(`cmp:${two.persona}`),
      },
    ];
  }
  const turns = i.kind === "asr" ? asrPrompts(i.lang) : dialogScript(i.lang, seed);
  return turns.map((t, position) => ({
    ...base,
    position,
    kind: "question" as const,
    title: t.group,
    source_text: t.ru,
    model_text: t.text,
    prompt_version: i.kind,
    persona: n2Persona(t.ref),
  }));
}

export async function createN2Task(i: NewN2Task): Promise<{ token: string; link: CheckLink; cards: number }> {
  const { store } = checkStore();
  const before = (await store.links().catch(() => [] as CheckLink[])).filter((l) => l.kind === i.kind && langOfPair(l.pair) === i.lang).length;
  const seeds = seedsFor(i, before);
  if (!seeds.length) throw new N2Error("Для этого языка пока нечего показать в этом задании.");
  const token = newReviewToken();
  const days = Math.min(90, Math.max(1, Math.round(i.days || 14)));
  const link = await store.createLink(
    {
      token_hash: hashReviewToken(token),
      pair: pairOf(i.lang) as CheckLink["pair"],
      kind: i.kind,
      criteria: [],
      ui_lang: i.lang,
      reviewer_label: reviewerLabel(i.reviewer?.trim() || "носитель") ?? "Н.",
      items_set: `n2:${i.kind}:${seeds.length}`,
      expires_at: new Date(Date.now() + days * 86_400_000).toISOString(),
    },
    seeds,
  );
  return { token, link, cards: seeds.length };
}

// ---------------- админка: все задания Н2 ----------------

export interface N2Row {
  bundle: CheckBundle;
  lang: ReviewTaskLang;
  kind: N2Kind;
}

export async function n2Rows(): Promise<N2Row[]> {
  const { store } = checkStore();
  const links = (await store.links()).filter((l) => isN2Kind(l.kind) && langOfPair(l.pair));
  return Promise.all(links.map(async (l) => ({ bundle: await store.bundle(l), lang: langOfPair(l.pair)!, kind: l.kind as N2Kind })));
}

// ---------------- страница носителя ----------------

export type OpenN2 =
  | { status: "none" }
  | { status: "expired" | "revoked"; lang: ReviewTaskLang }
  | { status: "active"; lang: ReviewTaskLang; kind: N2Kind; bundle: CheckBundle };

export async function openN2Task(token: string): Promise<OpenN2> {
  if (!TOKEN_RE.test(token)) return { status: "none" };
  let link: CheckLink | null;
  try {
    link = await checkStore().store.findByHash(hashReviewToken(token));
  } catch {
    return { status: "none" };
  }
  if (!link || !isN2Kind(link.kind)) return { status: "none" };
  const lang = langOfPair(link.pair);
  if (!lang) return { status: "none" };
  const st = linkStatus(link);
  if (st !== "active") return { status: st, lang };
  return { status: "active", lang, kind: link.kind, bundle: await checkStore().store.bundle(link) };
}

async function active(token: string): Promise<Extract<OpenN2, { status: "active" }>> {
  const t = await openN2Task(token);
  if (t.status !== "active") throw new N2Error(t.status === "none" ? "missing" : t.status);
  return t;
}

export async function saveN2Answer(token: string, body: unknown): Promise<void> {
  const t = await active(token);
  const { itemId, answer } = parseN2Answer(t.kind, body);
  if (!t.bundle.items.some((i) => i.id === itemId)) throw new N2Error("item_not_found");
  const ok = await checkStore().store.saveFeedback(t.bundle.link.id, {
    item_id: itemId,
    paragraph: -1,
    edited_text: null,
    ratings: {},
    comment: null,
    skipped: false,
    terms: { [N2_ANSWER_KEY]: answer } as never,
  });
  if (!ok) throw new N2Error("item_not_found");
}

export async function completeN2(token: string): Promise<void> {
  const t = await active(token);
  await checkStore().store.complete(t.bundle.link.id);
}

/** Почта для благодарности и награды — как у v2 (review_contacts, шифртекст) + до награды (rewards.ts). */
export async function saveN2Contact(token: string, email: string): Promise<{ ok: boolean }> {
  const t = await active(token);
  const r = await saveContactFor(t.bundle.link.id, email);
  if (r.ok) await rememberRewardContact(t.bundle.link.id, email).catch(() => undefined);
  return r;
}

const ASR_MAX_B64 = 600_000; // ≈ 30 с opus 32 кбит/с

/** «Нас понимают?»: ответ голосом → текст (шаг transcribe через роутер). Без согласия запись не принимаем. */
export async function n2Transcribe(
  token: string,
  input: { audioBase64: string; mimeType: string; durationSec: number; consent: boolean },
): Promise<string> {
  const t = await active(token);
  if (t.kind !== "asr") throw new N2Error("kind");
  if (input.consent !== true) throw new N2Error("consent");
  if (!input.audioBase64 || input.audioBase64.length > ASR_MAX_B64) throw new N2Error("audio");
  if (!/^audio\/[\w.+-]+(;.*)?$/.test(input.mimeType)) throw new N2Error("audio");
  const out = await ai.run("transcribe", {
    audioBase64: input.audioBase64,
    mimeType: input.mimeType,
    durationSec: Math.min(ASR_MAX_SEC, Math.max(0.5, Number(input.durationSec) || 1)),
    languageHint: languageHint(t.lang),
  });
  return (out.text ?? "").replace(/\s+/g, " ").trim().slice(0, 600);
}
