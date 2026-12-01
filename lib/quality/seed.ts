// #352: сид банка проверок и версия промптов прогона. Читает файлы репозитория (fs) — только скрипты и тесты,
// не страницы: eval/quality/seed.<пара>.json (личности и тексты, черновик — Claude продукта) и eval/personas/*.md
// (существующие eval-персонажи → source=seed).
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { listPersonas, parsePersona, PERSONAS_DIR, type ScriptedAnswer } from "@/eval/sim/persona";
import { checkBankText, birthYearOf } from "./bank-check";
import { cleanFocus, cleanTags, seedUuid } from "./core";
import { familyDictionary } from "./hints";
import type { NewPersona, NewText } from "./repo";
import { isQualityPair, PAIR_PACK, type QualityPair } from "./types";

export interface SeedPersona {
  key: string;
  /** eval-персонаж (eval/personas/<eval>.md) — имя, биография и манера речи оттуда */
  eval?: string;
  name?: string;
  pack?: string;
  bio?: string;
  speech_style?: string;
  tags?: string[];
}

export interface SeedText {
  key: string;
  persona: string;
  event: string;
  nuance_tags: string[];
  focus_terms: string[];
  text: string;
}

export interface SeedFile {
  pair: QualityPair;
  personas: SeedPersona[];
  texts: SeedText[];
}

export const SEED_DIR = path.join(process.cwd(), "eval", "quality");

export function loadSeedFiles(dir = SEED_DIR): SeedFile[] {
  return readdirSync(dir)
    .filter((f) => /^seed\.[a-z]{2}-[a-z]{2}\.json$/.test(f))
    .sort()
    .map((f) => {
      const s = JSON.parse(readFileSync(path.join(dir, f), "utf8")) as SeedFile;
      if (!isQualityPair(s.pair)) throw new Error(`${f}: неизвестная пара ${String(s.pair)}`);
      return s;
    });
}

/** Раздел «## Манера речи» markdown персонажа — для карточки в админке. */
function mannerOf(md: string): string {
  const part = md.split(/^## /m).find((s) => s.startsWith("Манера речи"));
  return part ? part.replace(/^Манера речи\s*/, "").trim() : "";
}

/** Строки сида для базы: детерминированные id и seed_key — повторный сид ничего не дублирует. */
export function seedRows(files: SeedFile[], personasDir?: string): { personas: NewPersona[]; texts: NewText[] } {
  const evalKeys = new Set(listPersonas(personasDir));
  const personas: NewPersona[] = [];
  const texts: NewText[] = [];
  for (const f of files) {
    const ids = new Map<string, string>();
    for (const p of f.personas) {
      const seed_key = p.eval ? `eval:${p.eval}:${f.pair}` : `seed:${f.pair}:${p.key}`;
      const id = seedUuid(seed_key);
      ids.set(p.key, id);
      if (p.eval) {
        if (!evalKeys.has(p.eval)) throw new Error(`${f.pair}: нет eval-персонажа ${p.eval}`);
        const md = readFileSync(path.join(personasDir ?? path.join(process.cwd(), "eval", "personas"), `${p.eval}.md`), "utf8");
        const parsed = parsePersona(p.eval, md);
        personas.push({
          id,
          seed_key,
          pair: f.pair,
          pack: p.pack ?? (parsed.packs?.filter((x) => x !== "general").join("+") || PAIR_PACK[f.pair]),
          name: parsed.name,
          // markdown персонажа без «Ключевых фактов» — как его видит persona_reply в eval
          bio: parsed.markdown,
          speech_style: mannerOf(parsed.markdown),
          tags: cleanTags(p.tags ?? []),
          source: "seed",
          status: "active",
        });
        continue;
      }
      if (!p.name || !p.bio || !p.speech_style) throw new Error(`${f.pair}: у личности ${p.key} нет имени, биографии или манеры речи`);
      personas.push({
        id,
        seed_key,
        pair: f.pair,
        pack: p.pack ?? PAIR_PACK[f.pair],
        name: p.name,
        bio: p.bio,
        speech_style: p.speech_style,
        tags: cleanTags(p.tags ?? []),
        source: "seed",
        status: "active",
      });
    }
    for (const t of f.texts) {
      const persona_id = ids.get(t.persona);
      if (!persona_id) throw new Error(`${f.pair}: текст ${t.key} — нет личности ${t.persona}`);
      texts.push({
        id: seedUuid(`seed:${f.pair}:text:${t.key}`),
        seed_key: `seed:${f.pair}:text:${t.key}`,
        pair: f.pair,
        persona_id,
        event: t.event,
        text_src: t.text,
        nuance_tags: cleanTags(t.nuance_tags),
        focus_terms: cleanFocus(t.focus_terms, t.text),
        source: "seed",
        status: "active",
      });
    }
  }
  // #465: одна и та же eval-личность может прийти из seed.<пара>.json и из прогона #425 — без повторов по id
  const uniqP = [...new Map(personas.map((p) => [p.id, p])).values()];
  const uniqT = [...new Map(texts.map((t) => [t.id, t])).values()];
  return { personas: uniqP, texts: uniqT };
}

// ---------------- #465: тексты банка из прогона тестовых личностей eval (#425) ----------------

/** Тестовые личности #425 и пары, на которых их ответы идут в банк (по языкам книги; Николай — только ru, годится обеим). */
export const EVAL_425: Readonly<Record<string, readonly QualityPair[]>> = {
  saule: ["ru-kk"],
  oksana: ["ru-kk"],
  lyudmila: ["ru-ko"],
  nikolai: ["ru-kk", "ru-ko"],
};

const TAG_RE: readonly [string, RegExp][] = [
  ["kinship", /(мам|апа|апам|көке|пап|отец|отц|бабуш|әже|дед|ата\b|брат|сестр|сіңл|інім|омани|аппади|хальмони|муж|жена|сын|доч)/iu],
  ["grandkids", /(внук|внуч|немере|дети мои|вы, мои)/iu],
  ["dates", /\d|(сорок|пятьдесят|шестьдесят|семьдесят|восемьдесят|девяност)\p{L}* (?:\p{L}+ )?год/iu],
  ["soviet", /(колхоз|совхоз|фронт|войн|трударм|похоронк|қара қағаз|целин|пионер|комсомол|ссср|депорт|переселил)/iu],
  ["dialect", /[әіңғүұқөһ]|омани|аппади|кукси|чальтоги|хальмони|бабуся|мамо|тато/iu],
  ["emotions", /(плак|слёз|слез|радост|страшн|страх|скуча|горе|счастл|боял|обид|тепло внутри|стыдно)/iu],
  ["names", /(Үштөбе|Уштобе|Талдық|Алматы|Алма-Ат|Караганд|Ташкент|Владивосток|Балқаш|Астан)/u],
];
const tagsOf = (t: string) => TAG_RE.filter(([, re]) => re.test(t)).map(([k]) => k);

const wordsOf = (s: string) => s.split(/\s+/).filter(Boolean).length;
/** Ответ + ответы на уточнения — одним монологом, как рассказчик говорит в записи. */
const monologue = (a: ScriptedAnswer) => [a.answer, ...a.followups.map((f) => f.a)].map((x) => x.trim().replace(/([^.!?…])$/, "$1.")).join(" ");

/**
 * Ответы личности по разделам (roots, childhood, …) → тексты 100–250 слов: подряд идущие ответы одного раздела
 * склеиваются, пока не наберётся ≥ 100 слов. Брак (lib/quality/bank-check.ts) в банк не идёт.
 */
export function evalTextsOf(key: string, md: string): SeedText[] {
  const p = parsePersona(key, md);
  const birth = birthYearOf(md);
  const dict = familyDictionary(md).map(([w]) => w);
  const out: SeedText[] = [];
  const groups: ScriptedAnswer[][] = [];
  for (const a of p.script) {
    const chapter = a.questionId.split("-")[0];
    const cur = groups.at(-1);
    const curWords = cur ? cur.reduce((n, x) => n + wordsOf(monologue(x)), 0) : 0;
    const sameChapter = cur && cur[0]!.questionId.split("-")[0] === chapter;
    if (cur && sameChapter && curWords < 100 && curWords + wordsOf(monologue(a)) <= 250) cur.push(a);
    else groups.push([a]);
  }
  for (const g of groups) {
    const text = g.map(monologue).join("\n\n");
    if (checkBankText(text, { birthYear: birth }).length) continue;
    const first = g[0]!;
    out.push({
      key: `eval425-${key}-${first.questionId}`,
      persona: key,
      event: first.question.slice(0, 200),
      nuance_tags: tagsOf(text),
      focus_terms: cleanFocus(dict, text),
      text,
    });
  }
  return out;
}

/** Сид-файлы из тестовых личностей #425 (по одному на пару) — добавляются к eval/quality/seed.<пара>.json. */
export function evalSeedFiles(dir = PERSONAS_DIR): SeedFile[] {
  const byPair = new Map<QualityPair, SeedFile>();
  const known = new Set(listPersonas(dir));
  for (const [key, pairs] of Object.entries(EVAL_425)) {
    if (!known.has(key)) continue;
    const md = readFileSync(path.join(dir, `${key}.md`), "utf8");
    for (const pair of pairs) {
      const texts = evalTextsOf(key, md);
      if (!texts.length) continue;
      const f = byPair.get(pair) ?? { pair, personas: [], texts: [] };
      f.personas.push({ key, eval: key, tags: ["kinship", "dialect"] });
      f.texts.push(...texts);
      byPair.set(pair, f);
    }
  }
  return [...byPair.values()];
}

/** Версия промптов прогона: sha256 (12 символов) каждого файла prompts/* — к чему относится оценка. */
export function promptVersions(root = process.cwd()): Record<string, string> {
  const dir = path.join(root, "prompts");
  const out: Record<string, string> = {};
  for (const f of readdirSync(dir).sort()) {
    if (!f.endsWith(".md")) continue;
    out[f] = createHash("sha256").update(readFileSync(path.join(dir, f), "utf8")).digest("hex").slice(0, 12);
  }
  return out;
}
