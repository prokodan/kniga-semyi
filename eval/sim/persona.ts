// Загрузка вымышленного рассказчика из eval/personas/<key>.md (формат — eval/personas/kim.md).
// Раздел «Ключевые факты» — эталон для сверки; персонажу (persona_reply) его не отдаём,
// чтобы он рассказывал биографию, а не зачитывал список ответов.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { BookLang } from "@/lib/types";

/** Профили поведения из eval/behaviors.md. */
export const BEHAVIORS = ["one-word", "wanders", "confuses-dates", "koryo-mar", "refuses", "long", "emotional", "multi-topic"] as const;
export type Behavior = (typeof BEHAVIORS)[number];

/**
 * #677 (eval M3): `multi-topic` — профиль симулятора, а не ИИ-персонажа: на вопрос-триггер звучит сценарный монолог
 * (раздел «Сценарные монологи»), на остальные вопросы отвечает persona_reply с профилем `long`. В persona_reply ключ
 * `multi-topic` не уходит (prompts/persona_reply.md его не знает) — уходит `long`.
 */
export const MULTI_TOPIC = "multi-topic" satisfies Behavior;
const profiles = (behavior: string | undefined) => (behavior ?? "").split(",").map((b) => b.trim()).filter(Boolean);
export const isMultiTopic = (behavior: string | undefined) => profiles(behavior).includes(MULTI_TOPIC);
/** Строка behavior для persona_reply: `multi-topic` → `long`; остальные профили — как есть (вход и кэш прежних прогонов не меняются). */
export function replyBehavior(behavior: string | undefined): string | undefined {
  if (!isMultiTopic(behavior)) return behavior;
  return [...new Set(profiles(behavior).map((b) => (b === MULTI_TOPIC ? "long" : b)))].join(", ");
}

/** #677: уровень пункта костяка в золотой разметке монолога. refused — тема отклонена: ни уточнений, ни углублений. */
export type GoldLevel = "full" | "partial" | "refused";
export interface GoldMark {
  /** Вопрос-триггер, чей монолог задевает пункт */
  trigger: string;
  /** Пункт костяка: R1 … G6 */
  item: string;
  level: GoldLevel;
  note?: string;
}

/** Раздел «Золото разметки»: «- roots-01: R1 full, R3 partial (имени нет), H6 refused (…)» → пункты с уровнем. */
export function parseGold(body: string): GoldMark[] {
  const out: GoldMark[] = [];
  for (const line of body.split("\n")) {
    const m = line.match(/^-\s*([a-z0-9-]+):\s*(.+)$/);
    if (!m) continue;
    for (const g of m[2]!.matchAll(/([A-Z]\d+)\s+(full|partial|refused)(?:\s*\(([^)]*)\))?/g)) {
      out.push({ trigger: m[1]!, item: g[1]!, level: g[2] as GoldLevel, ...(g[3] ? { note: g[3].trim() } : {}) });
    }
  }
  return out;
}

export interface Persona {
  key: string;
  /** Первая строка-заголовок без ключа: «Ким Николай Петрович» */
  name: string;
  /** Markdown для persona_reply — без раздела «Ключевые факты» */
  markdown: string;
  defaultBehaviors: string[];
  /** Строки раздела «Ключевые факты (эталон для проверки)» */
  keyFacts: string[];
  /**
   * #231: языки книги из строки «книга: `kk,ru`» (несколько вариантов — «`ru` или `ru,kk`» — берём с большим числом
   * языков, чтобы прогон проверял перевод). Нет строки — undefined: книга как сейчас (ru, ko).
   */
  bookLangs?: BookLang[];
  /**
   * #282: культурные пакеты банка вопросов из строки «пакеты: `general` + `kz`» (как у семьи с флагом culture_packs).
   * Нет строки — undefined: банк V0, как сейчас (kim, pak, tsoi не меняются).
   */
  packs?: string[];
  /** #425: пол рассказчика из строки «Пол: `f`» (подписи сборщика, вопрос про армию) */
  gender?: "f" | "m";
  /** #446: год рождения из строки «Родилась: 1949, …» — окна исторических тем интервью по костяку */
  birthYear?: number;
  /**
   * #446: ответы на новые вопросы банка v2 (раздел «Новые вопросы банка v2»: братья и сёстры, армия, дети, девяностые,
   * внуки) — для eval интервью по костяку. В `script` не входят: eval сборщика (#425) берёт только таблицы документа.
   */
  scriptV2: ScriptedAnswer[];
  /**
   * #446: близкие из раздела «Семья и словарь» («- Ли Анна (омани) — мама, …» → { name: "Ли Анна", role: "мама" }) — что
   * личность ответит на вопрос интервью «…а как её звали?», если в сценарии такого уточнения нет.
   */
  family: { name: string; role: string }[];
  /** #446: «Общие уточнения» — что отвечать на уточнение, которого нет в сценарии (год / кто / где / чувство) */
  generic: { year?: string; who?: string; where?: string; feel?: string };
  /**
   * #425: люди семьи для метрики «Перечень имён» (раздел «Люди (eval сборщика)»): один человек — варианты имени
   * и домашнего обращения. persona_reply раздел не получает (как «Ключевые факты»).
   */
  people: string[][];
  /**
   * #677: сценарные монологи профиля `multi-topic` (раздел «Сценарные монологи»): звучат дословно, без ИИ, в ответ на
   * вопрос-триггер. Нет раздела — []. persona_reply раздел не получает (сказанное персонаж видит в history).
   */
  monologues: ScriptedAnswer[];
  /** #677: золотая разметка монологов (раздел «Золото разметки») — эталон eval; persona_reply не получает. Нет — []. */
  gold: GoldMark[];
  /**
   * #425: ответы из таблицы «Тестовых личностей» (раздел «Ответы по вопросам (сценарий)»): eval сборщика берёт их как
   * готовые истории, без ИИ-персонажа. Нет раздела — [].
   */
  script: ScriptedAnswer[];
}

export interface ScriptedAnswer {
  /** id вопроса банка (у слоя — «<id>-<слой>») */
  questionId: string;
  question: string;
  answer: string;
  followups: { q: string; a: string }[];
  /** Вариант Б трудной темы — отказ */
  refusal?: string;
}

/** Раздел «Ответы по вопросам»: «### <id> · вопрос», «Ответ: …», «- «уточнение» → «ответ»», «Отказ: …». */
export function parseScript(body: string): ScriptedAnswer[] {
  const out: ScriptedAnswer[] = [];
  for (const chunk of body.split(/^### /m).slice(1)) {
    const [head, ...rest] = chunk.split("\n");
    const m = head!.match(/^([a-z0-9-]+)\s*·\s*(.+)$/);
    if (!m) continue;
    const item: ScriptedAnswer = { questionId: m[1]!, question: m[2]!.trim(), answer: "", followups: [] };
    for (const line of rest) {
      const a = line.match(/^Ответ:\s*(.+)$/);
      if (a) item.answer = a[1]!.trim();
      const r = line.match(/^Отказ:\s*(.+)$/);
      if (r) item.refusal = r[1]!.trim();
      const f = line.match(/^-\s*«([^«»]+?)»\s*→\s*«(.+)»\s*$/);
      if (f) item.followups.push({ q: f[1]!.trim(), a: f[2]!.trim() });
    }
    if (item.answer) out.push(item);
  }
  return out;
}

/** Раздел «Семья и словарь»: «- Серік Омаров — муж, инженер…», «- Ли Анна (омани) — мама, 1925–2011» → имя и кем приходится. */
export function parseFamily(body: string): Persona["family"] {
  const out: Persona["family"] = [];
  for (const line of body.split("\n")) {
    const m = line.match(/^-\s*([^—(]+?)\s*(?:\([^)]*\))?\s*—\s*([^,;]+)/);
    if (m) out.push({ name: m[1]!.trim(), role: m[2]!.trim().toLowerCase() });
  }
  return out;
}

/** Раздел «Общие уточнения»: «- Сколько было лет / какой год: «…»», «- Кто был рядом: «…»», «- Где: «…»», «- Что почувствовали: «…»». */
export function parseGeneric(body: string): Persona["generic"] {
  const out: Persona["generic"] = {};
  for (const line of body.split("\n")) {
    const m = line.match(/^-\s*([^:«]+):\s*«(.+)»\s*$/);
    if (!m) continue;
    const head = m[1]!.toLowerCase();
    if (/лет|год/.test(head)) out.year = m[2]!;
    else if (/кто/.test(head)) out.who = m[2]!;
    else if (/где/.test(head)) out.where = m[2]!;
    else if (/чувств/.test(head)) out.feel = m[2]!;
  }
  return out;
}

/** Раздел «Люди»: «- Ахмет Жақсыбекұлы | Ахмет | көке» → [["Ахмет Жақсыбекұлы", "Ахмет", "көке"]]. */
export function parsePeople(body: string): string[][] {
  return body
    .split("\n")
    .filter((l) => /^\s*[-*]\s+/.test(l))
    .map((l) => l.replace(/^\s*[-*]\s+/, "").split("|").map((x) => x.trim()).filter(Boolean))
    .filter((x) => x.length > 0);
}

/** «пакеты: `general` + `kz`» → ["general", "kz"]; в скобках — планы («(позже + `ua`)»), их не берём. */
export function parsePacks(md: string): string[] | undefined {
  const line = md.match(/пакеты:\s*([^·\n]+)/i)?.[1] ?? "";
  const packs = [...line.replace(/\([^)]*\)/g, "").matchAll(/`([a-z0-9_-]+)`/g)].map((m) => m[1]!);
  return packs.length ? [...new Set(packs)] : undefined;
}

/** «книга: `ru` или `ru,kk`» → ["ru", "kk"]; неизвестные языки отбрасываются. */
export function parseBookLangs(md: string): BookLang[] | undefined {
  const line = md.match(/книга:\s*([^·\n]+)/i)?.[1] ?? "";
  const variants = [...line.matchAll(/`([^`]+)`/g)]
    .map((m) => m[1]!.split(",").map((l) => l.trim()).filter((l): l is BookLang => (["ru", "ko", "kk"] as string[]).includes(l)))
    .filter((v) => v.length > 0);
  if (!variants.length) return undefined;
  return variants.reduce((a, b) => (b.length > a.length ? b : a));
}

export const PERSONAS_DIR = path.join(process.cwd(), "eval", "personas");

export function listPersonas(dir = PERSONAS_DIR): string[] {
  return readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => f.replace(/\.md$/, ""))
    .sort();
}

/** Разделы второго уровня: «## Заголовок» → тело до следующего «## ». */
function sections(md: string): { title: string; start: number; end: number }[] {
  const re = /^## (.+)$/gm;
  const found: { title: string; start: number }[] = [];
  for (let m = re.exec(md); m; m = re.exec(md)) found.push({ title: m[1]!.trim(), start: m.index });
  return found.map((s, i) => ({ ...s, end: found[i + 1]?.start ?? md.length }));
}

export function parsePersona(key: string, md: string): Persona {
  const header = md.match(/^# (.+)$/m)?.[1]?.trim() ?? key;
  const name = header.replace(/\s*\([^)]*\)\s*$/, "").trim();

  const profilesLine = md.match(/Профили по умолчанию:\s*(.+)$/m)?.[1] ?? "";
  const defaultBehaviors = [...profilesLine.matchAll(/`([^`]+)`/g)].map((m) => m[1]!.trim());

  const all = sections(md);
  const factsSection = all.find((s) => /^Ключевые факты/i.test(s.title));
  const peopleSection = all.find((s) => /^Люди/i.test(s.title));
  const scriptSection = all.find((s) => /^Ответы по вопросам/i.test(s.title));
  const v2Section = all.find((s) => /^Новые вопросы банка v2/i.test(s.title));
  const genericSection = all.find((s) => /^Общие уточнения/i.test(s.title));
  const familySection = all.find((s) => /^Семья и словарь/i.test(s.title));
  const monologueSection = all.find((s) => /^Сценарные монологи/i.test(s.title));
  const goldSection = all.find((s) => /^Золото разметки/i.test(s.title));
  const keyFacts = factsSection
    ? md
        .slice(factsSection.start, factsSection.end)
        .split("\n")
        .filter((l) => /^\s*[-*]\s+/.test(l))
        .map((l) => l.replace(/^\s*[-*]\s+/, "").trim())
        .filter(Boolean)
    : [];
  // Эталон и служебные разделы eval (#425: «Люди») персонажу не отдаём; markdown прежних персонажей — байт в байт как раньше
  let markdown = md;
  // #677: монологи и золото — тоже служебные (есть только у «говорунов»)
  for (const s of [factsSection, peopleSection, monologueSection, goldSection].filter((x): x is NonNullable<typeof x> => !!x).sort((a, b) => b.start - a.start)) {
    markdown = markdown.slice(0, s.start) + markdown.slice(s.end);
  }
  markdown = markdown.trim();

  const bookLangs = parseBookLangs(md);
  const packs = parsePacks(md);
  const gender = md.match(/^- Пол:\s*`([fm])`/m)?.[1] as "f" | "m" | undefined;
  const people = peopleSection ? parsePeople(md.slice(peopleSection.start, peopleSection.end)) : [];
  const script = scriptSection ? parseScript(md.slice(scriptSection.start, scriptSection.end)) : [];
  const scriptV2 = v2Section ? parseScript(md.slice(v2Section.start, v2Section.end)) : [];
  const birth = md.match(/^- Родил(?:ась|ся):\s*(\d{4})/m)?.[1];
  const generic = genericSection ? parseGeneric(md.slice(genericSection.start, genericSection.end)) : {};
  const family = familySection ? parseFamily(md.slice(familySection.start, familySection.end)) : [];
  const monologues = monologueSection ? parseScript(md.slice(monologueSection.start, monologueSection.end)) : [];
  const gold = goldSection ? parseGold(md.slice(goldSection.start, goldSection.end)) : [];
  return {
    key,
    name,
    markdown,
    defaultBehaviors,
    keyFacts,
    ...(bookLangs ? { bookLangs } : {}),
    ...(packs ? { packs } : {}),
    ...(gender ? { gender } : {}),
    ...(birth ? { birthYear: Number(birth) } : {}),
    people,
    monologues,
    gold,
    script,
    scriptV2,
    family,
    generic,
  };
}

export function loadPersona(key: string, dir = PERSONAS_DIR): Persona {
  if (!/^[a-z0-9-]+$/.test(key)) throw new Error(`Неверный ключ персонажа: ${key}`);
  const known = listPersonas(dir);
  if (!known.includes(key)) throw new Error(`Нет персонажа «${key}». Есть: ${known.join(", ")}`);
  return parsePersona(key, readFileSync(path.join(dir, `${key}.md`), "utf8"));
}

/** Строка behavior для persona_reply: явный профиль или профили персонажа по умолчанию. */
export function resolveBehavior(persona: Persona, override?: string): string | undefined {
  if (override) {
    if (!(BEHAVIORS as readonly string[]).includes(override)) {
      throw new Error(`Неизвестный профиль «${override}». Есть: ${BEHAVIORS.join(", ")}`);
    }
    return override;
  }
  return persona.defaultBehaviors.length > 0 ? persona.defaultBehaviors.join(", ") : undefined;
}
