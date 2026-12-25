// #2012: кусок рассказа переезжает в другую главу, только если он понятен без соседей. Решения Данила 25.12:
//   • из куска самого видно КТО, КОГДА и О ЧЁМ; сомнение — кусок остаётся в своём рассказе («лучше не перенести, чем исказить»);
//   • событие до рождения рассказчика не ставим как его воспоминание;
//   • годы не смешиваем без перехода: пришедший кусок сам называет своё время в первой фразе, а рассказ, из которого он
//     ушёл, читается дальше без него.
// Чистые функции по тексту истории, без ИИ и базы. Слова — русские: рассказ на другом языке правилами не проверить, это
// тоже сомнение, и куски такого рассказа остаются дома. Граница и место куска — дело cutStory (fragments.ts), здесь — только
// «можно ли его унести».
import type { LifeBlock } from "@/lib/types";
import { exactYearsRu, yearsRu } from "@/lib/pipeline/years";
import { leansOnPrevious, namesIn, sentencesOf, type Fragment, type StoryCut } from "./fragments";
import { isKinWord, sameName } from "./source";

/** Причины в kept — видно в scores главы, в /admin/chapters и в eval. */
export const HELD = {
  lang: "рассказ не на русском: понятен ли кусок без соседей, правилами не проверить — остаётся (#2012)",
  short: "кусок слишком короткий, о чём он — без соседей не понять (#2012)",
  hangs: "кусок начинается с середины мысли (#2012)",
  who: "из куска не видно, о ком он (#2012)",
  when: "из куска не видно, когда это было (#2012)",
  born: "событие до рождения рассказчика — не его воспоминание (#2012)",
  home: "без куска рассказ в своей главе повисает (#2012)",
  years: "без куска в своём рассказе смешались бы годы (#2012)",
} as const;

export interface StandaloneContext {
  /** раздел, где рассказ записан */
  block: LifeBlock;
  /** год рождения рассказчика; неизвестен — события «без я» с годом остаются дома */
  birthYear?: number | null;
  /** язык оригинала раздела */
  lang?: string;
}

const MIN_WORDS = 5;
const word = (alts: string) => new RegExp(`(?<![\\p{L}\\d])(?:${alts})(?![\\p{L}\\d])`, "iu");

/** Рассказчик в кадре: «я», «мы», «у нас», «мне». */
const SELF = word("я|меня|мне|мной|мною|мы|нас|нам|нами");
const MINE = word("мой|моя|моё|мое|мои|моего|моей|моему|моим|моих|мою|наш|наша|наше|наши|нашего|нашей|наших|нашу|нашим");

/** Время дня, года или «через сколько» без года — видно только рядом с предыдущей фразой. */
const RELATIVE = word(
  "на следующ\\p{L}+|наутро|назавтра|(?:после|до|перед) (?:этого|этим|того|тем)|с тех пор|к тому времени|в т[оу] ?(?:же)? ?(?:время|зиму|осень|весну|лето|ночь|утро)|через (?:год|месяц|день|неделю|час|\\p{L}+ (?:лет|года|месяц\\p{L}*|дн\\p{L}+|недел\\p{L}+))|в (?:тот|этот|том|этом)(?: же)? \\p{L}+",
);
/** Указание на уже названное: «этот платок», «та корова», «такая зима». */
const POINTS = word("этот|эта|эту|этого|этой|этому|этим|эти|этих|этими|тот|та|ту|того|той|тому|те|тех|теми|такой|такая|такое|такие|такого|таких|там|туда|оттуда|тогда|тут же|там же|тоже|также|остальн\\p{L}+");
/** «Тот, кто…», «та, что…» — указание раскрыто в самой фразе. */
const OPENED = /(?<![\p{L}])(?:тот|та|те|того|тех|тому|той)\s*,\s*(?:кто|что|котор|чь|кого|кому)/iu;
/** Первое слово, которым фразу продолжают, а не начинают. */
const CONTINUES = /^(?:и|а|но|да|вот|зато|однако|поэтому|потому|оттого|значит|значит,|ведь|причём|притом|ещё|еще|так|итак|также|тоже|затем|дальше|потом|сначала|наконец|или|либо|только|даже|кстати|короче|нет|вроде)(?![\p{L}])/iu;
/** Из них такие, что держат фразу за предыдущую, даже если в ней назван год. */
const ALWAYS_CONTINUES = /^(?:(?:и|а|но|ну)\s+)?(?:вот|поэтому|потому|оттого|значит|зато|причём|притом|затем|потом|тогда|там|так|ещё|еще|тоже|также)(?![\p{L}])/iu;
/** Реплика в ответ: «Коля говорит: …», «Он отвечает…». */
const REPLY = /^(?:(?:а|и|но|ну)\s+)?(?:[\p{L}-]+\s+){0,2}(?:мне\s+|ей\s+|ему\s+)?(?:говорит|говорю|отвечает|отвечаю|спрашивает|спрашиваю|ответил[аи]?)(?![\p{L}])/iu;

/** Возраст рассказчика: «в семь лет», «мне было восемь», «лет в десять». */
const AGE = /(?<![\p{L}])(?:мне\s+(?:тогда\s+)?(?:был[оа]?|исполнилось|шёл|шел|стукнуло)|(?:в|лет\s+в)\s+(?:\d{1,2}|пять|шесть|семь|восемь|девять|десять|\p{L}+надцать|двадцать(?:\s\p{L}+)?|тридцать(?:\s\p{L}+)?|сорок(?:\s\p{L}+)?|\p{L}+десят(?:\s\p{L}+)?)\s+лет|лет\s+в\s+(?:пять|шесть|семь|восемь|девять|десять|\p{L}+надцать))(?![\p{L}])/iu;
/** Пора жизни рассказчика, названная прямо. */
const LIFE = word(
  "в детстве|с детства|в юности|в молодости|смолоду|в школе|в школьные годы|после школы|в (?:перв|втор|треть|четв[её]рт|пят|шест|седьм|восьм|девят|десят|выпускн)\\p{L}+ класс\\p{L}*|(?:в|после) арми\\p{L}+|после (?:института|училища|техникума|университета|свадьбы)|на пенсии|на пенсию|(?:до|после) замужества|когда (?:я |мы )?(?:поженились|женился|вышла замуж|расписались)",
);
/** Сейчас и всегда: время обычая и сегодняшнего дня. Годится только обычаям и «Словам внукам». */
const ALWAYS = word(
  "кажд\\p{L}+|всегда|обычно|по праздникам|по воскресеньям|по субботам|по выходным|сейчас|теперь|сегодня|до сих пор|доныне|никогда|всю жизнь|круглый год|горжусь|люблю|желаю|хочу|советую|прошу|мечтаю",
);
const ALWAYS_BLOCKS: readonly LifeBlock[] = ["traditions", "legacy"];
/** Пункты «Трудных времён» о времени старших: война, переселение, голод. */
const ELDERS_ITEMS: readonly string[] = ["H3", "H4", "H5"];

const plausible = (y: number) => y >= 1800 && y <= 2100;

/** Годы фразы; война без года — тоже время: «в войну» — 1941, «после войны» — 1945. */
function yearsOf(s: string): number[] {
  const out = [...yearsRu(s)].filter(plausible);
  if (!out.length) {
    if (word("в войну|во время войны|до войны|на войн\\p{L}+|на фронт\\p{L}*|война началась|началась война").test(s)) out.push(1941);
    else if (word("после войны").test(s)) out.push(1945);
  }
  return out;
}

/**
 * Год рождения рассказчика, которого нет в анкете, — из его слов: «Родилась я в Уштобе, в сорок восьмом году» в рассказе
 * о рождении (пункт R1). Фраза о рождении родственника не в счёт. Нет такой — null.
 */
export function toldBirthYear(texts: readonly string[]): number | null {
  for (const text of texts)
    for (const s of sentencesOf(text)) {
      if (!word("родился|родилась").test(s) || (s.match(/[\p{L}]+/gu) ?? []).some((w) => isKinWord(w))) continue;
      const years = [...exactYearsRu(s)].filter(plausible);
      if (years.length === 1) return years[0]!;
    }
  return null;
}

/** Человек, названный по имени. */
interface Mention {
  low: string;
  /** рядом сказано, кто это: «брат Виктор», «учительницу звали Нина Павловна», «Галю Тен, учительницу» */
  told: boolean;
}

const PLACE_BEFORE = /(?<![\p{L}])(?:в|во|на|из|под|до|через|около|возле|над|по|из-под|к|от|с|со|посёлок|поселок|село|город|аул|станци\p{L}+|улиц\p{L}+|совхоз\p{L}*|колхоз\p{L}*)\s+$/iu;
const PLACE_STRICT = /(?<![\p{L}])(?:в|во|на|из|до|через|около|возле|из-под|посёлок|поселок|село|город|аул|станци\p{L}+|улиц\p{L}+)\s+$/iu;
/** Кто это — кроме слов родства: занятие, соседство, пара. */
const ROLE = /^(?:учител|врач|доктор|медсест|санитар|бригадир|директор|председател|начальник|мастер|физрук|тренер|агроном|шоф[её]р|водител|инженер|повар|коллег|напарни|сослуживц|товарищ|приятел|девушк|девочк|женщин|мужчин|парен|мальчик|старик|старух|старушк|казашк|казах|русск|немк|немец|корейк|кореец|хирург|фельдшер|акушер|воспитател|землячк|земляк|одноклассни|однокурсни|муж|жен[аеуо]|ребён|младш|старш|сестрён|братиш|командир|сержант|профессор|декан|почтальон|продавщиц|зовут|звали|назвали|назвала|назвал)/iu;
const FRIEND = /^(?:друг(?:а|у|ом|е)?|друзь\p{L}+|подруг\p{L}*|сосед\p{L}*)$/iu;
const isWho = (w: string) => isKinWord(w) || ROLE.test(w) || FRIEND.test(w);
/** С большой буквы, но не человек: праздники и месяцы-праздники. */
const FEAST = /^(?:нов(?:ый|ого|ому|ым|ом)|пасх\p{L}*|рождеств\p{L}*|крещени\p{L}*|троиц\p{L}*|маслениц\p{L}*|наурыз\p{L}*|курбан\p{L}*|соллал\p{L}*|чхусок\p{L}*|день|дня|победы|отечественн\p{L}+|велик\p{L}+)$/iu;

/** Кого по имени называет текст — по первому разу на человека. */
function peopleIn(text: string, known: ReadonlySet<string>, places: ReadonlySet<string>): Mention[] {
  const out: Mention[] = [];
  for (const s of sentencesOf(text)) {
    const bare = s.replace(/«[^»]*»/gu, (q) => " ".repeat(q.length));
    const ws = [...bare.matchAll(/[\p{L}]+(?:-[\p{L}]+)*/gu)].map((m) => ({ w: m[0], at: m.index, end: m.index + m[0].length }));
    ws.forEach(({ w, at, end }, i) => {
      if (!/^\p{Lu}[\p{Ll}]{2,}/u.test(w)) return;
      const low = w.toLowerCase();
      if (i === 0 && ![...known].some((k) => sameName(k, low))) return;
      if (isWho(low) || FEAST.test(low) || [...places].some((p) => sameName(p, low))) return;
      if (PLACE_STRICT.test(bare.slice(0, at))) return;
      const prevCap = i > 0 && /^\p{Lu}[\p{Ll}]{1,}/u.test(ws[i - 1]!.w) && /^\s+$/.test(bare.slice(ws[i - 1]!.end, at)) && i > 1;
      if (prevCap && out.length) return; // фамилия или отчество того же человека
      if (out.some((x) => sameName(x.low, low))) return;
      const next = ws[i + 1];
      const full = Boolean(next && /^\p{Lu}[\p{Ll}]{1,}/u.test(next.w) && /^\s+$/.test(bare.slice(end, next.at)));
      const near = [ws[i - 1], ws[i - 2], ws[i + 1], ws[i + 2]].filter((x): x is { w: string; at: number; end: number } => Boolean(x));
      out.push({ low, told: full || near.some((x) => isWho(x.w.toLowerCase())) });
    });
  }
  return out;
}

/** Слова рассказа, стоящие после предлога места, — места, а не люди. */
function placesIn(text: string): Set<string> {
  const out = new Set<string>();
  for (const m of text.matchAll(/(?<![\p{L}])\p{Lu}[\p{Ll}]{2,}(?:-[\p{L}]+)*/gu)) if (/(?<![\p{L}])(?:в|во|из|из-под|до|возле|около)\s+$/iu.test(text.slice(0, m.index)) && PLACE_BEFORE.test(text.slice(0, m.index))) out.add(m[0].toLowerCase());
  return out;
}

const hasOwnYear = (s: string) => yearsOf(s).length > 0;
const ownTime = (s: string) => hasOwnYear(s) || AGE.test(s) || LIFE.test(s);

/** Фраза держится на предыдущей: связка, местоимение без имени, указание на названное, ответная реплика. */
export function hangsOnPrevious(sentence: string, names: ReadonlySet<string>): boolean {
  if (leansOnPrevious(sentence, names)) return true;
  if (ALWAYS_CONTINUES.test(sentence) || REPLY.test(sentence)) return true;
  const timed = ownTime(sentence);
  if (CONTINUES.test(sentence) && !timed) return true;
  if (RELATIVE.test(sentence) && !hasOwnYear(sentence)) return true;
  const head = sentence.split(/\s+/).slice(0, 6).join(" ");
  return POINTS.test(head) && !OPENED.test(head);
}

/** Подряд идущие предложения. */
function runsOf(at: readonly number[]): number[][] {
  const out: number[][] = [];
  for (const i of [...new Set(at)].sort((a, b) => a - b)) {
    const last = out[out.length - 1];
    if (last && last[last.length - 1] === i - 1) last.push(i);
    else out.push([i]);
  }
  return out;
}

/** Почему подряд идущий кусок в главу block нельзя понять без соседей; null — можно. */
function pieceDoubt(all: readonly string[], run: readonly number[], f: Pick<Fragment, "block" | "item">, ctx: StandaloneContext, names: ReadonlySet<string>, places: ReadonlySet<string>): string | null {
  const first = all[run[0]!]!;
  const text = run.map((i) => all[i]!).join(" ");
  const words = text.match(/[\p{L}\d]+/gu) ?? [];
  if (words.length < MIN_WORDS) return HELD.short;
  if (hangsOnPrevious(first, names)) return HELD.hangs;
  // КТО: каждый названный по имени представлен в самом куске; первая фраза показывает, о ком речь
  const people = peopleIn(text, names, places);
  if (people.some((p) => !p.told)) return HELD.who;
  const actor = SELF.test(first) || MINE.test(first) || (first.match(/[\p{L}]+/gu) ?? []).some((w) => isKinWord(w)) || peopleIn(first, names, places).length > 0;
  if (!actor) {
    // «В шестьдесят втором пришёл агрономом…» — в книге от первого лица это рассказчик; так ли это, видно по фразе перед куском
    const before = run[0]! > 0 ? all[run[0]! - 1]! : "";
    if (!SELF.test(before) && !SELF.test(text)) return HELD.who;
  }
  // КОГДА: время — в первой фразе: она и есть переход от соседнего рассказа
  const always = ALWAYS_BLOCKS.includes(f.block) && ALWAYS.test(first);
  if (!ownTime(first) && !always) return HELD.when;
  const years = run.flatMap((i) => yearsOf(all[i]!));
  const born = ctx.birthYear && plausible(ctx.birthYear) ? ctx.birthYear : null;
  const early = born !== null ? years.some((y) => y < born) : years.length > 0 && !SELF.test(text);
  if (early && f.block !== "roots") {
    // о времени старших — только прямо о старших: год и слово родства в первой фразе, рассказчика в кадре нет
    const elders = ELDERS_ITEMS.includes(f.item) && exactYearsRu(first).size > 0 && !SELF.test(text) && (first.match(/[\p{L}]+/gu) ?? []).some((w) => isKinWord(w) || /^(?:родител|прадед|прабаб)/iu.test(w));
    if (!elders) return HELD.born;
  }
  return null;
}

/** Почему рассказ в своей главе без унесённого не читается; null — читается. */
function homeDoubt(all: readonly string[], gone: ReadonlySet<number>, region: readonly number[], names: ReadonlySet<string>, places: ReadonlySet<string>): string | null {
  const next = region[region.length - 1]! + 1;
  const home = all.map((s, i) => ({ s, i })).filter((x) => !gone.has(x.i));
  const piece = region.map((i) => all[i]!).join(" ");
  if (next < all.length) {
    const after = all[next]!;
    if (hangsOnPrevious(after, names)) return HELD.home;
    // унесли год — дальше рассказ идёт как будто в прежнем году
    if (region.some((i) => hasOwnYear(all[i]!)) && !ownTime(after)) return HELD.years;
  }
  // человека представили в куске, а рассказ говорит о нём дальше
  const rest = peopleIn(home.map((x) => x.s).join(" "), names, places);
  for (const p of peopleIn(piece, names, places)) {
    const still = rest.find((r) => sameName(r.low, p.low));
    if (still && !still.told) return HELD.home;
  }
  // «Платок тот…» — о том, что названо только в унесённом
  const stem = (w: string) => w.toLowerCase().slice(0, 5);
  const inPiece = new Set((piece.match(/[\p{L}]{4,}/gu) ?? []).map(stem));
  const earlier = new Set<string>();
  for (const { s, i } of home) {
    if (i > region[0]!) {
      for (const m of s.matchAll(/(?<![\p{L}])(?:([\p{L}]{4,})\s+)?(?:этот|эта|эту|этого|этой|этим|эти|этих|тот|та|ту|того|той|тем|те|тех)(?![\p{L}])(?:\s+(?:самый|самая|самую|же)\s*)?(?:\s*([\p{L}]{4,}))?/giu))
        for (const w of [m[1], m[2]]) if (w && inPiece.has(stem(w)) && !earlier.has(stem(w))) return HELD.home;
    }
    for (const w of s.match(/[\p{L}]{4,}/gu) ?? []) earlier.add(stem(w));
  }
  return null;
}

/**
 * Куски истории, которые можно унести: понятные без соседей и не ломающие свой рассказ. Остальные — в kept с причиной.
 * Проверяем заново после каждого оставленного куска: соседние куски держатся и друг за друга.
 */
export function standaloneCut(text: string, cut: StoryCut, ctx: StandaloneContext): StoryCut {
  if (!cut.fragments.length) return cut;
  const kept = [...cut.kept];
  let fragments = [...cut.fragments];
  const hold = (list: readonly Fragment[], reason: string) => {
    for (const f of list) kept.push({ item: f.item, reason });
    fragments = fragments.filter((f) => !list.includes(f));
  };
  if (ctx.lang && ctx.lang !== "ru") {
    hold(fragments, HELD.lang);
    return { fragments, kept, held: true };
  }
  const all = sentencesOf(text);
  const names = namesIn(text);
  const places = placesIn(text);
  for (let again = true; again && fragments.length; ) {
    again = false;
    for (const block of [...new Set(fragments.map((f) => f.block))]) {
      for (const run of runsOf(fragments.filter((f) => f.block === block).flatMap((f) => f.sentences))) {
        const mine = fragments.filter((f) => f.block === block && f.sentences.some((i) => run.includes(i)));
        if (!mine.length) continue;
        const why = pieceDoubt(all, run, mine[0]!, ctx, names, places);
        if (!why) continue;
        // рядом стоят два куска одной главы, сомнителен один — остаётся он один, второй проверим заново
        const own = mine.filter((f) => pieceDoubt(all, f.sentences, f, ctx, names, places) !== null);
        hold(own.length && own.length < mine.length ? own : mine, why);
        again = true;
      }
    }
    const gone = new Set(fragments.flatMap((f) => f.sentences));
    for (const region of runsOf([...gone])) {
      const why = homeDoubt(all, gone, region, names, places);
      if (!why) continue;
      hold(fragments.filter((f) => f.sentences.some((i) => region.includes(i))), why);
      again = true;
      break;
    }
  }
  return fragments.length === cut.fragments.length ? cut : { fragments, kept, held: true };
}
