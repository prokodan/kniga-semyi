// Р1в (#1688, флаг kin_phrases): составное родство — «дочь брата» → племянница, «внук брата» → внучатый племянник,
// «брат жены» → брат супруга — на всех языках рассказа и в обоих порядках слов («әкемнің інісі», «брата жена»).
// Прежний parseKin (./kinship.ts) берёт первое слово родства и не смотрит, чей это родственник: «дочь брата» — дочь.
// Чистая функция без ИИ. Не поняли — "unclear": в прямую родню не ставим, семья уточнит («Ещё в рассказах» на древе).
import type { TreeGender } from "@/lib/types";
import { labelFor } from "./labels";
import {
  CYR, CYR_MODS, CYR_POSSESSIVE, CYR_VAGUE, EN, EN_VAGUE, KK, KK_PAIRS, KK_VAGUE, KO, KO_VAGUE, TR, TR_VAGUE, type Word,
} from "./kin-lexicon";
import { KO_PARTICLE, parseKin, plainName, type Kin, type KinRole, type KinSide, type KinStep } from "./kinship";

export interface KinPhraseCtx {
  /** Как зовут самого человека: «жена Виктория» — это имя, «жена Виктора» — чья жена */
  self?: string | null;
  /** Кто рассказывает: «брат Анны» в книге Анны — её брат */
  narrator?: string | null;
  /** Другие люди семьи: «жена Виктора» — жена человека, которого мы знаем. Спрашиваем, только когда в тексте есть чужое имя */
  people?: () => readonly { id: string; name: string }[];
  /** Текст — имя человека («бабушка Аня»), а не родство: одно незнакомое прежнему разбору слово роднёй не делаем */
  value?: boolean;
}

/** kin — кем приходится рассказчику (или человеку of); unclear — слово родства есть, но кто это, не ясно; null — не родство. */
export type KinPhrase = { kin: Kin; of?: string } | "unclear" | null;

const ROLE_OF: Record<string, KinRole> = {
  P: "parent", C: "child", S: "spouse", B: "sibling", PP: "grandparent", CC: "grandchild", PPP: "greatgrandparent",
  PB: "auntuncle", BC: "nephew", PBC: "cousin", SP: "parentInLaw", CS: "childInLaw",
};
/** Пути, у которых одно значение. «Мать внуков», «сын мужа», «брат брата» сюда не входят: это может быть и другой человек. */
const CLEAR_PATH = /^(?:P{1,4}|P{1,3}BC{0,2}S?|PS|BC{0,3}S?|C{1,3}S?|CSP|S|SP{1,3}|SP{0,2}BC{0,2}S?)$/;

const readSteps = (s: string): KinStep[] =>
  [...s.matchAll(/([PCSB])([mfx])/g)].map((m) => ({ k: m[1] as KinStep["k"], g: m[2] === "x" ? null : (m[2] as TreeGender) }));
const pathOf = (steps: readonly KinStep[]) => steps.map((x) => x.k).join("");

interface Found {
  steps: KinStep[];
  /** Слово родства одно: значение — как у прежнего разбора */
  single: boolean;
  of?: string;
}
/** Чей это родственник по линии: «по маме», «со стороны мужа». */
interface Line {
  side: KinSide | null;
  spouse: TreeGender | null;
  text: string;
}

function toKin({ steps: raw, single }: Found, line: Line, text: string): Kin | "unclear" {
  let steps = raw;
  if (line.spouse) steps = steps[0]?.k === "S" ? steps : [{ k: "S", g: line.spouse }, ...steps];
  const path = pathOf(steps);
  if (!CLEAR_PATH.test(path)) return "unclear";
  if (line.side && steps.length > 1 && steps[0]!.k === "P" && !steps[0]!.g) steps = [{ ...steps[0]!, g: line.side === "mother" ? "f" : "m" }, ...steps.slice(1)];
  const last = steps.at(-1)!;
  const role = ROLE_OF[path] ?? "far";
  const first = steps[0]!;
  const side: KinSide | null = steps.length > 1 && first.k === "P" && first.g ? (first.g === "f" ? "mother" : "father") : null;
  // одно знакомое слово («дед по маме», «жена») — ровно как раньше
  if (single && !line.spouse) {
    const old = parseKin(text);
    if (old && old.role === role) return { ...old, side: old.side ?? line.side ?? side };
  }
  const gen = steps.reduce((n, x) => n + (x.k === "P" ? -1 : x.k === "C" ? 1 : 0), 0);
  const ru = role === "far" ? labelFor(path, last.g, null)!.ru : plainName(role, last.g);
  return { role, gender: last.g, side, gen, ru, path, ...(steps.length > 1 ? { steps } : {}) };
}

// ---------------- слова ----------------

const low = (s: string) => s.toLowerCase().replace(/i\u0307/g, "i").replace(/ё/g, "е");
const isUpper = (w: string) => /^\p{Lu}/u.test(w);
const wordsOf = (s: string) => s.match(/[\p{L}\p{M}'\d]+/gu) ?? [];
/** Имя без падежа: «Виктора» = «Виктор», «Марии» = «Мария»; «Виктория» — другое. */
const nameStem = (w: string) => low(w).replace(/(?:ого|его|ой|ей|[аяыиіьйуюеоє])$/u, "");
const sameName = (a: string, b: string) => nameStem(a).length > 1 && nameStem(a) === nameStem(b);

type Whose = { of?: string } | "unclear" | "self";

/** «Жена Виктора»: чьё это имя в тексте — самого человека, рассказчика, другого известного человека. */
function whose(names: string[], ctx: KinPhraseCtx, declined: (w: string) => boolean): Whose {
  const mine = names.every((n) => wordsOf(ctx.self ?? "").some((w) => sameName(w, n)));
  const hits = (ctx.people?.() ?? []).filter((p) => {
    const own = wordsOf(p.name);
    if (!names.every((n) => own.some((w) => sameName(w, n)))) return false;
    // имя в именительном падеже — подпись самого человека («брат Виктор»), а не «чей»; корейские имена не склоняются — нужны два слова
    return names.some((n) => !own.some((w) => low(w) === low(n)) || declined(n)) || names.length > 1;
  });
  if (mine) return hits.length ? "unclear" : "self";
  if (ctx.narrator && names.every((n) => wordsOf(ctx.narrator!).some((w) => sameName(w, n)))) return {};
  if (new Set(hits.map((p) => p.id)).size === 1) return { of: hits[0]!.id };
  if (hits.length) return "unclear";
  return names.some(declined) ? "unclear" : "self";
}

// ---------------- русский, украинский, корё мар ----------------

const CYR_STOP = new Set("который которая которого которой которые что кто где когда как с со из в во на под для от до за о об про при через без после перед чтобы якщо який яка які що хто де коли з зі із від у від".split(" "));
const CYR_FILL = new Set(
  ("мой моя мое мои моего моей моих моему наш наша наше наши нашего нашей наших свой своя своего своей своих его ее их ее самого самой самый мій моя моє мої мого моєї моїх наша нашого нашої його її їх їхній їхня " +
    "рассказчика рассказчицы рассказчик рассказчица героя героини автора говорящего говорящей оповідача оповідачки оповідач оповідачка семьи семейства сім'ї ныне уже тоже также там тогда был была " +
    "старша молодша рідна найстарша найменша середня перша третя покійна близнец близнецы близняшка").split(" "),
);
const NARRATOR_WORDS = new Set("рассказчика рассказчицы героя героини автора говорящего говорящей оповідача оповідачки".split(" "));
const CYR_ADJ = /(?:ый|ий|ой|ая|яя|ое|ее|ого|его|ей|ою|ые|ие|ых|их|ым|им|ої|ій|ьої)$/u;
const CYR_COUNT = /^(?:дво|тро|четвер|пятер|шестер|семер|восьмер|двух|трех|четырех|пяти|шести|семи|восьми|всех|чужих|других|чотирьох|двох|трьох|\d)/u;
/** «муж учительницы», «сын соседки» — чей-то чужой; «мама учительница», «брат шахтёр» — занятие самого человека. */
function foreignOwner(w: string, head: TreeGender | null): boolean {
  if (/[ыиі]$/u.test(w)) return !/ли$/u.test(w);
  if (!/[ая]$/u.test(w) || /л[ао]сь$|ла$/u.test(w)) return false;
  if (/(?:ака|яка|ника|чика|щика|ика)$/u.test(w)) return true;
  return head !== "f" || !/(?:ица|ка|ша|иня|ня|ья|иця)$/u.test(w);
}

interface CyrItem {
  word: Word[];
  /** мамин …, двоюродный …, уже применено */
  pre: KinStep[];
  text: string;
  names: string[];
  count: boolean;
}

function kkForm(w: string, stem: string): "gen" | "head" | "mine" | "bare" | null {
  if (!w.startsWith(stem)) return null;
  const tail = w.slice(stem.length);
  if (!tail) return "bare";
  if (/^(?:[ыі]?м(?:[ыі]з)?)?[ндт][ыі]ң$/u.test(tail) || /^с?[ыі]н[ыі]ң$/u.test(tail)) return "gen";
  if (/^с?[ыі]$/u.test(tail)) return "head";
  return /^[ыі]?м(?:[ыі]з)?$/u.test(tail) ? "mine" : null;
}

interface ChainItem {
  steps: string;
  form: "gen" | "head" | "mine" | "bare";
}

/** Казахское слово родства: «әкемнің», «нағашы ағам»; n — сколько слов занято. */
function kkWord(words: string[], i: number): (ChainItem & { n: number }) | "vague" | null {
  const w = words[i]!.replace(/^нагашы$/u, "нағашы");
  const pair = KK_PAIRS[w];
  const next = words[i + 1];
  if (pair && next) {
    for (const [stem, steps] of Object.entries(pair)) {
      const form = kkForm(next, stem);
      if (form) return { steps, form, n: 2 };
    }
  }
  if (w === "нағашы" || w === "қайын") return "vague";
  // «апа» в этой книге — мама (#416), а «апасы» (чья-то) — и мама, и старшая сестра
  const apa = kkForm(w, "апа");
  if (apa === "head") return "vague";
  if (apa === "gen" || apa === "mine") return { steps: "Pf", form: apa, n: 1 };
  if (/^жолдасы(?:м|)(?:н[ыі]ң)?$/u.test(w)) return { steps: "Sx", form: /ң$/u.test(w) ? "gen" : /м$/u.test(w) ? "mine" : "head", n: 1 };
  for (const [stem, steps] of KK) {
    const form = kkForm(w, stem);
    if (form) return { steps, form, n: 1 };
  }
  return KK_VAGUE.test(w) ? "vague" : null;
}

const KK_FILL = new Set("үлкен кіші ең кенже туған тұңғыш жалғыз екінші бірінші үшінші марқұм менің біздің оның өз сүйікті".split(" "));
const EN_FILL = new Set("my our his her their the a an older elder younger little big late dear beloved only eldest oldest youngest middle second first third twin great own".split(" "));
const TR_FILL = new Set("benim bizim onun büyük küçük en ortanca rahmetli merhum öz tek ilk ikinci bir".split(" "));
const KO_FILL = new Set("내 제 우리 나의 저의 저희 큰 작은 막내 맏 첫째 둘째 셋째 넷째 돌아가신 친 그의 그녀의".split(" "));

/** Цепочка «чей → кто» слева направо (kk, tr, ko, en до «of»): все, кроме последнего, — в родительном. */
function chain(items: ChainItem[]): KinStep[] | "unclear" {
  if (!items.length) return "unclear";
  if (items.slice(0, -1).some((x) => x.form !== "gen") || (items.length > 1 && items.at(-1)!.form === "gen")) return "unclear";
  const steps = items.flatMap((x) => readSteps(x.steps));
  return childrensParent(items.map((x) => x.steps)) ? readSteps(items.at(-1)!.steps.replace("P", "S")) : steps;
}
/** #416: «отец (моих) детей», «балаларымның әкесі» — муж, а не чей-то отец. */
const childrensParent = (parts: string[]) => parts.length === 2 && parts[0] === "Cx" && /^P[mf]$/.test(parts[1]!);

type Read = Found | "unclear" | null;

function readKk(raw: string[], ctx: KinPhraseCtx): Read {
  const words = raw.map(low);
  const items: ChainItem[] = [];
  let of: string | undefined;
  let gap = false;
  for (let i = 0; i < words.length; i++) {
    const w = words[i]!;
    const k = kkWord(words, i);
    if (k === "vague") return "unclear";
    if (k) {
      if (gap && items.some((x) => x.form === "gen")) return "unclear";
      items.push(k);
      i += k.n - 1;
      gap = false;
      continue;
    }
    const g = /^(.+?)[ндт][ыі]ң$/u.exec(raw[i]!);
    if (!items.length && g && isUpper(raw[i]!) && !KK_FILL.has(w)) {
      const who = whose([g[1]!], ctx, () => true);
      if (who === "unclear" || who === "self") return "unclear";
      of = who.of;
      continue;
    }
    if (!KK_FILL.has(w) && !isUpper(raw[i]!)) {
      if (items.at(-1)?.form === "gen") return "unclear"; // «әкемнің досы» — друг, а не отец
      gap = true;
    }
  }
  if (!items.length) return null;
  if (items.at(-1)!.form === "gen") return "unclear";
  const steps = chain(items);
  return steps === "unclear" ? steps : { steps, single: items.length === 1, ...(of ? { of } : {}) };
}

function readCyr(raw: string[], ctx: KinPhraseCtx, start: boolean): Read {
  const words = raw.map(low);
  // казахские окончания («інісі», «әкемнің») — казахский порядок
  const kk = words.map((_, i) => kkWord(words, i));
  if (kk.some((k) => k === "vague" || (k && (k.form === "gen" || k.form === "head" || k.n === 2)))) {
    const kkUsed = new Set(kk.flatMap((k, i) => (k && k !== "vague" ? [i, i + k.n - 1] : k ? [i] : [])));
    if (words.some((w, i) => !kkUsed.has(i) && CYR.has(w))) return "unclear";
    return readKk(raw, ctx);
  }

  const items: CyrItem[] = [];
  let pre: KinStep[] = [];
  let mod: Readonly<Record<string, string>> | null = null;
  let foreign = false; // до слова родства — другое слово: «друг брата», «учительница дочери»
  const owner: string[] = [];
  let count = false;
  let after = false; // после слова родства — занятие: «отец шахтёр …»
  let cut = -1;
  const head = (): TreeGender | null => readSteps(items[0]!.word[0]!.steps).at(-1)!.g;

  for (let i = 0; i < words.length; i++) {
    const w = words[i]!;
    if (w === "у" && !items.length) continue; // «у брата дочь»
    if (CYR_STOP.has(w) && (w === raw[i] || !i)) {
      cut = i;
      break;
    }
    if (CYR_VAGUE.test(w)) return "unclear";
    const m = CYR_MODS.find(([re]) => re.test(w));
    if (m) {
      mod = m[1];
      continue;
    }
    const k = kk[i];
    const known = CYR.get(w) ?? (k && k !== "vague" ? [{ steps: k.steps, n: true, g: true }] : undefined);
    const poss = !known && CYR_POSSESSIVE.find(([stem]) => w.startsWith(stem) && /^(?:|а|о|ы|и|і|ой|ого|ым|их|ых|у|ої|ому)$/u.test(w.slice(stem.length)));
    if (poss) {
      if (mod) return "unclear";
      pre = [...pre, ...readSteps(poss[1])];
      continue;
    }
    if (known) {
      if (after) return "unclear";
      let word = known;
      if (mod) {
        word = [];
        for (const x of known) {
          const to = mod[pathOf(readSteps(x.steps))];
          if (!to) return "unclear";
          word.push({ ...x, steps: to + (/([mfx])$/.exec(x.steps)?.[1] ?? "x") });
        }
      }
      items.push({ word, pre, text: w, names: [], count });
      pre = [];
      mod = null;
      count = false;
      continue;
    }
    if (NARRATOR_WORDS.has(w)) {
      if (items.length && !foreign) continue;
      foreign = foreign || !items.length;
      continue;
    }
    if (CYR_COUNT.test(w)) {
      if (/^\d/.test(w) && items.length) {
        cut = i;
        break;
      }
      count = true;
      continue;
    }
    if (CYR_FILL.has(w) || (w === "друга" && words[i + 1] === "дружина")) continue;
    if (isUpper(raw[i]!) && !(start && i === 0) && !/^\p{Lu}{2,}$/u.test(raw[i]!)) {
      const last = items.at(-1);
      if (last && !last.word.some((x) => x.n)) last.names.push(raw[i]!); // «жена брата Коли» — имя брата
      else owner.push(raw[i]!);
      continue;
    }
    if (isUpper(raw[i]!) && ctx.self && wordsOf(ctx.self).some((x) => sameName(x, raw[i]!))) continue; // «Аня, сестра»
    if (CYR_ADJ.test(w)) continue;
    if (!items.length) {
      foreign = true;
      continue;
    }
    if (after) continue;
    if (foreignOwner(w, head())) return "unclear";
    after = true;
  }
  const tail = cut >= 0 ? words.slice(cut) : [];
  if (!items.length) {
    // «знакомство с мужем» — муж; «друг из семьи мужа» — не поняли кто
    const kin = tail.filter((w) => CYR.has(w));
    if (!kin.length) return pre.length || mod ? "unclear" : null;
    if (kin.length === 1 && (kin[0] === "мужем" || kin[0] === "женой")) return { steps: readSteps(CYR.get(kin[0]!)![0]!.steps), single: true };
    return "unclear";
  }
  if (foreign || mod || pre.length) return "unclear";
  if (tail.some((w) => /^брак/u.test(w)) && tail.some((w) => CYR.has(w))) return "unclear"; // «дочь от первого брака мужа»

  let who: Whose = "self";
  if (owner.length) {
    who = whose(owner, ctx, (n) => (ctx.value ? /(?:[ыиі]|ого|ой)$/u.test(n) : /(?:[аяыиі]|ого|ой)$/u.test(n)));
    if (who === "unclear") return "unclear";
  }
  const of = who === "self" ? undefined : who.of;

  if (items.length === 1) {
    const it = items[0]!;
    const w = it.word.find((x) => x.n) ?? it.word[0]!;
    return { steps: [...it.pre, ...readSteps(w.steps)], single: !it.pre.length, ...(of ? { of } : {}) };
  }

  // главное слово одно, остальные отвечают на «чей»: после него — от ближнего к дальнему, перед ним — не больше одного
  const reads = new Map<string, KinStep[]>();
  items.forEach((h, at) => {
    for (const hw of h.word.filter((x) => x.n)) {
      const rest = items.filter((_, i) => i !== at);
      if (!rest.every((x) => x.word.some((y) => y.g))) continue;
      const before = items.slice(0, at);
      const behind = items.slice(at + 1);
      if (before.length > 1 || (before.length && behind.length) || h.pre.length) continue;
      if (at > 0 && before[0]!.word.some((y) => y.n && y.g) && before[0]!.names.length) continue;
      const owners = before.length ? before : [...behind].reverse();
      const parts = owners.map((x) => ({ x, steps: x.word.find((y) => y.g)!.steps }));
      if (!owners.some((x) => x.count) && !parts[0]!.x.pre.length && childrensParent([...parts.map((p) => p.steps), hw.steps])) {
        reads.set("S", readSteps(hw.steps.replace("P", "S")));
        continue;
      }
      if (owners.some((x) => x.count)) continue;
      const steps = [
        ...parts.flatMap(({ x, steps: s }) => {
          const own = readSteps(s);
          if (x.names.length) own[own.length - 1] = { ...own.at(-1)!, name: x.names.join(" ") };
          return [...x.pre, ...own];
        }),
        ...readSteps(hw.steps),
      ];
      reads.set(JSON.stringify(steps), steps);
    }
  });
  // «онуки сестри»: формы совпадают, но «сёстры внучки» — не родство из одного пути; остаётся одно прочтение
  const fit = reads.size > 1 ? [...reads.values()].filter((x) => CLEAR_PATH.test(pathOf(x))) : [...reads.values()];
  if (fit.length !== 1) return "unclear";
  const steps = fit[0]!;
  // «сын сестры Виктора»: Виктор — не сестра; кто он — не ясно
  if (steps.some((x) => x.name && x.g === "f" && /[^аяыиіьй][ая]$/u.test(low(x.name)) && !/(?:ха|ка)$/u.test(low(x.name)))) return "unclear";
  return { steps, single: false, ...(of ? { of } : {}) };
}

/** «по маме», «по материнской линии», «со стороны отца», «с маминой стороны» → линия; из текста вырезаем. */
function cyrLine(text: string): Line | "unclear" {
  const re =
    /(?:^|\s)(?:(?:по|со|з|за)\s+(?:линии|стороны|боку|лінії)\s+(?:моей\s+|моего\s+|моєї\s+|мого\s+|его\s+|ее\s+)?(\p{L}+)|(?:по|со?|з|за)\s+(\p{L}+)\s+(?:линии|стороны|стороне|лінією|лінії|боку)|по\s+(\p{L}+))(?=$|\s)/giu;
  const line: Line = { side: null, spouse: null, text };
  for (const m of text.matchAll(re)) {
    const w = low(m[1] ?? m[2] ?? m[3] ?? "");
    const set = /^(?:мам|матер|материн|омани)/u.test(w) ? "mother" : /^(?:пап|отц|отцов|батьк|татов|тат[аоу])/u.test(w) ? "father" : /^(?:муж|супругу$|супруга$|чолові)/u.test(w) ? "m" : /^(?:жен|супруг|дружин)/u.test(w) ? "f" : null;
    if (!set) {
      if (m[3]) continue; // «по имени», «по профессии»
      return "unclear"; // «со стороны брата»
    }
    if (set === "mother" || set === "father") line.side = set;
    else line.spouse = set;
    line.text = line.text.replace(m[0], " ");
  }
  return line;
}

// ---------------- английский ----------------

const EN_STOP = new Set("who that which whom whose for to with from by at in on near when where was is has had and".split(" "));

function readEn(text: string, ctx: KinPhraseCtx): Read {
  const t = text
    .replace(/[-]/g, " ")
    .replace(/\b(great|grand|step|half|god|foster|ex)\s+(?=(?:great|grand|father|mother|dad|mom|parent|brother|sister|son|daughter|child|uncle|aunt|nephew|niece|husband|wife))/giu, "$1")
    .replace(/\bgreat\s+(?=grand)/giu, "great")
    .replace(/\bfirst\s+(?=cousin)/giu, "")
    .replace(/\b(second|third)\s+(?=cousin)/giu, "$1")
    .replace(/\bcousin\s+(?:once|twice)\s+removed/giu, "thirdcousin")
    .replace(/(\p{L}+)\s+in\s+law\b/giu, "$1inlaw");
  let mentioned = false;
  const phrases: string[][] = [[]];
  for (const w of t.match(/[\p{L}\d]+(?:'\p{L}*)?/gu) ?? []) {
    const l = low(w);
    if (l === "of") phrases.push([]);
    else if (EN_STOP.has(l) && (phrases[0]!.length || phrases.length > 1)) break;
    else phrases.at(-1)!.push(w);
  }
  if ([...t.matchAll(/\p{L}+/gu)].some((m) => EN.has(low(m[0])))) mentioned = true;
  let of: string | undefined;
  let single = true;
  const parts: KinStep[][] = [];
  const kinds: string[] = [];
  for (const [pi, ph] of phrases.entries()) {
    const items: ChainItem[] = [];
    let side: "Pf" | "Pm" | null = null;
    let names: string[] = [];
    let other = false;
    let named = false;
    for (const w of ph) {
      const poss = /'s?$/iu.test(w);
      const l = low(w.replace(/'.*$/u, ""));
      if (EN_VAGUE.test(l)) return "unclear";
      if (l === "maternal" || l === "paternal") {
        side = l === "maternal" ? "Pf" : "Pm";
        continue;
      }
      const k = EN.get(l);
      if (k) {
        if (other && !items.length && !pi) return "unclear"; // «teacher mother»
        let steps = k[0]!.steps;
        if (side && steps.startsWith("Px") && steps.length > 2) steps = side + steps.slice(2);
        side = null;
        items.push({ steps, form: poss ? "gen" : "bare" });
        continue;
      }
      if (EN_FILL.has(l) || /^\d/.test(l)) {
        if (pi && /^\d/.test(l)) return "unclear";
        continue;
      }
      if (/^(?:narrator|storyteller|speaker|author)$/.test(l)) {
        named = true;
        continue;
      }
      if (isUpper(w) && !(pi === 0 && w === ph[0] && !poss)) {
        if (poss && !items.length) {
          const who = whose([...names, w.replace(/'.*$/u, "")], ctx, () => true);
          if (who === "unclear" || who === "self") return "unclear";
          of = who.of;
          names = [];
        } else names.push(w);
        continue;
      }
      if (items.at(-1)?.form === "gen") return "unclear"; // «my husband's colleague»
      other = true;
    }
    if (pi && !items.length) {
      if (names.length && !other) {
        const who = whose(names, ctx, () => true);
        if (who === "unclear" || who === "self") return "unclear";
        of = who.of;
        continue;
      }
      if (named) continue;
      return mentioned ? "unclear" : null; // «mother of three»
    }
    if (!items.length) return mentioned ? "unclear" : null;
    const steps = chain(items);
    if (steps === "unclear") return steps;
    if (items.length > 1) single = false;
    parts.unshift(steps);
    kinds.unshift(items.length === 1 ? items[0]!.steps : "");
  }
  if (parts.length > 1) single = false;
  const steps = childrensParent(kinds) ? readSteps(kinds[1]!.replace("P", "S")) : parts.flat();
  return { steps, single, ...(of ? { of } : {}) };
}

function enLine(text: string): Line {
  const m = /\bon\s+(?:my|the|his|her|our)\s+(mother|mom|mum|father|dad|husband|wife)'?s?\s+side\b/iu.exec(text);
  if (!m) return { side: null, spouse: null, text };
  const w = m[1]!.toLowerCase();
  return {
    side: /^m/.test(w) ? "mother" : /^[fd]/.test(w) ? "father" : null,
    spouse: w === "husband" ? "m" : w === "wife" ? "f" : null,
    text: text.replace(m[0], " "),
  };
}

// ---------------- турецкий ----------------

const TR_BARE = new Set(["baba", "dede", "babaanne", "anneanne", "büyükanne", "büyükbaba"]);

function trWord(w: string): ChainItem | null {
  for (const [stem, steps] of TR) {
    if (!w.startsWith(stem)) continue;
    const tail = w.slice(stem.length);
    if (!tail) return { steps, form: "bare" };
    const form = /^(?:[ıiuü]?m(?:[ıiuü]z)?|c[ıiuü]ğ[ıiuü]m)[ıiuü]n$/u.test(tail) || /^s?[ıiuü]n[ıiuü]n$/u.test(tail)
      ? "gen"
      : /^s?[ıiuü]$/u.test(tail)
        ? "head"
        : /^(?:[ıiuü]?m(?:[ıiuü]z)?|c[ıiuü]ğ[ıiuü]m)(?:l[ae]|d[ae]n?|[ıiuüae]|y[ıiuüae]|d[ıi]r)?$/u.test(tail)
          ? "mine"
          : null;
    if (form) return { steps, form };
  }
  return null;
}

function readTr(raw: string[], ctx: KinPhraseCtx): Read {
  const words = raw.map(low);
  const items: ChainItem[] = [];
  let of: string | undefined;
  for (let i = 0; i < words.length; i++) {
    let w = words[i]!;
    if (/^(?:kız|erkek)$/u.test(w) && words[i + 1] && /^(?:kardeş|torun|yeğen)/u.test(words[i + 1]!)) w += words[++i]!;
    else if (/^büyük$/u.test(w) && /^(?:anne|baba)/u.test(words[i + 1] ?? "")) w += words[++i]!;
    if (TR_VAGUE.test(w)) return "unclear";
    const named = /^(\p{Lu}\p{L}*)'(?:n?[ıiuü]n)$/u.exec(raw[i]!);
    if (named && !items.length) {
      const who = whose([named[1]!], ctx, () => true);
      if (who === "unclear" || who === "self") return "unclear";
      of = who.of;
      continue;
    }
    const k = trWord(w.replace(/'/g, ""));
    if (k && !(k.form === "bare" && isUpper(raw[i]!) && i > 0 && !TR_BARE.has(w))) {
      items.push(k);
      continue;
    }
    if (TR_FILL.has(w) || isUpper(raw[i]!)) continue;
    if (items.at(-1)?.form === "gen") return "unclear"; // «babamın arkadaşı»
  }
  if (!items.length) return null;
  if (items.length === 1 && items[0]!.form === "gen") return words.length === 1 ? { steps: readSteps(items[0]!.steps), single: true } : "unclear";
  const steps = chain(items);
  return steps === "unclear" ? steps : { steps, single: items.length === 1, ...(of ? { of } : {}) };
}

// ---------------- корейский ----------------

const KO_TAIL = new RegExp(`^(.+?)${KO_PARTICLE.replace("(?:", "(")}$`, "u");
/** Без «의» («오빠 딸») — только эти слова: «어머니 아버지» — это мама и папа. */
const KO_CLOSE = new Set("아들 딸 아내 남편 부인".split(" "));

function koWord(w: string): { steps: string; bare: string } | null {
  for (const x of [w, w.replace(/^(?:큰|작은|막내|맏|첫째|둘째|셋째|넷째|친)(?=[가-힣]{1,4}$)/u, "")]) {
    const k = KO.get(x);
    if (k) return { steps: k[0]!.steps, bare: x };
  }
  return null;
}

function readKo(raw: string[], ctx: KinPhraseCtx): Read {
  const words: string[] = [];
  for (const w of raw) {
    // «작은 아버지» — дядя, не отец
    if (/^(?:큰|작은)$/u.test(words.at(-1) ?? "") && /^(?:아버지|어머니)/u.test(w)) words[words.length - 1] += w;
    else words.push(w);
  }
  const items: ChainItem[] = [];
  let of: string | undefined;
  let bare = "";
  for (const w of words) {
    if (KO_FILL.has(w)) continue;
    const gen = /의$/u.test(w) && w.length > 1;
    const base = gen ? w.slice(0, -1) : w;
    const cut = KO_TAIL.exec(base)?.[1] ?? base;
    if (KO_VAGUE.test(base) || KO_VAGUE.test(cut)) return "unclear";
    const k = koWord(base) ?? koWord(cut);
    if (k) {
      items.push({ steps: k.steps, form: gen ? "gen" : "bare" });
      bare = k.bare;
      continue;
    }
    if (gen && !items.length) {
      const who = whose([base], ctx, () => true);
      if (who === "unclear" || who === "self") return "unclear";
      of = who.of;
      continue;
    }
    if (items.at(-1)?.form === "gen") return "unclear"; // «남편의 친구»
  }
  if (!items.length) return null;
  if (items.length === 2 && items[0]!.form === "bare" && KO_CLOSE.has(bare)) items[0]!.form = "gen";
  const steps = chain(items);
  return steps === "unclear" ? steps : { steps, single: items.length === 1, ...(of ? { of } : {}) };
}

// ---------------- всё вместе ----------------

/** «жена и мать детей» — об одном; «брат и сестра отца» — не ясно, о ком. */
function readPart(part: string, start: boolean, ctx: KinPhraseCtx): KinPhrase {
  const two = part.split(/\s(?:и|й|та|and|ve|және)\s/iu);
  if (two.length === 1) return readOne(part, start, ctx);
  const [a, b, ...rest] = two.map((x, i) => readOne(x, start && !i, ctx)).filter((x) => x !== null);
  if (!a) return null;
  if (!b) return a;
  if (rest.length || a === "unclear" || b === "unclear") return "unclear";
  const same = a.kin.role === b.kin.role && a.kin.role !== "far" && a.of === b.of;
  return a.kin.gender === b.kin.gender && (same || (a.kin.role === "spouse" && b.kin.role === "parent")) ? a : "unclear";
}

function readOne(part: string, start: boolean, ctx: KinPhraseCtx): KinPhrase {
  const text = part.replace(/[’ʼ`´]/g, "'").replace(/[«»"“”.!?]/g, " ").replace(/\s+/g, " ").trim();
  if (!text) return null;
  let line: Line | "unclear" = { side: null, spouse: null, text };
  let read: Read;
  if (/[가-힣]/u.test(text)) {
    read = readKo(wordsOf(text), ctx);
  } else if (/[a-z]/iu.test(text)) {
    line = enLine(text);
    const words = wordsOf(line.text);
    const en = words.some((w) => EN.has(low(w).replace(/'.*$/u, "")) || EN_VAGUE.test(low(w)));
    const tr = !en && words.some((w) => TR_VAGUE.test(low(w)) || trWord(low(w).replace(/'/g, "")));
    read = tr ? readTr(words, ctx) : readEn(line.text, ctx);
  } else {
    line = cyrLine(text);
    if (line === "unclear") return "unclear";
    read = readCyr(line.text.replace(/-/g, " ").split(/\s+/).flatMap((w) => wordsOf(w)), ctx, start);
  }
  if (!read || read === "unclear") return read;
  const kin = toKin(read, line, text);
  return kin === "unclear" ? kin : { kin, ...(read.of ? { of: read.of } : {}) };
}

/**
 * Родство фразой. Части через запятую, скобки или тире читаем по одной: «жена, бабушка внуков» — жена. Две части об одном
 * («дядя, брат мамы») — берём ту, где сказано точнее.
 */
export function parseKinPhrase(text: string | null | undefined, ctx: KinPhraseCtx = {}): KinPhrase {
  if (!text?.trim()) return null;
  if (ctx.value && !parseKin(text)) return null;
  let first: Exclude<KinPhrase, "unclear" | null> | null = null;
  let vague = false;
  const parts = text.split(/[,;:()/\n]|\s[—–-]\s/u);
  for (const [i, part] of parts.entries()) {
    const got = readPart(part, i === 0 || /[.!?]\s*$/u.test(parts[i - 1]!), ctx);
    if (got === "unclear") vague = true;
    else if (got && !first) first = got;
    else if (got && first && !first.kin.steps && got.kin.steps && got.kin.role === first.kin.role && got.kin.gender === first.kin.gender) first = got;
  }
  return first ?? (vague ? "unclear" : null);
}
