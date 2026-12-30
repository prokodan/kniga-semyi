// #777: правка имени, при которой меняется склонение: «Вова» → «Владимир Петрович», «Вова» → «Владимир». Падеж берём у слова
// в тексте («у Вовы» — родительный), новое имя ставим в тот же падеж по правилам русских имён — без ИИ. Умеем только то, в чём
// уверены: мужские имена — по списку, отчества, фамилии на -ов / -ин / -ский и односложные (Ким, Цой); остальное — null, и
// форма в тексте остаётся прежней, как до правки (угадывать опаснее, чем пропустить). Чистые функции.

/** nom не нужен: именительную форму меняет convertWord. genacc — форма, где родительный и винительный совпали */
export type NameCase = "gen" | "dat" | "acc" | "ins" | "prep" | "genacc";
type Forms = Record<"gen" | "dat" | "acc" | "ins" | "prep", string>;
type Gender = "m" | "f";

const MALE = new Set(
  (
    "Александр Алексей Анатолий Андрей Антон Аркадий Арсений Артём Артем Афанасий Богдан Борис Вадим Валентин Валерий Василий Вениамин Виктор Виталий " +
    "Владимир Владислав Всеволод Вячеслав Геннадий Георгий Герман Глеб Григорий Давид Даниил Денис Дмитрий Евгений Егор Ефим Захар Иван Игнат Игорь Иннокентий " +
    "Иосиф Кирилл Климент Константин Лаврентий Лев Леонид Макар Максим Марк Матвей Михаил Моисей Николай Олег Павел Пётр Петр Прохор Родион Роман Ростислав Руслан " +
    "Святослав Семён Семен Сергей Станислав Степан Тарас Тимофей Тимур Тихон Трофим Фёдор Федор Феликс Филипп Харитон Эдуард Юрий Яков Ярослав " +
    "Арман Асан Аскар Берик Болат Данияр Ерболат Ербол Ерлан Кайрат Марат Мурат Нурлан Рустам Самат Серик Талгат"
  ).split(" "),
);
/** Мужские имена на -а / -я: по окончанию они «женские» */
const MALE_VOWEL = new Set("Никита Илья Данила Кузьма Фома Лука Савва Гаврила Вова Володя Коля Саша Женя Валя Миша Гриша Паша Петя Ваня Серёжа Сережа Алёша Алеша Дима Юра Боря Вася Витя Толя Гена Костя Слава Лёня Леня Лёша Леша Рома Стёпа Степа Федя Сеня Веня Гоша Жора Яша".split(" "));
/** Женские имена на -ина: по окончанию — как фамилия */
const FEMALE_INA = new Set("Галина Нина Марина Ирина Полина Екатерина Катерина Кристина Алина Карина Валентина Антонина Ангелина Арина Зарина Сабина Регина Фаина Дина Лина Акулина Василина Эвелина Эльвина Каролина".split(" "));
/** Беглая гласная: Павел → Павла */
const FLEETING: Record<string, string> = { Павел: "Павл", Пётр: "Петр", Лев: "Льв" };

const PAT_M = /(?:ович|евич|ич)$/u;
const PAT_F = /(?:овна|евна|ична|инична)$/u;
const SIBILANT = /[жшчщц]$/u;
const VELAR = /[гкхжшчщ]$/u;

const masc = (n: string): Forms | null => {
  const s = FLEETING[n] ?? n;
  if (/ий$/u.test(s)) return { gen: `${s.slice(0, -1)}я`, dat: `${s.slice(0, -1)}ю`, acc: `${s.slice(0, -1)}я`, ins: `${s.slice(0, -1)}ем`, prep: `${s.slice(0, -1)}и` };
  if (/[йь]$/u.test(s)) return { gen: `${s.slice(0, -1)}я`, dat: `${s.slice(0, -1)}ю`, acc: `${s.slice(0, -1)}я`, ins: `${s.slice(0, -1)}ем`, prep: `${s.slice(0, -1)}е` };
  if (/[бвгджзклмнпрстфхцчшщ]$/u.test(s)) return { gen: `${s}а`, dat: `${s}у`, acc: `${s}а`, ins: `${s}${SIBILANT.test(s) ? "ем" : "ом"}`, prep: `${s}е` };
  return null;
};
/** Первое склонение: Галина, Мария, Никита, Илья */
const vowel = (n: string): Forms | null => {
  const s = n.slice(0, -1);
  if (/а$/u.test(n)) return { gen: `${s}${VELAR.test(s) ? "и" : "ы"}`, dat: `${s}е`, acc: `${s}у`, ins: `${s}${SIBILANT.test(s) ? "ей" : "ой"}`, prep: `${s}е` };
  if (/ия$/u.test(n)) return { gen: `${s}и`, dat: `${s}и`, acc: `${s}ю`, ins: `${s}ей`, prep: `${s}и` };
  if (/я$/u.test(n)) return { gen: `${s}и`, dat: `${s}е`, acc: `${s}ю`, ins: `${s}ей`, prep: `${s}е` };
  return null;
};
const same = (n: string): Forms => ({ gen: n, dat: n, acc: n, ins: n, prep: n });

function surname(n: string, g: Gender): Forms | null {
  if (/[оеиуэюы]$/u.test(n) || /[иы]х$/u.test(n)) return same(n);
  if (g === "f") {
    if (/(?:ов|ев|ёв|ин|ын)а$/u.test(n)) return { gen: `${n.slice(0, -1)}ой`, dat: `${n.slice(0, -1)}ой`, acc: `${n.slice(0, -1)}у`, ins: `${n.slice(0, -1)}ой`, prep: `${n.slice(0, -1)}ой` };
    if (/[сц]кая$/u.test(n)) return { gen: `${n.slice(0, -2)}ой`, dat: `${n.slice(0, -2)}ой`, acc: `${n.slice(0, -2)}ую`, ins: `${n.slice(0, -2)}ой`, prep: `${n.slice(0, -2)}ой` };
    return /[бвгджзйклмнпрстфхцчшщь]$/u.test(n) ? same(n) : null;
  }
  if (/[сц]кий$/u.test(n)) return { gen: `${n.slice(0, -2)}ого`, dat: `${n.slice(0, -2)}ому`, acc: `${n.slice(0, -2)}ого`, ins: `${n.slice(0, -2)}им`, prep: `${n.slice(0, -2)}ом` };
  if (/(?:ов|ев|ёв|ин|ын)$/u.test(n) && n.length > 3) return { gen: `${n}а`, dat: `${n}у`, acc: `${n}а`, ins: `${n}ым`, prep: `${n}е` };
  // односложная: Ким, Пак, Цой, Тен — склоняется; «Заяц», «Горок», «Толстой» — не угадываем
  return (n.match(/[аеёиоуыэюя]/giu) ?? []).length === 1 ? masc(n) : null;
}

/** Имя (одно слово или несколько) во всех падежах; не уверены хотя бы в одном слове — null. */
export function declineName(name: string): (Forms & { gender: Gender }) | null {
  const list = name.trim().split(/\s+/);
  if (!list.length || list.some((w) => !/^\p{Lu}[а-яё]+$/u.test(w))) return null;
  const pat = list.findIndex((w, i) => i > 0 && (PAT_M.test(w) || PAT_F.test(w)));
  const femaleName = (w: string) => !MALE_VOWEL.has(w) && !MALE.has(w) && /[ая]$/u.test(w) && !/[сц]кая$/u.test(w) && (!/(?:ов|ев|ёв|ин|ын)а$/u.test(w) || FEMALE_INA.has(w));
  const male = (w: string) => MALE.has(w) || MALE_VOWEL.has(w);
  const first = pat > 0 ? pat - 1 : list.findIndex((w) => male(w) || femaleName(w));
  if (first < 0) return null;
  const gender: Gender = pat > 0 ? (PAT_M.test(list[pat]!) ? "m" : "f") : male(list[first]!) ? "m" : "f";
  const parts: Forms[] = [];
  for (const [i, w] of list.entries()) {
    const f = i === pat || i === first ? (/[ая]$/u.test(w) ? vowel(w) : gender === "m" ? masc(w) : null) : surname(w, gender);
    if (!f) return null;
    parts.push(f);
  }
  const join = (c: keyof Forms) => parts.map((p) => p[c]).join(" ");
  return { gender, gen: join("gen"), dat: join("dat"), acc: join("acc"), ins: join("ins"), prep: join("prep") };
}

const PREP_CASE = new Set(["о", "об", "обо", "в", "во", "на", "при"]);
/** Перед именительным такого предлога не бывает: слово после него — в косвенном падеже */
export const GOVERNS = new Set(["из", "от", "до", "у", "без", "около", "возле", "после", "для", "к", "ко", "в", "во", "на", "о", "об", "при", "с", "со", "над", "перед", "из-под", "из-за"]);

/** Падеж слова `word` — формы имени `from` («Вовы» → gen). prev — слово перед ним. Не знаем — null. */
export function caseOfName(word: string, from: string, prev: string): NameCase | null {
  const w = word.toLowerCase().replace(/ё/g, "е");
  const f = from.toLowerCase().replace(/ё/g, "е");
  const datPrep: NameCase = PREP_CASE.has(prev.toLowerCase()) ? "prep" : "dat";
  if (/[ая]$/u.test(f)) {
    const s = f.slice(0, -1);
    if (!w.startsWith(s)) return null;
    const e = w.slice(s.length);
    if (/ия$/u.test(f) && e === "и") return null; // Марии: род., дат. и предл. — одно
    if (e === (f.endsWith("а") && !VELAR.test(s) ? "ы" : "и")) return "gen";
    if (e === "е") return datPrep;
    if (e === (f.endsWith("а") ? "у" : "ю")) return "acc";
    return ["ой", "ою", "ей", "ею"].includes(e) ? "ins" : null;
  }
  if (!/[бвгджзйклмнпрстфхцчшщь]$/u.test(f)) return null;
  const soft = /[йь]$/u.test(f);
  const s = soft ? f.slice(0, -1) : f;
  if (!w.startsWith(s)) return null;
  const e = w.slice(s.length);
  if (e === (soft ? "я" : "а")) return "genacc";
  if (e === (soft ? "ю" : "у")) return "dat";
  if (e === "ом" || e === "ем") return "ins";
  return e === "е" ? "prep" : null;
}

/** «Вовы» + «Вова» → «Владимир Петрович» = «Владимира Петровича»; не уверены — null (слово остаётся как было). */
export function redecline(word: string, from: string, to: string, prev: string): string | null {
  const c = caseOfName(word, from, prev);
  const d = c && declineName(to);
  if (!c || !d) return null;
  if (c === "genacc") return d.gen === d.acc ? d.gen : null;
  return d[c];
}
