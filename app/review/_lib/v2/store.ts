import "server-only";
// Л1e (#1273, флаг review_v2): задания проверки носителями v2 — создание (админка), страница носителя, ответы, контрольные,
// надёжность. Хранилище — то же, что у «Проверок» (#353): review_links / review_items / review_feedback через checkStore()
// (Supabase / SQL / память). Токен — только в ссылке; в базе — sha256; в логах — 8 знаков id ссылки, почта — HMAC.
import { checkStore } from "@/app/admin/quality/checks/_lib/store";
import { loadMaterials } from "@/app/admin/quality/checks/_lib/store";
import type { CheckBundle, CheckItem, CheckLink } from "@/app/admin/quality/checks/_lib/repo";
import type { CheckItemSeed } from "@/app/admin/quality/checks/_lib/materials";
import { digestRepo } from "@/app/admin/quality/findings/_lib/store";
import { TOKEN_RE, hashReviewToken, linkStatus, newReviewToken, reviewerLabel } from "@/app/admin/reviews/_lib/core";
import { rememberRewardContact } from "@/app/admin/languages/_lib/rewards";
import { ai } from "@/lib/ai";
import { parseAuthEnv } from "@/lib/auth/config";
import { emailHmac, isEmail, normalizeEmail } from "@/lib/auth/core";
import { encryptField } from "@/lib/auth/crypto";
import { REVIEW_TASK_SIZES, type ReviewPair, type ReviewTaskLang, type ReviewTaskSize, type ReviewTaskType } from "@/lib/types";
import { FINDING_COMPONENTS, type QualityFinding } from "@/lib/quality/findings";
import {
  ANSWER_KEY,
  CARD_KIND,
  bookFixControls,
  controlOf,
  controlTag,
  isV2Kind,
  itemsSetOf,
  langOfPair,
  languageHint,
  pairOf,
  parseAnswer,
  personaOf,
  pickCards,
  readAnswer,
  refOfPersona,
  reliability,
  type CatalogCard,
  type Checked,
  type ControlCard,
  type Reliability,
} from "./core";
import { seedControls } from "./controls";
import { phraseCards, uiCards } from "./materials";
import { nativeBookCards } from "./native-book";

/** Находка про перевод (глоссарий, промпт, проверки, имена, маршрут), а не про банк или фразы интерфейса. */
const isTranslationComponent = (c: string) => (FINDING_COMPONENTS as readonly string[]).includes(c);

export class TaskError extends Error {}

// ---------------- каталог ----------------

/**
 * Книга: kk и ko — материал «Проверок» (банк качества или наборы eval / демо) с русским оригиналом, брак банка не выдаём;
 * en, uk, tr — главы вымышленных eval-персонажей на языке рассказа (родной текст, без перевода; native-book.ts); ru — нет.
 */
async function bookCards(lang: ReviewTaskLang): Promise<CatalogCard[]> {
  if (lang === "en" || lang === "uk" || lang === "tr") return nativeBookCards(lang);
  if (lang !== "ko" && lang !== "kk") return [];
  const { materials } = await loadMaterials(`ru-${lang}` as ReviewPair);
  return materials
    .filter((m) => !m.defect && m.seed.source_text.trim() && m.seed.model_text.trim())
    .map((m) => ({
      ref: `book:${m.id}`,
      kind: "chapter" as const,
      group: m.title ?? m.originLabel,
      source: m.seed.source_text,
      text: m.seed.model_text,
      itemRef: m.seed.item_ref,
    }));
}

export async function catalogFor(lang: ReviewTaskLang, type: ReviewTaskType): Promise<CatalogCard[]> {
  if (type === "phrases") return phraseCards(lang);
  if (type === "ui") return uiCards(lang);
  return bookCards(lang);
}

// ---------------- история: кто что уже проверил ----------------

export interface TaskRow {
  bundle: CheckBundle;
  lang: ReviewTaskLang;
  type: ReviewTaskType;
  reliability: Reliability;
}

/** Все задания v2 (новые сверху) с карточками и ответами. Старые ссылки #232 / #353 сюда не входят. */
export async function taskRows(): Promise<TaskRow[]> {
  const { store } = checkStore();
  const links = (await store.links()).filter((l) => isV2Kind(l.kind) && langOfPair(l.pair));
  return Promise.all(
    links.map(async (l) => {
      const bundle = await store.bundle(l);
      return {
        bundle,
        lang: langOfPair(l.pair)!,
        type: l.kind as ReviewTaskType,
        reliability: linkReliability(bundle),
      };
    }),
  );
}

export function linkReliability(b: Pick<CheckBundle, "items" | "feedback">): Reliability {
  const results = b.items.flatMap((i) => {
    const expect = controlOf(i.prompt_version);
    if (!expect) return [];
    const f = b.feedback.find((x) => x.item_id === i.id && x.paragraph === -1);
    return [
      {
        expect,
        answer: f ? readAnswer(f.terms) : null,
        skipped: Boolean(f?.skipped),
      },
    ];
  });
  return reliability(results);
}

/** Последняя проверка каждой карточки языка и типа (без контрольных и пропусков): какой текст видели и когда. */
function checkedMap(rows: readonly TaskRow[]): Map<string, Checked> {
  const out = new Map<string, Checked>();
  for (const r of rows)
    for (const i of r.bundle.items) {
      const ref = refOfPersona(i.persona);
      if (!ref || controlOf(i.prompt_version)) continue;
      const f = r.bundle.feedback.find((x) => x.item_id === i.id && x.paragraph === -1);
      if (!f || f.skipped || !readAnswer(f.terms)) continue;
      const was = out.get(ref);
      if (!was || was.at < f.updated_at) out.set(ref, { text: i.model_text, at: f.updated_at });
    }
  return out;
}

const COMPONENT_OF: Readonly<Record<ReviewTaskType, string>> = {
  phrases: "phrase_text",
  ui: "ui_string",
  book: "",
};

/**
 * Контрольные карточки — известный ответ:
 *   • из принятых правок (находки phrase_text / ui_string в статусе accepted / proposed): показываем старый неверный
 *     текст (ждём ✏️ или ❓), а если правка уже в каталоге (текст = правильный) — правильный (ждём 👍);
 *   • согласие: карточку ≥ 2 надёжных носителя отметили 👍, ✏️ не было, текст с тех пор не менялся (ждём 👍).
 * Книга (Л4c, #1287) — абзац с известной принятой правкой перевода по словам (bookFixControls) и согласие носителей.
 * ТР4: и стартовые (controls.ts) — у нового языка без правок и сессий надёжность иначе не посчитать.
 */
async function controlsFor(
  lang: ReviewTaskLang,
  type: ReviewTaskType,
  catalog: readonly CatalogCard[],
  rows: readonly TaskRow[],
): Promise<ControlCard[]> {
  const byRef = new Map(catalog.map((c) => [c.ref, c]));
  const out: ControlCard[] = [];
  const seen = new Set<string>();
  let accepted: QualityFinding[] = [];
  try {
    accepted = await digestRepo().repo.findings({
      pair: pairOf(lang),
      statuses: ["accepted", "proposed"],
      ...(type === "book" ? {} : { component: COMPONENT_OF[type] as QualityFinding["component"] }),
    });
  } catch {
    /* миграция находок ещё не прошла — контрольные только по согласию */
  }
  // Л4c (#1287): «Книга» — абзац с известной принятой правкой перевода (по словам; находки перевода, не банка и не фраз)
  if (type === "book") {
    const fixes = accepted.filter((f) => isTranslationComponent(f.component)).flatMap((f) => (f.fix.wrong && f.fix.right ? [{ wrong: f.fix.wrong, right: f.fix.right }] : []));
    for (const c of bookFixControls(catalog, fixes)) {
      out.push(c);
      seen.add(c.ref);
    }
    accepted = [];
  }
  for (const f of accepted) {
    const card = byRef.get(f.fix.src);
    if (!card || seen.has(card.ref)) continue;
    const norm = (s: string) => s.replace(/\s+/g, " ").trim();
    if (f.fix.wrong && norm(f.fix.wrong) !== norm(card.text)) {
      out.push({ ...card, text: f.fix.wrong, expect: "fix" });
      seen.add(card.ref);
    } else if (f.fix.right && norm(f.fix.right) === norm(card.text)) {
      out.push({ ...card, expect: "ok" });
      seen.add(card.ref);
    }
  }
  // согласие надёжных носителей
  const votes = new Map<string, { ok: Set<string>; fix: boolean; text: string }>();
  for (const r of rows) {
    if (r.reliability.low) continue;
    for (const i of r.bundle.items) {
      const ref = refOfPersona(i.persona);
      if (!ref || controlOf(i.prompt_version)) continue;
      const a = readAnswer(r.bundle.feedback.find((x) => x.item_id === i.id && x.paragraph === -1)?.terms);
      if (!a) continue;
      const v = votes.get(ref) ?? {
        ok: new Set<string>(),
        fix: false,
        text: i.model_text,
      };
      if (a.v === "ok" && i.model_text === v.text) v.ok.add(r.bundle.link.id);
      else v.fix = true;
      votes.set(ref, v);
    }
  }
  for (const [ref, v] of votes) {
    const card = byRef.get(ref);
    if (!card || seen.has(ref) || v.fix || v.ok.size < 2 || card.text !== v.text) continue;
    out.push({ ...card, expect: "ok" });
    seen.add(ref);
  }
  // ТР4: стартовые контрольные языка (вымышленные фразы с намеренной ошибкой) — последними: точные из правок и согласия первее
  for (const c of seedControls(lang, type, rows.length)) {
    if (seen.has(c.ref)) continue;
    out.push(c);
    seen.add(c.ref);
  }
  return out;
}

// ---------------- создание задания ----------------

export interface NewTask {
  lang: ReviewTaskLang;
  type: ReviewTaskType;
  size: ReviewTaskSize;
  /** Имя проверяющего — храним только инициалы; пусто — «носитель» */
  reviewer?: string;
  days?: number;
  /** Ключ повтора (#2051): такая ссылка уже есть — вернуть её, вторую не создавать */
  token?: string | null;
}

export async function createTask(input: NewTask): Promise<{
  token: string;
  link: CheckLink;
  cards: number;
  controls: number;
}> {
  const { store } = checkStore();
  const token = input.token ?? newReviewToken();
  const same = input.token ? await store.findByHash(hashReviewToken(token)) : null;
  if (same) {
    const { items } = await store.bundle(same);
    return { token, link: same, cards: items.length, controls: items.filter((i) => controlOf(i.prompt_version)).length };
  }
  const catalog = await catalogFor(input.lang, input.type);
  if (!catalog.length) throw new TaskError("Для этого языка пока нечего проверять в этом типе — выберите другой тип или язык.");
  const rows = (await taskRows().catch(() => [] as TaskRow[])).filter((r) => r.lang === input.lang && r.type === input.type);
  const controls = await controlsFor(input.lang, input.type, catalog, rows);
  const picked = pickCards(catalog, checkedMap(rows), controls, input.size, rows.length * REVIEW_TASK_SIZES[input.size]);
  const label = reviewerLabel(input.reviewer?.trim() || "носитель") ?? "Н.";
  const days = Math.min(90, Math.max(1, Math.round(input.days || 14)));
  const seeds: CheckItemSeed[] = picked.map(({ card, control }, position) => ({
    position,
    kind: CARD_KIND[input.type],
    source_lang: "ru",
    target_lang: input.lang as CheckItemSeed["target_lang"],
    title: card.group,
    source_text: card.source || card.text,
    model_text: card.text,
    prompt_version: control ? controlTag(control) : "review_v2",
    persona: personaOf(card.ref),
    focus_terms: null,
    item_ref: card.itemRef ?? null,
  }));
  const link = await store.createLink(
    {
      token_hash: hashReviewToken(token),
      pair: pairOf(input.lang) as CheckLink["pair"],
      kind: input.type,
      criteria: [],
      ui_lang: input.lang,
      reviewer_label: label,
      items_set: itemsSetOf(input.size, seeds.length),
      expires_at: new Date(Date.now() + days * 86_400_000).toISOString(),
    },
    seeds,
  );
  return {
    token,
    link,
    cards: seeds.length,
    controls: picked.filter((p) => p.control).length,
  };
}

// ---------------- страница носителя ----------------

export type OpenTask =
  | { status: "none" }
  | { status: "missing" }
  | { status: "expired" | "revoked"; lang: ReviewTaskLang }
  | {
      status: "active";
      lang: ReviewTaskLang;
      type: ReviewTaskType;
      bundle: CheckBundle;
    };

/** none — ссылка не v2 (старая #232 / #353 или нет такой): страница показывает её как раньше. */
export async function openTask(token: string): Promise<OpenTask> {
  if (!TOKEN_RE.test(token)) return { status: "none" };
  const { store } = checkStore();
  let link: CheckLink | null;
  try {
    link = await store.findByHash(hashReviewToken(token));
  } catch {
    return { status: "none" };
  }
  if (!link || !isV2Kind(link.kind)) return { status: "none" };
  const lang = langOfPair(link.pair);
  if (!lang) return { status: "missing" };
  const st = linkStatus(link);
  if (st !== "active") return { status: st, lang };
  return {
    status: "active",
    lang,
    type: link.kind,
    bundle: await store.bundle(link),
  };
}

async function activeTask(token: string): Promise<Extract<OpenTask, { status: "active" }>> {
  const t = await openTask(token);
  if (t.status !== "active") throw new TaskError(t.status === "none" ? "missing" : t.status);
  return t;
}

const short = (id: string) => id.slice(0, 8);

export async function saveAnswer(token: string, body: unknown): Promise<{ ok: true }> {
  const t = await activeTask(token);
  const { itemId, skipped, answer } = parseAnswer(body);
  const item = t.bundle.items.find((i) => i.id === itemId);
  if (!item) throw new TaskError("item_not_found");
  const saved = await checkStore().store.saveFeedback(t.bundle.link.id, {
    item_id: itemId,
    paragraph: -1,
    edited_text: null,
    ratings: {},
    comment: null,
    skipped,
    terms: (answer ? { [ANSWER_KEY]: answer } : {}) as never,
  });
  if (!saved) throw new TaskError("item_not_found");
  return { ok: true };
}

export async function completeTask(token: string): Promise<{ linkId: string }> {
  const t = await activeTask(token);
  await checkStore().store.complete(t.bundle.link.id);
  return { linkId: t.bundle.link.id };
}

/** Почта носителя — только зашифрованной (как почта аккаунтов); нет ключей окружения — не сохраняем. В лог — HMAC. */
export async function saveContact(token: string, email: string): Promise<{ ok: boolean }> {
  const t = await activeTask(token);
  const r = await saveContactFor(t.bundle.link.id, email);
  // Л2e (#1306): до награды за принятую сессию — тоже шифртекстом (rewards.ts); стирается после письма с кодом
  if (r.ok) await rememberRewardContact(t.bundle.link.id, email).catch(() => undefined);
  return r;
}

/** Общая часть для v2 и Н2 (Л2e): ссылка уже проверена вызывающим. */
export async function saveContactFor(linkId: string, email: string): Promise<{ ok: boolean }> {
  const addr = normalizeEmail(email);
  if (!isEmail(addr)) throw new TaskError("email");
  const env = parseAuthEnv({
    AUTH_PEPPER: process.env.AUTH_PEPPER,
    ACCOUNT_KEY: process.env.ACCOUNT_KEY,
  });
  if (!env.ok) {
    console.warn(`[review-v2] ссылка ${short(linkId)}: почту не сохранили — нет ${env.missing.join(", ")}`);
    return { ok: false };
  }
  const h = emailHmac(env.keys.pepper, addr);
  await checkStore().store.saveContact(linkId, encryptField(env.keys.key, addr, `review-email:${h}`), h);
  console.log(`[review-v2] ссылка ${short(linkId)}: почта сохранена (hmac ${h.slice(0, 12)})`);
  return { ok: true };
}

function phraseItem(t: Extract<OpenTask, { status: "active" }>, itemId: string): CheckItem {
  const item = t.bundle.items.find((i) => i.id === itemId);
  if (!item || item.kind !== "phrase") throw new TaskError("item_not_found");
  return item;
}

/**
 * ▶ голос фразы — только студийная библиотека (как на экране записи). Живого синтеза здесь нет: он стоит денег, а
 * проверяем то, что слышат семьи. Нет клипа — null (кнопка «Голоса пока нет»).
 */
export async function phraseAudio(token: string, itemId: string): Promise<string[] | null> {
  const t = await activeTask(token);
  const item = phraseItem(t, itemId);
  const { libraryKeySet } = await import("@/lib/voice/library-texts");
  const { normalizeText, textKey } = await import("@/lib/voice/text");
  if (!libraryKeySet().has(textKey(normalizeText(item.model_text)))) return null;
  try {
    // Л4c (#1287): только готовые клипы (libraryLinks), а не planSpeech: тот на неготовом дубле запускал живой синтез
    const { libraryLinks } = await import("@/lib/voice/synth");
    const { segmentText } = await import("@/lib/voice/text");
    const keys = libraryKeySet();
    const parts = segmentText(item.model_text, (k) => keys.has(k));
    const links = await libraryLinks([item.model_text]);
    const urls = parts.map((p) => (p.kind === "library" ? links.find((l) => l.text === p.text)?.url : undefined));
    return urls.length && urls.every(Boolean) ? (urls as string[]) : null;
  } catch (e) {
    console.warn(`[review-v2] ссылка ${short(t.bundle.link.id)}: голос недоступен — ${e instanceof Error ? e.message : e}`);
    return null;
  }
}

export const DICTATE_MAX_SEC = 45;
const DICTATE_MAX_B64 = 900_000; // ≈ 45 с opus 32 кбит/с; тело server action — до 1 МБ

/** Надиктованная правка → текст (шаг ИИ transcribe через роутер). Носитель потом может текст поправить. */
export async function dictate(token: string, input: { audioBase64: string; mimeType: string; durationSec: number }): Promise<string> {
  const t = await activeTask(token);
  if (!input.audioBase64 || input.audioBase64.length > DICTATE_MAX_B64) throw new TaskError("audio");
  if (!/^audio\/[\w.+-]+(;.*)?$/.test(input.mimeType)) throw new TaskError("audio");
  const durationSec = Math.min(DICTATE_MAX_SEC, Math.max(0.5, Number(input.durationSec) || 1));
  const out = await ai.run("transcribe", {
    audioBase64: input.audioBase64,
    mimeType: input.mimeType,
    durationSec,
    languageHint: languageHint(t.lang),
  });
  return (out.text ?? "").replace(/\s+/g, " ").trim().slice(0, 600);
}
