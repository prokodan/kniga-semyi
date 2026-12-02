// #465 (контур качества B): экран «Что сделать сейчас» /admin/quality — чистая логика без базы и сети.
//   • пресет ссылки «носитель kk / ko, 10 минут» — какие тексты выдать;
//   • тексты для WhatsApp: приглашение со ссылкой и напоминание (без ссылки — её целиком мы не храним);
//   • карточки находок «было / стало / где» + предупреждение «похоже на реалию» (урок «совхоз → ауыл»);
//   • карточки банка «непонятен оригинал» из отметок носителя.
import { BANK_COMPONENT, diffExcerpt, COMPONENT_RU, COMPONENT_WHERE, EMPTY_FIX, type FindingDraft, type QualityFinding } from "./findings";
import { readMarks } from "./marks";

// ---------------- пресет ссылки ----------------

export interface Preset {
  id: string;
  pair: "ru-kk" | "ru-ko";
  ui: "kk" | "ko";
  minutes: number;
  label: string;
}

/** «Носитель kk, 10 минут»: текст ≈ 2 минуты → 5 текстов. */
export const PRESETS: readonly Preset[] = [
  { id: "kk10", pair: "ru-kk", ui: "kk", minutes: 10, label: "носитель kk · 10 мин" },
  { id: "ko10", pair: "ru-ko", ui: "ko", minutes: 10, label: "носитель ko · 10 мин" },
];
export const presetById = (id: string) => PRESETS.find((p) => p.id === id) ?? null;
export const presetItems = (p: Pick<Preset, "minutes">) => Math.max(2, Math.round(p.minutes / 2));

export interface PresetMaterial {
  id: string;
  origin: string;
  persona: string;
  words: number;
  defect?: string;
  /** Сколько раз этот текст уже выдавали (item_ref в ссылках) */
  shown?: number;
}

/**
 * Какие тексты выдать в пресет: без брака, 100–250 слов, сначала банк (тексты тестовых личностей #425 и сид),
 * реже выдававшиеся, по возможности разные личности.
 */
export function pickPreset<T extends PresetMaterial>(all: readonly T[], n: number): T[] {
  const ok = all.filter((m) => !m.defect && m.words >= 60 && m.words <= 320);
  const sorted = [...ok].sort((a, b) => (a.shown ?? 0) - (b.shown ?? 0) || Number(b.origin === "quality") - Number(a.origin === "quality") || a.words - b.words);
  const out: T[] = [];
  const personas = new Set<string>();
  for (const m of sorted) {
    if (out.length >= n) break;
    if (personas.has(m.persona)) continue;
    personas.add(m.persona);
    out.push(m);
  }
  for (const m of sorted) {
    if (out.length >= n) break;
    if (!out.includes(m)) out.push(m);
  }
  return out;
}

// ---------------- WhatsApp ----------------

const LANG_RU: Record<string, string> = { kk: "казахский", ko: "корейский" };

/** «1 короткая история», «3 короткие истории», «5 коротких историй». */
export function storiesRu(n: number): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return `${n} короткая история`;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return `${n} короткие истории`;
  return `${n} коротких историй`;
}

/** Приглашение носителю: что это, сколько займёт, ссылка. По-русски — так Данил пишет носителям; язык экрана — их. */
export function whatsappInvite(o: { url: string; lang: string; minutes: number; texts: number }): string {
  return [
    "Здравствуйте! Это Данил, «Книга семьи».",
    `Помогите, пожалуйста, проверить перевод на ${LANG_RU[o.lang] ?? o.lang} — ${storiesRu(o.texts)}, около ${o.minutes} минут с телефона.`,
    "Всё просто: абзац верный — «Верно»; ошибка — нажмите на слово и напишите, как правильно. Простую речь рассказчика не украшайте, старые слова (совхоз, трудармия) не меняйте.",
    `Ссылка: ${o.url}`,
    "Можно прерваться — всё сохраняется, вернитесь по той же ссылке. Истории вымышленные. Спасибо большое! 🙏",
  ].join("\n\n");
}

/** Напоминание (ссылку целиком мы не храним — «по той же ссылке»). */
export function whatsappReminder(o: { done: number; total: number; minutesLeft: number }): string {
  const left = Math.max(0, o.total - o.done);
  if (o.total > 0 && left === 0) return "Здравствуйте! Спасибо огромное за проверку перевода «Книги семьи» — всё получили, правки уже разбираем. 🙏";
  return [
    "Здравствуйте! Это Данил, «Книга семьи». Напоминаю про проверку перевода 🙂",
    o.done > 0
      ? `Вы уже проверили ${o.done} из ${o.total} — осталось ${left}, это около ${Math.max(2, o.minutesLeft)} минут.`
      : `Там ${storiesRu(o.total)}, около ${Math.max(2, o.minutesLeft)} минут.`,
    "Продолжить можно по той же ссылке — всё сохранено. Если неудобно, просто напишите, ничего страшного. Спасибо!",
  ].join("\n");
}

// ---------------- карточки находок ----------------

/**
 * Реалии, которые нельзя заменять местными словами (урок 01.12: «совхоз → ауыл» исказило бы факт — совхоз ≠ аул).
 * Находка, где такое слово было в переводе или оригинале и исчезло в правке, — с предупреждением.
 */
const REALIA = /(совхоз|колхоз|трудармия|еңбек|кукси|куксу|국수|콜호스|барак|барақ|саман|целин|похоронк|қара қағаз|депорт|сталин|ссср|ксро|кср)/iu;

export function realiaWarning(f: Pick<QualityFinding, "fix" | "evidence">): string | null {
  const pairs = [{ before: f.fix.wrong, after: f.fix.right, src: f.fix.src }, ...f.evidence.map((e) => ({ before: e.before, after: e.after, src: e.source ?? "" }))];
  for (const p of pairs) {
    const m = (p.before ?? "").match(REALIA) ?? (p.src ?? "").match(REALIA);
    if (m && !REALIA.test(p.after ?? "")) return `Похоже на реалию («${m[0]}»): правка может исказить факт. Совхоз ≠ аул — меняем только если в оригинале другое.`;
  }
  return null;
}

export interface FindingCard {
  id: string;
  pair: string;
  component: QualityFinding["component"];
  where: string;
  summary: string;
  before: string;
  after: string;
  reason: string | null;
  title: string | null;
  reviewer: string;
  count: number;
  severity: QualityFinding["severity"];
  human: boolean;
  warning: string | null;
}

/** Находка → карточка «было / стало / где». human — глоссарий и реалии решает только человек (подпись). */
export function findingCard(f: QualityFinding): FindingCard {
  const e = f.evidence.find((x) => x.kind === "term") ?? f.evidence.find((x) => x.before || x.after);
  const ex = e ? diffExcerpt(e.before, e.after) : { before: f.fix.wrong, after: f.fix.right };
  const reason = e?.note?.match(/причина носителя: ([^·]+)/)?.[1]?.trim() ?? null;
  const warning = realiaWarning(f);
  return {
    id: f.id,
    pair: f.pair,
    component: f.component,
    where: `${COMPONENT_RU[f.component]} → ${COMPONENT_WHERE[f.component]}`,
    summary: f.summary,
    before: ex.before || f.fix.wrong,
    after: ex.after || f.fix.right,
    reason,
    title: e?.title ?? null,
    reviewer: e?.reviewer ?? "",
    count: f.count,
    severity: f.severity,
    human: f.component === "glossary" || Boolean(warning),
    warning,
  };
}

// ---------------- банк: «непонятен оригинал» ----------------

export interface BankCardInput {
  link: { id: string; reviewer_label: string; pair: string };
  item: { id: string; title: string | null; source_text: string; item_ref: string | null; persona: string };
  feedback: { id: string; paragraph: number; terms: unknown; comment: string | null; updated_at: string }[];
}

export interface BankCard {
  item_id: string;
  link_id: string;
  item_ref: string | null;
  pair: string;
  reviewer: string;
  title: string;
  persona: string;
  /** Абзацы оригинала, которые носитель отметил (номер с 1) или весь текст (пропуск «оригинал непонятен») */
  paragraphs: number[];
  whole: boolean;
  excerpt: string;
  comment: string | null;
  feedback_ids: string[];
  at: string;
}

/** #477: отпечаток находки про банк — одна на текст ссылки (review_items.id). */
export const bankFingerprint = (itemId: string) => `bank:${itemId}`;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** #477: находка component = bank из карточки «непонятен оригинал» (без ИИ). feedback_ids — только настоящие uuid отзывов. */
export function bankDraft(c: Pick<BankCard, "item_id" | "link_id" | "pair" | "title"> & { feedback_ids?: readonly string[] }, digestId: string | null = null): FindingDraft {
  const fb = (c.feedback_ids ?? []).filter((x) => UUID_RE.test(x));
  const summary = `Непонятен оригинал: ${c.title.trim() || "текст без названия"}`;
  return {
    feedback_id: fb[0] ?? null,
    feedback_ids: fb,
    item_ids: [c.item_id],
    link_ids: [c.link_id],
    pair: c.pair,
    component: BANK_COMPONENT,
    severity: "minor",
    summary: summary.length > 400 ? `${summary.slice(0, 399)}…` : summary,
    evidence: [],
    fix: { ...EMPTY_FIX },
    fingerprint: bankFingerprint(c.item_id),
    count: 1,
    digest_id: digestId,
  };
}

/** #477: тексты ссылок, по которым находка про банк уже решена («Оставить» / «Текст в архив») — карточку не показываем. */
export function decidedBankItems(findings: readonly Pick<QualityFinding, "component" | "status" | "item_ids">[]): Set<string> {
  return new Set(findings.filter((f) => f.component === BANK_COMPONENT && f.status === "dismissed").flatMap((f) => f.item_ids));
}

/**
 * Отметки «Непонятен оригинал» → карточки про банк (не про перевод). Решённые не показываем: `decided` — тексты с
 * закрытой находкой про банк (#477), kept в отметке — решения, принятые до миграции.
 */
export function bankCards(units: readonly BankCardInput[], decided: ReadonlySet<string> = new Set()): BankCard[] {
  const out: BankCard[] = [];
  for (const u of units) {
    if (decided.has(u.item.id)) continue;
    const marked = u.feedback.filter((f) => {
      const m = readMarks(f.terms, f.paragraph);
      return !m.kept && (m.orig || m.skip === "orig_unclear");
    });
    if (!marked.length) continue;
    const paras = marked.filter((f) => f.paragraph >= 0).map((f) => f.paragraph + 1);
    const src = u.item.source_text.split(/\n+/).map((x) => x.trim()).filter(Boolean);
    const first = paras.length ? (src[paras[0]! - 1] ?? "") : (src[0] ?? "");
    out.push({
      item_id: u.item.id,
      link_id: u.link.id,
      item_ref: u.item.item_ref,
      pair: u.link.pair,
      reviewer: u.link.reviewer_label,
      title: u.item.title ?? "Без названия",
      persona: u.item.persona.replace(/^quality:/, ""),
      paragraphs: paras.sort((a, b) => a - b),
      whole: marked.some((f) => f.paragraph < 0),
      excerpt: first.length > 220 ? `${first.slice(0, 219)}…` : first,
      comment: marked.map((f) => f.comment).find(Boolean) ?? null,
      feedback_ids: marked.map((f) => f.id),
      at: marked.reduce((m, f) => (f.updated_at > m ? f.updated_at : m), ""),
    });
  }
  return out.sort((a, b) => b.at.localeCompare(a.at));
}
