// #2013: чей это муж. Редактура пишет «relation: муж», но чей, не говорит: «вечером Аиша вернулась с мужем, его звали Серик»
// делало Серика мужем рассказчицы. Смотрим, что сказано в самом рассказе рядом с именем: от первого лица («с мужем мы
// познакомились», «мой муж») — свой; у фразы другой хозяин («Аиша вернулась с мужем», «муж соседки») — чужой; не видно — null,
// и решают остальные рассказы. Чистые функции, без ИИ. Рассказ не по-русски — null: древо собирается, как раньше.
import { lowerIn } from "@/lib/i18n/case";

/** own — супруг рассказчика; other — чужой; null — по рассказу не понять */
export type SpouseOwner = "own" | "other" | null;

const low = (s: string) => lowerIn(s, "ru").replace(/ё/g, "е");
const words = (s: string) => new Set(s.split(" "));

const SPOUSE = /^(?:муж(?:а|у|ем|е|енек|еньк\p{L}{1,3})?|жен(?:а|ы|е|у|ой|ушк\p{L}{1,2})|супруг(?:а|у|ом|е|и|ой)?)$/u;
/** «Муж» — сам действует («муж работал»); в косвенном падеже он при ком-то («вернулась с мужем») */
const NOMINATIVE = /^(?:муж|муженек|жена|женушка|супруг|супруга)$/u;
const MINE = words("мой моя моего моей моему моим мою наш наша");
const SELF = words("я мы мне меня мной мною нас нам нами");
const THIRD = words("его ее их ихний ихняя");
/** Люди без имени, у которых может быть свой муж: «соседка вернулась с мужем» */
const SOMEONE =
  /^(?:он|она|они|соседк[аи]|сосед|подруг[аи]|подружк[аи]|знакомая|женщина|девушка|начальница|учительница|хозяйка|невестка|сестр[аы]|сестренка|брат|дочь|дочка|дочери|дочки|сын|внук|внучка|мама|мать|бабушка|папа|отец|дедушка|тетя|тетка|дядя|золовка|племянница)$/u;
/** «Муж соседки», «жена брата»: чей — следующее слово в родительном */
const OF_WHOM = /^(?:соседк[иа]|соседа|подруг[иа]|подружк[иа]|сестр(?:ы|енки)|брата|братишки|дочери|дочк[иа]|сына|внучк[иа]|внука|мамы|матери|бабушки|папы|отца|тет[иа]|тетки|дяди|хозяйки|учительницы|начальницы|племянниц[ыа])$/u;
const PREP = words("в во на из с со под над у к ко от до по за о об при для через");
const isName = (w: string) => /^\p{Lu}\p{Ll}+/u.test(w);

/** Одно имя в разных падежах: «Николаем» = «Николай», «Аиши» = «Аиша». */
function sameWord(a: string, b: string): boolean {
  const [x, y] = [low(a), low(b)];
  let p = 0;
  while (p < x.length && x[p] === y[p]) p++;
  const [s, l] = [Math.min(x.length, y.length), Math.max(x.length, y.length)];
  return p >= 3 ? p >= s - 1 && l - p <= 2 : p === 2 && s <= 3 && l - p <= 2;
}

interface Word {
  w: string;
  l: string;
  /** Номер куска между запятыми */
  clause: number;
}

function wordsOf(sentence: string): Word[] {
  return sentence.split(/[,;:()]|\s[—–-]\s/u).flatMap((c, clause) => (c.match(/[\p{L}]+(?:-[\p{L}]+)*/gu) ?? []).map((w) => ({ w, l: low(w), clause })));
}

/** Чей супруг в одном предложении. others — имена остальных людей рассказа. */
function ownerIn(ws: Word[], self: (w: Word) => boolean, others: readonly string[]): SpouseOwner {
  const known = (x: Word) => isName(x.w) && others.some((n) => n.split(/\s+/).some((p) => sameWord(p, x.w)));
  let seen: SpouseOwner = null;
  for (const [i, t] of ws.entries()) {
    if (!SPOUSE.test(t.l)) continue;
    const near = [ws[i - 1], ws[i + 1]].filter((x): x is Word => !!x && x.clause === t.clause);
    if (near.some((x) => MINE.has(x.l))) return "own";
    const next = ws[i + 1]?.clause === t.clause ? ws[i + 1]! : null;
    if ((next && (THIRD.has(next.l) || OF_WHOM.test(next.l))) || (next && known(next) && !self(next) && /[иыая]$/u.test(next.l)) || (ws[i - 1]?.clause === t.clause && THIRD.has(ws[i - 1]!.l))) {
      seen = "other";
      continue;
    }
    /** Кто хозяин фразы: ближайший к слову «муж» — я / мы или другой человек */
    const owner = (list: readonly Word[]): SpouseOwner => {
      for (const x of list) {
        const at = ws.indexOf(x);
        if (SELF.has(x.l)) return "own";
        if (self(x)) continue;
        if (SOMEONE.test(x.l) && !PREP.has(ws[at - 1]?.l ?? "")) return "other";
        if (isName(x.w) && !PREP.has(ws[at - 1]?.l ?? "") && (known(x) || at > 0)) return "other";
      }
      return null;
    };
    const before = ws.slice(0, i).reverse();
    const after = ws.slice(i + 1);
    const same = (list: Word[]) => list.filter((x) => x.clause === t.clause);
    // «муж уехал»: сам хозяин фразы — чужим его делает только прямое «муж соседки» (выше); слова «я / мы» рядом — свой
    if (NOMINATIVE.test(t.l)) {
      const me = ws.filter((x) => SELF.has(x.l));
      const stranger = ws.some((x) => !self(x) && (known(x) || SOMEONE.test(x.l)));
      if (me.some((x) => x.clause === t.clause) || (me.length && !stranger)) return "own";
      continue;
    }
    const got = owner(same(before)) ?? owner(same(after)) ?? owner(before) ?? owner(after);
    if (got === "own") return "own";
    seen = got ?? seen;
  }
  return seen;
}

/**
 * Чей супруг этот человек по одному рассказу: предложения, где есть слово «муж / жена», а имя — в нём же или в следующем
 * («Аиша вернулась с мужем. Его звали Серик»).
 */
export function spouseOwner(text: string | null | undefined, name: string, others: readonly string[] = []): SpouseOwner {
  if (!text || !/[а-яё]/iu.test(text)) return null;
  const parts = name.split(/\s+/).filter((p) => p.length > 1);
  const self = (x: Word) => parts.some((p) => sameWord(p, x.w));
  const sentences = text.split(/(?<=[.!?…])["»)]?\s+|\n+/u).map(wordsOf);
  let out: SpouseOwner = null;
  for (const [i, ws] of sentences.entries()) {
    if (!ws.some((x) => SPOUSE.test(x.l))) continue;
    if (!ws.some(self) && !sentences[i + 1]?.some(self)) continue;
    const got = ownerIn(ws, self, others.filter((n) => !sameName(n, name)));
    if (got === "own") return "own";
    out = got ?? out;
  }
  return out;
}

const sameName = (a: string, b: string) => low(a).trim() === low(b).trim();

/** «Первый муж», «бывшая жена» — сказано о своей жизни: мужей у рассказчицы и правда могло быть двое. */
export const countsSpouses = (relation: string | null | undefined) => /(?:^|[^\p{L}])(?:перв|втор|трет|бывш|мой|моя|моего|моей)\p{L}*/iu.test(relation ?? "");

/** Домашние имена → полные: только для «Коля и Николай Цой — один муж»; остальных людей склеивает семья. */
const SHORT: Readonly<Record<string, string>> = {
  аня: "анна", нюра: "анна", ася: "анастасия анна", настя: "анастасия", боря: "борис", валя: "валентина валентин", валера: "валерий", вася: "василий",
  вера: "вера", витя: "виктор", вика: "виктория", вова: "владимир", володя: "владимир", галя: "галина", гена: "геннадий", гоша: "георгий", гриша: "григорий",
  даша: "дарья", дима: "дмитрий", женя: "евгений евгения", зина: "зинаида", зоя: "зоя", ваня: "иван", ира: "ирина", катя: "екатерина", костя: "константин",
  коля: "николай", ксюша: "ксения", лена: "елена", леня: "леонид", леша: "алексей", алеша: "алексей", лида: "лидия", люба: "любовь", люда: "людмила", люся: "людмила",
  маша: "мария", маруся: "мария", митя: "дмитрий", миша: "михаил", надя: "надежда", наташа: "наталья наталия", оля: "ольга", паша: "павел", петя: "петр", рая: "раиса",
  рита: "маргарита", рома: "роман", саша: "александр александра", света: "светлана", сеня: "семен", сережа: "сергей", слава: "вячеслав", стас: "станислав",
  степа: "степан", таня: "татьяна", тома: "тамара", толя: "анатолий", федя: "федор", шура: "александр александра", эдик: "эдуард", юля: "юлия", юра: "юрий", яша: "яков",
};

/** Одно имя: «Коля» — «Николай Цой», «Николай» — «Николай Цой». Фамилии или отчества разные — разные люди. */
export function sameGivenName(short: string, full: string): boolean {
  const [a, b] = [low(short).trim().split(/\s+/), low(full).trim().split(/\s+/)];
  if (a.length !== 1 || !a[0] || a[0] === b.join(" ")) return false;
  const forms = new Set([a[0], ...(SHORT[a[0]]?.split(" ") ?? [])]);
  return b.some((w) => forms.has(w));
}
