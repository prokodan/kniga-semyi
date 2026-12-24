// Общая база сказок v2 (#466, docs/v2/TALES.md §4.2, §4.4, §4.5; флаги little_story / tales_v2). Чистые функции без
// server-only и без базы — их видят страница, PDF, eval и тесты:
//   • внуки рассказчика из древа (рёбра TreeModel.edges, #459) — только имена;
//   • имя без фамилии и отчества и подстраховка в тексте (как lib/tale/address.ts — если модель вставит отчество);
//   • «бабушка / дедушка» по полу рассказчика (narratorGender, lib/book/narrator.ts);
//   • финал «эта девочка — твоя бабушка» — по умолчанию есть, семья может выключить (решение Данила 01.12);
//   • одна карточка внешности героев на все картинки (культурный пакет семьи → явная внешность, а не догадка модели).
import type { NarratorGender } from "@/lib/book/narrator";
import type { TreeModel } from "@/lib/tree/layout";
import type { FamilyCard, SaidKin } from "@/lib/tree/layers";
import { looksGiven } from "@/lib/tree/match";
import { inOrder } from "@/lib/tree/order";
import type { BookLang } from "@/lib/types";

// ---------------- внуки из древа ----------------

export interface TaleGrandchild {
  /** id человека древа (family_entities) */
  id: string;
  /** Только имя: «Алина», «Әлихан», «Чер Су» */
  name: string;
  gender: "f" | "m" | null;
  birthYear: number | null;
  /** #474: имя хангылем из древа (name_ko), только имя; нет — null (в корейском посвящении останется кириллица) */
  nameKo: string | null;
  /** Р4а (флаг family_names): внук назван только в других книгах семьи — его id во всех книгах. Нет поля — внук из этой книги */
  elsewhere?: string[];
  /** #1739 (флаг tale_names): как его звала бы сказка до правки («Белов») — чтобы не принять её за перемену состава */
  wasName?: string;
}

const saidGrandchild = (rel: number | null, word: string | undefined) => rel === 2 && /^(внучка|внук)$/i.test(word ?? "");

/**
 * Внуки рассказчика: дети детей рассказчика и его супруга (рёбра parent) плюс люди без связей в ряду внуков (+2,
 * «внучка Алина» из рассказа). Без имени (только «внук») — не берём: сказке нужно имя. Порядок — по году рождения.
 * Тот же состав, что `treeForBook(...).core.children.list[].grandchildren` + `looseGrandchildren`, но без предела
 * BRANCH_KIDS (там у большой ветви внуки уходят на свою страницу).
 * said (Р4а, слой «семья»): внуки без связей, названные в других книгах, — только если рассказчик той книги сам наш
 * рассказчик или его супруг. Внуков брата, сестры и любой другой родни не берём.
 * fixed — флаг tale_names (firstName).
 */
export function grandchildrenFromTree(model: TreeModel, said: readonly SaidKin[] = [], fixed = false): TaleGrandchild[] {
  const all = [...model.nodes, ...model.hidden];
  const byId = new Map(all.map((n) => [n.id, n]));
  const root = model.viewer && byId.has(model.viewer) ? model.viewer : null;
  if (!root) return [];
  const edges = model.edges.filter((e) => byId.has(e.from_entity_id) && byId.has(e.to_entity_id));
  const children = (id: string) => edges.filter((e) => e.kind === "parent" && e.from_entity_id === id).map((e) => e.to_entity_id);
  const spouses = (id: string) =>
    edges.filter((e) => e.kind === "spouse" && (e.from_entity_id === id || e.to_entity_id === id)).map((e) => (e.from_entity_id === id ? e.to_entity_id : e.from_entity_id));
  const parentsOfRoot = new Set([root, ...spouses(root)]);
  const kids = [...new Set([...parentsOfRoot].flatMap(children))];
  const kidsAndSpouses = [...new Set([...kids, ...kids.flatMap(spouses)])].filter((id) => !parentsOfRoot.has(id));
  const gk = new Set(kidsAndSpouses.flatMap(children).filter((id) => !parentsOfRoot.has(id) && !kids.includes(id)));
  for (const n of all) if (n.loose && saidGrandchild(n.rel, n.label?.ru)) gk.add(n.id);
  // связи важнее слов: у кого в семье есть место на древе — решает оно
  for (const s of said) if (parentsOfRoot.has(s.narrator) && saidGrandchild(s.rel, s.word) && byId.get(s.person)?.loose) gk.add(s.person);
  const out: TaleGrandchild[] = [];
  const seen = new Set<string>();
  // Р1г (#1692, флаг tree_order): порядок и выбор из тёзок — по общему правилу древа, а не по порядку строк базы
  for (const n of inOrder([...gk].map((id) => byId.get(id)!))) {
    if (n.kinOnly || !n.realName?.trim()) continue;
    const name = firstName(n.realName, fixed);
    const was = fixed ? firstName(n.realName) : name;
    if (!name || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    out.push({ id: n.id, name, gender: n.gender ?? null, birthYear: n.birthYear, nameKo: firstNameKo(n.nameKo, n.realName, fixed), ...(was !== name ? { wasName: was } : {}) });
  }
  return out.sort((a, b) => (a.birthYear ?? 9999) - (b.birthYear ?? 9999));
}

/**
 * Р4а (флаг family_names, docs/v3/ROD.md §3.6): внуки этой книги — как есть, к ним — внуки этого же рассказчика из слоя «семья»
 * (другие книги, открытые тому, кто смотрит). Только имена. Тёзка внука этой книги второй раз не появляется.
 */
export function withFamilyGrandchildren(own: readonly TaleGrandchild[], layer: { model: TreeModel; cards: Record<string, Pick<FamilyCard, "books">>; said: readonly SaidKin[] }, fixed = false): TaleGrandchild[] {
  const ids = new Set(own.map((g) => g.id));
  const names = new Set(own.map((g) => g.name.toLowerCase()));
  const more = grandchildrenFromTree(layer.model, layer.said, fixed)
    .filter((g) => !ids.has(g.id) && !names.has(g.name.toLowerCase()))
    .map((g) => ({ ...g, elsewhere: [...new Set([g.id, ...(layer.cards[g.id]?.books.map((b) => b.personId) ?? [])])] }));
  return more.length ? [...own, ...more].sort((a, b) => (a.birthYear ?? 9999) - (b.birthYear ?? 9999)) : [...own];
}

/** Все id внука: у человека из других книг карточка может смениться (связали, разъединили), а снятая галочка должна остаться */
export const grandchildIds = (g: TaleGrandchild): string[] => g.elsewhere ?? [g.id];

/** Выбранные внуки: по умолчанию все; семья снимает галочку — id в excluded. Новый внук в древе — отмечен сам. */
export function pickGrandchildren(all: readonly TaleGrandchild[], excluded: readonly string[] | null | undefined): TaleGrandchild[] {
  const off = new Set(excluded ?? []);
  return all.filter((g) => !grandchildIds(g).some((id) => off.has(id)));
}

// ---------------- только имя ----------------

const PATRONYMIC = /^\p{Lu}\p{Ll}*(?:овна|евна|ична|инична|ович|евич|ьич|ыч|қызы|кызы|ұлы|улы)$|^(?:кызы|қызы|улы|ұлы|оглы)$/iu;
/** Окончания фамилий: сильные (почти не бывают у имён) и слабые (-ин / -ина — и Ильина, и Марина) */
const SURNAME_STRONG = /(?:ов|ова|ев|ева|ёв|ёва|ский|ская|цкий|цкая|енко|чук|юк|ых|их)$/iu;
const SURNAME_WEAK = /(?:ин|ина|ын|ына)$/iu;
/** Корейские фамилии корё-сарам и частые казахские приставки рода — первым словом это фамилия, а не имя */
const KOREAN_SURNAMES = new Set(
  "ким ли пак цой хан тен шин шегай тя тян югай юн ан нам о хе хегай мун пан ни дон кан ко ку сон чой чжон".split(" "),
);

/**
 * Только имя из «Фамилия Имя Отчество» в любом порядке: «Ким Анна Петровна» → «Анна», «Валентина Ивановна» → «Валентина»,
 * «Ким Чер Су» → «Чер Су», «Серік Жақыпұлы» → «Серік», «Иванова Анна» → «Анна». Одно слово — как есть.
 * fixed (#1739, флаг tale_names): имя, похожее на фамилию, узнаём по списку — «Белов Яков» → «Яков», «Марина Ткач» → «Марина».
 */
export function firstName(full: string, fixed = false): string {
  const words = full.replace(/[«»"()]/g, " ").trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) return words[0] ?? "";
  // отчество (и всё, что после него) — не имя; имя — слово перед отчеством
  const pi = words.findIndex((w, i) => i > 0 && PATRONYMIC.test(w));
  if (pi > 0) return words[pi - 1]!;
  const lower = words.map((w) => w.toLowerCase());
  // корейская фамилия первой: остальное — имя («Чер Су»)
  if (KOREAN_SURNAMES.has(lower[0]!)) return words.slice(1).join(" ");
  if (KOREAN_SURNAMES.has(lower.at(-1)!)) return words.slice(0, -1).join(" ");
  if (fixed) {
    const [a, b] = [looksGiven(words[0]!), looksGiven(words[1]!)];
    if (a !== b) return a ? words[0]! : words[1]!;
  }
  // «Иванова Анна»: первое слово похоже на фамилию, второе — нет
  if (SURNAME_STRONG.test(lower[0]!) && !SURNAME_STRONG.test(lower[1]!)) return words[1]!;
  if (SURNAME_WEAK.test(lower[0]!) && !SURNAME_WEAK.test(lower[1]!) && !SURNAME_STRONG.test(lower[1]!)) return words[1]!;
  return words[0]!;
}

/** Частые корейские фамилии хангылем (один слог) — «김알리나» → «알리나», если и по-русски у человека есть фамилия */
const KOREAN_SURNAMES_KO = new Set("김 이 리 박 최 정 강 조 윤 장 임 림 한 오 서 신 권 황 안 송 전 홍 유 류 고 문 양 손 배 백 허 남 심 노 로 하 곽 성 차 주 우 구 민 나 진 지 엄 채 원 천 방 공 현 함 변 염 여 추 도 소 석 선 설 마 길 연 위 표 명 기 반 라 왕 금 옥 육 인 맹 제 모 탁 국 어 은 편 용 예 경 봉 사 부 가 태 계 니 텐 쩐".split(" "));

/**
 * #474: только имя из корейского написания (name_ko древа) — для посвящения в корейском PDF. «김 알리나» / «김알리나» →
 * «알리나», «알리나» → «알리나». Фамилию убираем, только если она есть и в русском полном имени («Ким Алина»): иначе «이리나»
 * (Ирина) потеряла бы первый слог. Хангыля нет — null.
 */
export function firstNameKo(nameKo: string | null | undefined, fullRu: string | null | undefined, fixed = false): string | null {
  const ko = (nameKo ?? "").replace(/[«»"()]/g, " ").trim();
  if (!/[\uac00-\ud7a3]/.test(ko)) return null;
  const ru = (fullRu ?? "").trim();
  const ruHasSurname = ru.split(/\s+/).filter(Boolean).length > 1 && firstName(ru, fixed) !== ru;
  const parts = ko.split(/\s+/).filter(Boolean);
  if (parts.length > 1) return ruHasSurname || KOREAN_SURNAMES_KO.has(parts[0]!) ? parts.slice(1).join(" ") : ko;
  if (ruHasSurname && ko.length >= 3 && KOREAN_SURNAMES_KO.has(ko[0]!)) return ko.slice(1);
  return ko;
}

/** Слова полного имени, которые в сказке не нужны (фамилия, отчество) — для подстраховки в тексте. */
function extraWords(full: string, fixed: boolean): string[] {
  const first = firstName(full, fixed).split(/\s+/);
  return full
    .replace(/[«»"()]/g, " ")
    .split(/\s+/)
    .filter((w) => w && !first.includes(w) && /^\p{Lu}/u.test(w));
}

const L = "[\\p{Ll}]";
/** Окончание отчества в любом падеже: «-овна / -овну / -овной», «-ович / -овичу», «-ичну», казахские «-қызы / -ұлы» */
const PATRONYMIC_END = "(?:(?:ов|ев)н(?:а|ы|е|у|ой|ою)|ичн(?:а|ы|е|у|ой)|(?:ович|евич|ьич)(?:а|у|ем|е)?|қызы|кызы|ұлы|улы)";
const stemOf = (w: string) => w.slice(0, Math.max(3, w.length - 2));
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Подстраховка «только имена» (TALES §4.2): из текста убираем отчества (любые: «Валентина Петровна», «Анну Петровну») и
 * фамилии известных людей рядом с их именем («Ким Анна» → «Анна»), а ещё скобки «(бабушка)», если модель перенесла их из
 * входа. fullNames — полные имена рассказчика и внуков из древа.
 */
export function namesOnly(text: string, fullNames: readonly string[] = [], fixed = false): string {
  let out = text;
  // «Имя Отчество» в любом падеже → «Имя»
  out = out.replace(new RegExp(`(\\p{Lu}${L}+)\\s+\\p{Lu}${L}*?${PATRONYMIC_END}(?![\\p{L}])`, "gu"), "$1");
  for (const full of fullNames) {
    for (const w of extraWords(full, fixed)) {
      if (PATRONYMIC.test(w)) continue; // уже убрали выше
      const s = esc(stemOf(w));
      // фамилия перед именем или после него: «Ким Анна» / «Анна Ким» / «Иванову Анну»
      out = out.replace(new RegExp(`(^|[^\\p{L}])${s}${L}*\\s+(?=\\p{Lu})`, "gu"), "$1");
      out = out.replace(new RegExp(`(\\p{Lu}${L}+)\\s+${s}${L}*(?=[^\\p{L}]|$)`, "gu"), "$1");
    }
  }
  return out
    .replace(/\s*\((?:бабушка|дедушка|бабушки|дедушки)\)/giu, "")
    .replace(/[ \t]{2,}/g, " ");
}

// ---------------- бабушка / дедушка ----------------

/** «бабушка / дедушка» на языке книги; пол не известен — «бабушка или дедушка» не пишем, null. */
export function elderWord(g: NarratorGender, lang: BookLang = "ru"): string | null {
  if (!g) return null;
  const words: Record<BookLang, Record<"f" | "m", string>> = {
    ru: { f: "бабушка", m: "дедушка" },
    kk: { f: "әже", m: "ата" },
    ko: { f: "할머니", m: "할아버지" },
    en: { f: "grandma", m: "grandpa" },
    uk: { f: "бабуся", m: "дідусь" },
    tr: { f: "nine", m: "dede" },
  };
  return words[lang][g];
}

/**
 * storytellerName для шага tale (вход — lib/ai/types.ts, не меняем: #466 его не трогает): только имя и пол словом —
 * «Валентина (бабушка)». Промпт 1.0 определяет «мальчик / девочка» по отчеству; без отчества пол — из скобок.
 * Скобки в готовом тексте убирает namesOnly.
 */
export function taleStorytellerName(full: string | null | undefined, g: NarratorGender, fixed = false): string {
  const name = firstName(full ?? "", fixed) || (g === "f" ? "бабушка" : "дедушка");
  const kin = elderWord(g);
  return kin && name !== kin ? `${name} (${kin})` : name;
}

/** «Алина», «Алина и Тимур», «Алина, Тимур и Сабина» — обращение ко всем внукам (вход childName шага tale). */
export function joinNames(names: readonly string[], lang: BookLang = "ru"): string {
  const and = lang === "kk" ? " мен " : lang === "ko" ? ", " : " и ";
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")}${and}${names.at(-1)}`;
}

// ---------------- финал «герои — это твоя бабушка» ----------------

const FINALE_SENTENCE =
  /(?:^|(?<=[.!?…]\s))[^.!?…]*(?:(?:тво(?:й|я|и|его|ей|ему)|ваш(?:а|и|его|ей|ему)?)\s+(?:\p{L}+\s+){0,2}?(?:пра)?(?:дедушк|бабушк|дедул|бабул|хальмони|харабод|аппади|омани|әже|ата(?![\p{L}]))|(?:эт(?:от|а|и)|теперь)\s+(?:мальчик|девочка|дети|герои?|малыш)\S*\s+(?:—|–|-|и есть|стал|стала)|кто\s+(?:был|была|были|же\s+был|же\s+была)\s+(?:т(?:ем|ой|еми)|эт(?:им|ой|ими)))[^.!?…]*[.!?…]+/giu;

/**
 * Финал выключен семьёй: убираем из последней страницы предложения «этот мальчик — твой дедушка» / «…твоя бабушка».
 * Страница не остаётся пустой: всё убралось — возвращаем как было (лучше лишний финал, чем пустая страница).
 */
export function dropFinale(text: string): string {
  const out = text.replace(FINALE_SENTENCE, "").replace(/\s{2,}/g, " ").trim();
  return out.length >= 12 ? out : text;
}

// ---------------- внешность героев ----------------

export type Looks = "east_asian" | "central_asian" | "eastern_european" | "anatolian";

const LOOKS_EN: Record<Looks, string> = {
  east_asian: "East Asian (Korean) appearance: straight black hair, dark brown almond-shaped eyes, light warm skin",
  central_asian: "Central Asian (Kazakh) appearance: black hair, dark brown eyes, warm tan skin",
  anatolian: "Turkish (Anatolian) appearance: dark brown hair, brown eyes, light olive skin",
  eastern_european: "Eastern European (Slavic) appearance: light brown hair, grey-blue eyes, fair skin",
};

const KZ_NAME = /[әғқңөұүһі]|(?:бек|бай|жан|гүл|гуль|тай|ғали|али|хан|бол|нұр|нур)$/iu;

/**
 * Внешность героев — из культурных пакетов семьи (TALES §4.5): koryo → корейская, kz → казахская, tr → турецкая; ua и general — по контексту
 * семьи: корейская фамилия → корейская, казахское имя / отчество → казахская, иначе восточноевропейская.
 */
export function looksFor(packs: readonly string[] | null | undefined, storytellerName: string | null | undefined): Looks {
  const p = packs ?? [];
  if (p.includes("koryo")) return "east_asian";
  if (p.includes("kz")) return "central_asian";
  if (p.includes("tr")) return "anatolian"; // А5
  const words = (storytellerName ?? "").toLowerCase().split(/\s+/).filter(Boolean);
  if (!p.includes("ua") && words.some((w) => KOREAN_SURNAMES.has(w))) return "east_asian";
  if (!p.includes("ua") && words.some((w) => KZ_NAME.test(w) || /(?:ұлы|улы|қызы|кызы)$/.test(w))) return "central_asian";
  return "eastern_european";
}

const CYR_LAT: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "zh", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o",
  п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "kh", ц: "ts", ч: "ch", ш: "sh", щ: "shch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu",
  я: "ya", ә: "a", ғ: "gh", қ: "q", ң: "ng", ө: "o", ұ: "u", ү: "u", һ: "h", і: "i",
};

/** «Валентина» → «Valentina», «Әлихан» → «Alikhan» — имя для промпта картинки (он только по-английски). */
export function latin(name: string): string {
  return [...name]
    .map((ch) => {
      const lo = ch.toLowerCase();
      const t = CYR_LAT[lo];
      if (t === undefined) return ch;
      return ch === lo ? t : t.charAt(0).toUpperCase() + t.slice(1);
    })
    .join("");
}

export interface AppearanceInput {
  storytellerName: string | null | undefined;
  gender: NarratorGender;
  packs: readonly string[] | null | undefined;
  grandchildren: readonly Pick<TaleGrandchild, "name" | "gender">[];
  /** #1739: флаг tale_names */
  fixedNames?: boolean;
}

/**
 * Карточка внешности героев — одна на сказку, добавляется в начало КАЖДОГО промпта картинки (TALES §4.5: «один и тот же
 * герой одинаков на всех страницах», «внешность — явным полем, а не догадкой модели»). Только английский и без текста на
 * картинке: картинки общие для всех языков книги (§4.4).
 */
export function appearanceCard(a: AppearanceInput): string {
  const looks = LOOKS_EN[looksFor(a.packs, a.storytellerName)];
  const name = latin(firstName(a.storytellerName ?? "", a.fixedNames)) || "the hero";
  const child = a.gender === "f" ? "a little girl" : a.gender === "m" ? "a little boy" : "a little child";
  const elder = a.gender === "f" ? "a kind grandmother" : a.gender === "m" ? "a kind grandfather" : "a kind grandparent";
  const kids = a.grandchildren.slice(0, 6).map((g) => `${latin(g.name)} (${g.gender === "f" ? "girl" : g.gender === "m" ? "boy" : "child"})`);
  return [
    "Characters — draw them exactly the same on every page:",
    `${name}: as ${child} of about 7 in childhood scenes, as ${elder} in present-day scenes; ${looks}; simple modest clothes of their time.`,
    kids.length ? `Grandchildren (present day, 4–10 years old): ${kids.join(", ")}; same family appearance; modern clothes.` : "",
    "No text, letters, signs or captions anywhere in the picture.",
  ]
    .filter(Boolean)
    .join(" ");
}

/** Внешность людей семьи одной английской фразой — поле appearance входа tale / tale_v2 (#470) и карточек картинок. */
export function familyLooks(packs: readonly string[] | null | undefined, storytellerName: string | null | undefined): string {
  return LOOKS_EN[looksFor(packs, storytellerName)];
}

export interface TaleHero {
  name: string;
  standsFor: string;
  /** Внешность по-английски — одна фраза на все картинки */
  look: string;
}

/**
 * «Сказка 2.0»: карточка героев для КАЖДОЙ картинки (TALES §4.5 — один герой одинаков на всех страницах): сказочные герои —
 * из ответа сказочника (heroes[].look); людей нет (#523: живые люди — только через маски).
 */
export function castCard(heroes: readonly TaleHero[], a: AppearanceInput): string {
  const cast = heroes
    .filter((h) => h.look.trim() && !/[а-яёәғқңөұүһі]/i.test(h.look))
    .slice(0, 6)
    .map((h) => h.look.trim().replace(/[.;\s]+$/, ""));
  // #523 (этика, решение Данила 01.12): живые люди — только через маски. В «Сказке 2.0» людей на картинках нет совсем:
  // бабушка / дедушка и внуки — те же сказочные герои (их внешность и одежда людей семьи в промпт больше не идут).
  const elder = a.gender === "f" ? "the grandmother" : a.gender === "m" ? "the grandfather" : "the grandparent";
  const people = `No people and no human faces anywhere: ${elder} and the grandchildren appear only as the fairy-tale characters above.`;
  return [
    cast.length ? `Characters — draw each of them exactly the same on every page: ${cast.join("; ")}.` : "",
    people,
    "No text, letters, signs or captions anywhere in the picture.",
  ]
    .filter(Boolean)
    .join(" ");
}

/** Промпт картинки страницы с карточкой внешности (флаг выключен — промпт 1.0 без изменений, карточки нет). */
export function withAppearance(prompt: string, card: string | null | undefined): string {
  return card ? `${card}\n\nScene: ${prompt}` : prompt;
}

// ---------------- порог «Сказки 2.0» ----------------

/**
 * Порог открытия «Сказки 2.0» (TALES §4.3): сколько разделов карты жизни уже с готовой историей и сколько готовых историй.
 * Чистая функция — её видят страница («Сказка откроется, когда…» и прогресс), сервер и eval.
 */
export function taleThreshold(
  stories: readonly { block: string | null }[],
  need: { sections: number; stories: number },
): { sections: number; needSections: number; stories: number; needStories: number; open: boolean } {
  const sections = new Set(stories.map((s) => s.block).filter(Boolean)).size;
  return { sections, needSections: need.sections, stories: stories.length, needStories: need.stories, open: sections >= need.sections && stories.length >= need.stories };
}
