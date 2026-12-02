// #477 (контур качества B): находки про банк («непонятен оригинал») и решения по ним — в quality_findings
// (component = bank), а не в отметках отзыва. Раньше «Оставить» писало kept в review_feedback.terms — триггер двигал
// updated_at, и quality-digest разбирал текст ещё раз (лишний вызов ИИ). Теперь отзыв не трогаем вовсе.
// Без server-only: тот же код у /admin/quality, /api/cron/quality-digest и тестов.
import { beforeQualityB, type DigestRepo } from "./digest-repo";
import { BANK_COMPONENT, type DecisionVerdict, type FindingDecision, type RawUnit } from "./findings";
import { bankCards, bankDraft, bankFingerprint, decidedBankItems, type BankCard } from "./now";

type Repo = Pick<DigestRepo, "findings" | "insertFindings" | "updateFinding">;

const fingerprintChunks = (xs: string[], n = 100) => Array.from({ length: Math.ceil(xs.length / n) }, (_, i) => xs.slice(i * n, i * n + n));

/**
 * Разбор отзывов: тексты с отметкой «непонятен оригинал» → находки про банк, по одной на текст (без ИИ). Уже записанные
 * (в том числе решённые) не трогаем. База до миграции (проверка схемы не знает bank) — молча ничего не пишем: карточки
 * банка по-прежнему строятся из отметок на лету.
 */
export async function recordBankFindings(repo: Repo, units: readonly RawUnit[], digestId: string | null, log: (line: string) => void = () => undefined): Promise<number> {
  const cards = bankCards(
    units.map((u) => ({
      link: u.link,
      item: { id: u.item.id, title: u.item.title, source_text: u.item.source_text, item_ref: null, persona: u.item.persona },
      feedback: u.feedback.map((f) => ({ id: f.id, paragraph: f.paragraph, terms: f.terms, comment: f.comment, updated_at: f.updated_at })),
    })),
  );
  if (!cards.length) return 0;
  try {
    const known = new Set<string>();
    for (const part of fingerprintChunks(cards.map((c) => bankFingerprint(c.item_id)))) {
      for (const f of await repo.findings({ component: BANK_COMPONENT, fingerprints: part })) known.add(f.fingerprint);
    }
    const drafts = cards.filter((c) => !known.has(bankFingerprint(c.item_id))).map((c) => bankDraft(c, digestId));
    if (!drafts.length) return 0;
    await repo.insertFindings(drafts);
    log(`[quality-digest] банк: «непонятен оригинал» — новых находок ${drafts.length}`);
    return drafts.length;
  } catch (e) {
    if (!beforeQualityB(e as { code?: string; message?: string })) throw e;
    log("[quality-digest] банк: в базе ещё нет миграции #477 — находки про банк не записаны (карточки — из отметок)");
    return 0;
  }
}

export type BankDecisionCard = Pick<BankCard, "item_id"> & Partial<Pick<BankCard, "link_id" | "pair" | "title">>;

/**
 * Решение по карточке банка: «Текст в архив» (accepted) / «Оставить» (rejected) → находка про банк закрыта (dismissed)
 * с решением. Находки ещё нет (разбор не успел) — создаём из карточки. "legacy" — записать не вышло (база до миграции
 * или о карточке известен только текст): вызывающий ставит прежнюю отметку kept в отзыве.
 */
export async function decideBank(repo: Repo, card: BankDecisionCard, verdict: Exclude<DecisionVerdict, "second">, at: string, note?: string): Promise<"finding" | "legacy"> {
  const decision: FindingDecision = { verdict, at, ...(note?.trim() ? { note: note.trim().slice(0, 300) } : {}) };
  try {
    let [f] = await repo.findings({ component: BANK_COMPONENT, fingerprints: [bankFingerprint(card.item_id)] });
    if (!f) {
      if (!card.link_id || !card.pair) return "legacy";
      [f] = await repo.insertFindings([bankDraft({ item_id: card.item_id, link_id: card.link_id, pair: card.pair, title: card.title ?? "" })]);
    }
    if (!f) return "legacy";
    await repo.updateFinding(f.id, { status: "dismissed", decision });
    return "finding";
  } catch (e) {
    if (!beforeQualityB(e as { code?: string; message?: string })) throw e;
    return "legacy";
  }
}

/** Тексты ссылок с решённой находкой про банк — для карточек «Что сделать сейчас». Ошибка чтения — пусто (карточки по отметкам). */
export async function decidedBank(repo: Pick<DigestRepo, "findings">): Promise<Set<string>> {
  return decidedBankItems(await repo.findings({ component: BANK_COMPONENT, statuses: ["dismissed"] }));
}
