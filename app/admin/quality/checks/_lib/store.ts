import "server-only";
// #353: точки входа «Проверок» и /review 2.0 для страниц и API. Токен — только в ответе на создание и в адресе
// ссылки; в базе — sha256 (как #232), в логах — только id ссылки.
import { adminQuality, checkStoreOrNull } from "@/lib/db/admin";
import type { ReviewPair } from "@/lib/types";
import { TOKEN_RE, hashReviewToken, linkStatus, newReviewToken, pairLangs, reviewerLabel } from "@/app/admin/reviews/_lib/core";
import { CRITERIA, nuanceTags, type CheckKind, type FocusTerm, type UiLang } from "./core";
import { REVIEW_RULES_KK } from "@/eval/kk-check";
import { REVIEW_RULES_KO } from "@/eval/kr-check";
import { checkBankText, birthYearOf, bankIssuesLine } from "@/lib/quality/bank-check";
import { KK_YOU_RISK, familyDictionary, riskTerms, withFamilyHints, type HintPair } from "@/lib/quality/hints";
import { focusFor, pickItems, setMaterials, type Material } from "./materials";
import { MemoryCheckStore, type CheckBundle, type CheckLink, type CheckStore } from "./repo";
import { isV2Kind } from "@/app/review/_lib/v2/core";
import { isN2Kind } from "@/app/review/_lib/n2/core";

type G = { __checkMemory?: MemoryCheckStore };

export function checkStore(): { store: CheckStore; memory: boolean } {
  const db = checkStoreOrNull();
  if (db) return { store: db, memory: false };
  const g = globalThis as G;
  g.__checkMemory ??= new MemoryCheckStore();
  return { store: g.__checkMemory, memory: true };
}

export class CheckLinkError extends Error {}

// ---------------- материал: банк Q1 (quality_items), пока его нет — наборы репозитория ----------------

function asFocus(v: unknown, text: string, to: string, risks: readonly HintPair[] = [], family: readonly HintPair[] = []): FocusTerm[] {
  if (Array.isArray(v)) {
    const out = v
      .map((x): FocusTerm | null => (typeof x === "string" ? { term: x } : x && typeof x === "object" && typeof (x as FocusTerm).term === "string" ? { term: (x as FocusTerm).term, hint: (x as FocusTerm).hint } : null))
      .filter((x): x is FocusTerm => Boolean(x?.term && text.includes(x.term)));
    if (out.length) return withFamilyHints(out.slice(0, 8), family);
  }
  return focusFor(text, to, risks, family);
}

/**
 * #465: известные риски пары для режима «слова» — открытые находки (в т. ч. «спросить второго носителя»: как перевела
 * модель) и правила проверки kk-check / kr-check; у ru → kk ещё «сіздер или сендер?».
 */
async function pairRisks(pair: ReviewPair): Promise<HintPair[]> {
  const { to } = pairLangs(pair);
  const rules = to === "kk" ? REVIEW_RULES_KK : to === "ko" ? REVIEW_RULES_KO : [];
  let findings: { fix?: { wrong?: string; right?: string } | null; summary?: string }[] = [];
  const db = adminQuality();
  if (db) findings = await db.pairFindings(pair, 200).catch(() => []);
  return [...riskTerms(findings, rules), ...(to === "kk" ? KK_YOU_RISK : [])];
}

/**
 * Материал из банка Q1 (#352, миграция 20261128190000: quality_items ← quality_runs ← quality_texts / quality_personas).
 * Только шаг translate, самый свежий прогон каждой личности / текста. focus_terms банка — слова ОРИГИНАЛА ({src}),
 * поэтому фокус-слова перевода ищем сами. Таблицы нет / пусто → null, и форма берёт наборы репозитория.
 */
async function qualityMaterials(pair: ReviewPair): Promise<Material[] | null> {
  const db = adminQuality();
  if (!db) return null;
  const { from, to } = pairLangs(pair);
  const rows = await db.materialItems(from, to, 400).catch(() => null);
  if (!rows?.length) return null;
  // теги и имя личности — по возможности (если схема Q1 другая — без них)
  const runs = new Map<string, { kind: string; ref_id: string; commit_sha?: string }>();
  const texts = new Map<string, { event?: string; nuance_tags?: string[]; persona_id?: string }>();
  const personas = new Map<string, string>();
  const bios = new Map<string, string>();
  const risks = await pairRisks(pair).catch(() => [] as HintPair[]);
  try {
    const runIds = [...new Set(rows.map((r) => r.run_id).filter((x): x is string => Boolean(x)))];
    if (runIds.length) {
      for (const r of await db.runsByIds(runIds)) runs.set(r.id, r);
      const textIds = [...runs.values()].filter((r) => r.kind === "text").map((r) => r.ref_id);
      if (textIds.length) {
        for (const t of await db.textsByIds(textIds)) texts.set(t.id, t);
      }
      const personaIds = [
        ...new Set([...runs.values()].filter((r) => r.kind === "persona").map((r) => r.ref_id).concat([...texts.values()].map((t) => t.persona_id ?? "").filter(Boolean))),
      ];
      if (personaIds.length) {
        for (const p of await db.personasByIds(personaIds)) {
          personas.set(p.id, p.name);
          bios.set(p.id, p.bio ?? "");
        }
      }
    }
  } catch {
    /* без тегов */
  }
  // один и тот же текст / личность прогоняли несколько раз — берём свежий прогон (строки уже новые сверху)
  const seen = new Set<string>();
  const fresh = rows.filter((r) => {
    const run = r.run_id ? runs.get(r.run_id) : undefined;
    const k = run ? `${run.kind}:${run.ref_id}:${r.position}` : r.id;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  return fresh.map((r): Material => {
    const run = r.run_id ? runs.get(r.run_id) : undefined;
    const text = run?.kind === "text" ? texts.get(run.ref_id) : undefined;
    const personaId = run?.kind === "persona" ? run.ref_id : (text?.persona_id ?? "");
    const persona = personas.get(personaId) ?? "примеры";
    // #465: подсказки к словам — из словаря этой семьи / личности; риски пары — в режим «слова»
    const bio = bios.get(personaId) ?? "";
    const focus = asFocus(r.focus_terms, r.out_text, to, risks, familyDictionary(bio));
    // #465: проверка текста банка до показа носителю (брак не выдаём; прогоны личностей — целые главы, не проверяем)
    const issues = run?.kind === "text" ? checkBankText(r.src_text, { birthYear: birthYearOf(bio) }) : [];
    // #366: у текста банка заголовок — его event (старые прогоны ru → kk писали в title корейский title_ko)
    const title = text?.event || r.title || null;
    const tags = text?.nuance_tags?.length ? text.nuance_tags : nuanceTags(r.src_text);
    return {
      id: `quality:${r.id}`,
      pair,
      origin: "quality",
      originLabel: run?.kind === "persona" ? "примеры · прогон личности" : "примеры · текст",
      title,
      persona,
      tags: [...tags, `персонаж: ${persona}`],
      focusTerms: focus,
      words: r.src_text.split(/\s+/).filter(Boolean).length,
      ...(issues.length ? { defect: bankIssuesLine(issues) } : {}),
      ...(run?.kind === "text" ? { textId: run.ref_id } : {}),
      seed: {
        kind: "chapter",
        source_lang: from,
        target_lang: to,
        title,
        source_text: r.src_text,
        model_text: r.out_text,
        prompt_version: run?.commit_sha ? `quality ${run.commit_sha.slice(0, 7)}` : "quality",
        persona: `quality:${persona}`,
        focus_terms: focus.length ? focus : null,
        item_ref: r.id,
      },
    };
  });
}

export async function loadMaterials(pair: ReviewPair): Promise<{ materials: Material[]; source: "quality" | "sets" }> {
  const q = await qualityMaterials(pair).catch(() => null);
  if (q?.length) return { materials: q, source: "quality" };
  return { materials: setMaterials(pair), source: "sets" };
}

// ---------------- ссылки ----------------

export async function createCheckLink(input: {
  pair: ReviewPair;
  kind: CheckKind;
  uiLang: UiLang;
  reviewer: string;
  days: number;
  ids: string[];
  /** #366: фокус-слова, поправленные руками (id материала → «слово, слово, …») */
  terms?: ReadonlyMap<string, string>;
  /** Ключ повтора (#2051): такая ссылка уже есть — вернуть её, вторую не создавать */
  token?: string | null;
}): Promise<{ token: string; link: CheckLink; items: number }> {
  const { materials, source } = await loadMaterials(input.pair);
  const items = pickItems(materials, input.ids, input.kind, input.terms);
  if (!items.length) {
    throw new CheckLinkError(input.kind === "terms" ? "Отметьте хотя бы один текст, где есть 3 и больше выделенных слов." : "Отметьте хотя бы один текст.");
  }
  const label = reviewerLabel(input.reviewer);
  if (!label) throw new CheckLinkError("Укажите имя проверяющего — сохраним только инициалы.");
  const days = Math.min(90, Math.max(1, Math.round(input.days || 14)));
  const token = input.token ?? newReviewToken();
  const { store } = checkStore();
  const same = input.token ? await store.findByHash(hashReviewToken(token)) : null;
  if (same) return { token, link: same, items: (await store.bundle(same)).items.length };
  const link = await store.createLink(
    {
      token_hash: hashReviewToken(token),
      pair: input.pair,
      kind: input.kind,
      criteria: [...CRITERIA],
      ui_lang: input.uiLang,
      reviewer_label: label,
      items_set: `pick:${source}:${items.length}`,
      expires_at: new Date(Date.now() + days * 86_400_000).toISOString(),
    },
    items,
  );
  return { token, link, items: items.length };
}

export type OpenCheck =
  | { status: "missing" }
  /** старая ссылка #232 (kind = null) или миграция #353 ещё не прошла — страница показывает её как раньше */
  | { status: "legacy" }
  | { status: "expired" | "revoked"; link: CheckLink }
  | { status: "active"; link: CheckLink; bundle: CheckBundle };

export async function openCheck(token: string): Promise<OpenCheck> {
  if (!TOKEN_RE.test(token)) return { status: "missing" };
  const { store, memory } = checkStore();
  let link: CheckLink | null;
  try {
    link = await store.findByHash(hashReviewToken(token));
  } catch {
    return { status: "legacy" }; // нет столбцов kind / criteria — старая схема
  }
  if (!link) return { status: memory ? "legacy" : "missing" };
  if (!link.kind) return { status: "legacy" };
  // Л1e: задание v2 (kind = phrases | ui | book) — своя страница и свои действия (app/review/_lib/v2), не «Проверки»
  if (isV2Kind(link.kind)) return { status: "missing" };
  // Л2e: задания Н2 (book_compare | asr | dialog) — своя страница (app/review/_lib/n2)
  if (isN2Kind(link.kind)) return { status: "missing" };
  const status = linkStatus(link);
  if (status !== "active") return { status, link };
  return { status, link, bundle: await store.bundle(link) };
}
