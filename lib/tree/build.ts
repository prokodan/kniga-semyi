// #235 древо семьи: автосборка без ИИ. Из словаря семьи (family_entities, #102), facts глав (relation — шаг edit)
// и слов родства пакетов (lib/tree/kinship.ts) — люди и рёбра. Чистая функция: на входе всё, что лежит в базе,
// на выходе — что дописать. Идемпотентна: повторный запуск на своём же результате ничего не добавляет.
//
// Правила (дизайн — PR #254):
// - рёбра строятся от рассказчика главы по слову родства (мать → parent, жена → spouse, дед по маме → родитель мамы…);
// - человека, которого семья поставила сама (есть ребро source=family), автоматика не переставляет (правка главнее);
// - «это один человек» (same_as) — на древе запись показывается главной;
// - поколение не храним — его считает layout.ts по рёбрам.
import { factPeople, sameEntity } from "@/lib/pipeline/entities";
import { answersGender, genderFromAnswers } from "@/lib/book/narrator";
import type { FamilySource } from "@/lib/source-rules";
import type { FamilyEntity, FamilyRelation, FamilyRelationKind, StoryFact, Storyteller, TreeGender } from "@/lib/types";
import { isKinOnlyName, KO_PARTICLE, parseKin, plainName, TR_KIN_TAIL, type Kin, type KinStep } from "./kinship";
import { parseKinPhrase, type KinPhrase } from "./kin-phrase";
import { textLang } from "@/lib/interview/lang-words";
import { lowerIn, sameAny } from "@/lib/i18n/case";
import { countsSpouses, sameGivenName, spouseOwner, type SpouseOwner } from "./whose-spouse";

export type TreePerson = Pick<
  FamilyEntity,
  "id" | "family_id" | "kind" | "name_ru" | "name_ko" | "description" | "story_ids" | "source" | "birth_year" | "death_year" | "gender" | "same_as"
> &
  Partial<Pick<FamilyEntity, "photo_url" | "birth_place">>;
export type TreeEdge = Pick<FamilyRelation, "from_entity_id" | "to_entity_id" | "kind" | "source">;
export type TreeStoryteller = Pick<Storyteller, "id" | "name" | "name_ko" | "birth_year" | "death_year" | "photo_url" | "created_at"> &
  Partial<Pick<Storyteller, "birth_place" | "gender">> & {
  entity_id?: string | null;
};
export interface TreeChapter {
  id: string;
  storyteller_id: string;
  /** #457: year — год даты (рождение человека древа — из facts, если однозначно) */
  facts: (Pick<StoryFact, "type" | "value" | "relation"> & Partial<Pick<StoryFact, "year">>)[] | null;
  /** #416: вопрос банка (love-01 «Как вы познакомились с мужем или женой?» → человек ответа — супруг) */
  question_id?: string | null;
  /** #416: русский текст главы — обращения «апа», «омани» к маме без имени */
  text_ru?: string | null;
}

/** #416: ответы на эти вопросы — о супруге: единственный человек ответа без родства — муж / жена */
export const SPOUSE_QUESTIONS = new Set(["love-01", "love-02"]);

/** #416: обращения к родителям без имени, которые ищем в тексте глав (только если мамы / папы на древе ещё нет) */
const PARENT_ADDRESS = ["апа", "апам", "анам", "омани", "оммани", "аммони", "аппади", "абоди", "көке", "коке", "көкем", "әкем", "мама", "папа"];
/**
 * Л9a (#1387): обращения к родителям в главе на uk / en / ko (Л6a: древо читает главу на языке рассказа) → слово родства
 * parseKin. Русский и казахский текст — только PARENT_ADDRESS, как раньше. en «my mother» — как «мама» (так о маме и пишут).
 */
/** ТР3: турецкое слово родства целиком, с окончанием («annemin», «babacığım», «dedemle»); «annesi» («его мать»), «anneanne» — не «anne». */
const trWord = (stems: string) => new RegExp(`(?:^|[^\\p{L}])(?:${stems})${TR_KIN_TAIL}(?=$|[^\\p{L}])`, "u");

const OTHER_ADDRESS: Readonly<Record<"uk" | "en" | "ko" | "tr", readonly [RegExp, string][]>> = {
  uk: [
    [/(?:^|[^\p{L}'’])(?:тато|тату|тата|татко|татові|батько|батька|батькові)(?=$|[^\p{L}'’])/iu, "тато"],
    [/(?:^|[^\p{L}'’])(?:мама|мамо|мами|мамі|маму|ненька|неньку)(?=$|[^\p{L}'’])/iu, "мама"],
  ],
  en: [
    [/\b(?:mom|mum|mommy|mummy|mama|my mother)\b/iu, "mother"],
    [/\b(?:dad|daddy|papa|my father)\b/iu, "father"],
  ],
  ko: [
    [new RegExp(`(?:^|[^가-힣])(?:엄마|어머니|어머님)${KO_PARTICLE}(?=$|[^가-힣])`, "u"), "어머니"],
    [new RegExp(`(?:^|[^가-힣])(?:아빠|아버지|아버님)${KO_PARTICLE}(?=$|[^가-힣])`, "u"), "아버지"],
  ],
  // ТР3: текст уже в турецком регистре (lowerIn «tr»); голое «anne» здесь можно — текст турецкий, это не имя Anne.
  // Деды («babaanne», «dede») parseKin читает как grandparent — узлом родителя не станут (только parent ниже).
  tr: [
    [trWord("anne|anam|anacığım"), "annem"],
    [trWord("baba|babacığım"), "baba"],
    [trWord("babaanne"), "babaanne"],
    [trWord("anneanne"), "anneanne"],
    [trWord("nine"), "ninem"],
    [trWord("dede"), "dede"],
  ],
};

/** ТР3: глава по-турецки — латиница с турецкими буквами (textLang видит в ней en). */
const TR_TEXT = /[çğıöşüÇĞİÖŞÜ]/;

/** Слова родителей, к которым обращается глава: русская / казахская — PARENT_ADDRESS по словам, uk / en / ko / tr — OTHER_ADDRESS. */
function parentAddresses(text: string): string[] {
  const lang = textLang(text);
  if ((lang === "en" || (lang as string) === "tr") && TR_TEXT.test(text)) {
    const t = lowerIn(text, "tr");
    return OTHER_ADDRESS.tr.filter(([re]) => re.test(t)).map(([, w]) => w);
  }
  if (lang === "uk" || lang === "en" || lang === "ko") return OTHER_ADDRESS[lang].filter(([re]) => re.test(text)).map(([, w]) => w);
  const words = new Set(text.toLowerCase().replace(/ё/g, "е").split(/[^\p{L}]+/u));
  return PARENT_ADDRESS.filter((w) => words.has(w));
}

export interface TreeSource {
  familyId: string;
  /**
   * U3 (флаг book_assembler): склейка людей и подписи по слову семьи. Человек без имени («Амани», «мама») и названный
   * («Пак Ён Сук», мама) с той же ролью у того же рассказчика — один человек (same_as); человек без имени подписан
   * словом семьи («Хальмони»). Нет / false — как раньше.
   */
  assembler?: boolean;
  /**
   * Р1в (#1688, флаг kin_phrases): составное родство — «дочь брата» племянница, а не дочь; непонятое («крёстный», «мать
   * внуков») в прямую родню не ставим. Нет / false — как раньше: первое слово родства.
   */
  kin?: boolean;
  /** Р1г (#1689, флаг tree_order): люди в ряду — по году рождения, упоминанию в главах, имени. Нет / false — как раньше */
  ordered?: boolean;
  /** Р1в: чья это семья — по ней loadTree решает флаги древа. Нет (тестовое хранилище) — флаги древа выключены */
  family?: { labs: string[] | null; source: FamilySource };
  /** Р1в: чьё родство не поняли — id человека → как сказано в рассказе; уточнит семья («Ещё в рассказах») */
  unclear?: Record<string, string>;
  /** #2013: чужие мужья и жёны («Аиша вернулась с мужем») — на древе без подписи «муж» */
  notMine?: string[];
  storytellers: TreeStoryteller[];
  /** Весь словарь семьи (люди, места, слова) */
  entities: TreePerson[];
  chapters: TreeChapter[];
  relations: TreeEdge[];
}

/** Кто кем приходится рассказчику (narrator — id человека древа, который рассказчик). */
export interface Claim {
  person: string;
  narrator: string;
  kin: Kin;
}

export interface TreePlan {
  /** Новые люди словаря (kind=person, source=auto) — с заранее выданным id, чтобы на них ссылались рёбра */
  people: (Omit<TreePerson, "same_as"> & { kind: "person" })[];
  /** Пол из слова родства — только где пусто; пол рассказчика — по всем его рассказам (#2014): null — рассказы спорят */
  genders: { id: string; gender: TreeGender | null }[];
  /** storytellers.entity_id */
  links: { storytellerId: string; entityId: string }[];
  edges: (TreeEdge & { source: "auto" })[];
  /** Все утверждения о родстве (для подписей и рядов у людей без рёбер) */
  claims: Claim[];
  /** U3 (флаг book_assembler): «это один человек» — человек без имени → названный с той же ролью */
  merges?: { id: string; into: string }[];
  /** Р1в (флаг kin_phrases): родство есть, но не понято — id → слова рассказа */
  unclear?: Record<string, string>;
  /** #2013: чужие мужья и жёны из рассказов — id */
  notMine?: string[];
  /** Р1в: чьё это место — связь → человек, которого ею поставили */
  subjects?: Map<string, string>;
  /** Р1в: прежние связи автоматики по неверно понятому родству («дочь брата» — дочь; #2013 — муж соседки): не показываем, из базы не удаляем */
  stale?: TreeEdge[];
}

const edgeKey = (e: TreeEdge) => `${e.from_entity_id}|${e.to_entity_id}|${e.kind}|${e.source}`;

/** Р1в: одно и то же родство. У составного сверяем и путь: «дочь брата» и «дочь сестры» — разные люди. */
function sameKin(a: Kin, b: Kin): boolean {
  if (a.role !== b.role || (a.gender ?? null) !== (b.gender ?? null) || (a.side ?? null) !== (b.side ?? null)) return false;
  if (a.role === "far" && a.path !== b.path) return false;
  return !a.steps || !b.steps || JSON.stringify(a.steps) === JSON.stringify(b.steps);
}

/** Главная запись для «это один человек»: идём по same_as (с защитой от петли). */
export function canonical(people: Map<string, Pick<TreePerson, "same_as">>, id: string): string {
  let cur = id;
  const seen = new Set<string>();
  while (!seen.has(cur)) {
    seen.add(cur);
    const next = people.get(cur)?.same_as;
    if (!next || !people.has(next)) return cur;
    cur = next;
  }
  return cur;
}

/** Он / она по имени рассказчика: отчество или «бабушка / дедушка»; корейские имена не различаем. */
export function guessGender(name: string): TreeGender | null {
  const words = name.toLowerCase().replace(/ё/g, "е").split(/\s+/);
  if (words.some((w) => /(овна|евна|ична|инична)$/.test(w)) || words.includes("бабушка") || words.includes("мама")) return "f";
  if (words.some((w) => /(ович|евич|ич)$/.test(w)) || words.includes("дедушка") || words.includes("папа")) return "m";
  return null;
}

const ROLE_ORDER: Kin["role"][] = ["spouse", "parent", "sibling", "child", "grandparent", "auntuncle", "parentInLaw", "grandchild", "nephew", "childInLaw"];

export function planTree(src: TreeSource, newId: () => string = () => crypto.randomUUID(), subjects?: Map<string, string>): TreePlan {
  const plan: TreePlan = { people: [], genders: [], links: [], edges: [], claims: [], ...(subjects ? { subjects } : {}) };
  const all: TreePerson[] = [...src.entities];
  const byId = new Map(all.map((e) => [e.id, e]));
  const persons = () => all.filter((e) => e.kind === "person");
  const canon = (id: string) => canonical(byId, id);
  const findPerson = (name: string) => persons().find((e) => sameEntity(e.name_ru, name)) ?? null;
  // Р1в (флаг kin_phrases): то же слово родства прежним разбором — чтобы узнать, какие связи в базе остались от него
  const old = src.kin ? oldPlan(src) : null;
  const nameTaken = (name: string) => all.some((e) => sameAny(e.name_ru.trim(), name.trim()));

  const addPerson = (p: { name_ru: string; name_ko?: string | null; description: string | null; story_ids: string[]; gender: TreeGender | null; birth_year?: number | null; death_year?: number | null }): TreePerson | null => {
    if (!p.name_ru.trim() || nameTaken(p.name_ru)) return null;
    const row = {
      id: newId(),
      family_id: src.familyId,
      kind: "person" as const,
      name_ru: p.name_ru.trim(),
      name_ko: p.name_ko ?? null,
      description: p.description,
      story_ids: p.story_ids,
      source: "auto" as const,
      birth_year: p.birth_year ?? null,
      death_year: p.death_year ?? null,
      gender: p.gender,
    };
    plan.people.push(row);
    const full: TreePerson = { ...row, same_as: null };
    all.push(full);
    byId.set(full.id, full);
    return full;
  };

  // 1. рассказчик — человек древа
  const narratorOf = new Map<string, string>(); // storyteller.id → entity id
  const genderWas = new Map<string, TreeGender | null>(); // пол рассказчика в базе — до пересмотра
  for (const st of [...src.storytellers].sort((a, b) => a.created_at.localeCompare(b.created_at))) {
    let id = st.entity_id && byId.has(st.entity_id) ? st.entity_id : null;
    if (!id) {
      const hit = findPerson(st.name);
      const made = hit ?? addPerson({ name_ru: st.name, name_ko: st.name_ko, description: "рассказчик", story_ids: [], gender: st.gender ?? guessGender(st.name), birth_year: st.birth_year, death_year: st.death_year });
      if (!made) continue;
      id = made.id;
      plan.links.push({ storytellerId: st.id, entityId: id });
    }
    // #415: пол рассказчика → человек древа: поле /start, иначе формы глаголов в его ответах («родилась»)
    // #2014: считаем по всем рассказам и пересматриваем, когда их стало больше; рассказы спорят — по отчеству, иначе пусто
    // (подписи нейтральные). Поле /start и человека, которого правила семья, не трогаем
    const me = byId.get(canon(id));
    if (me) {
      if (!genderWas.has(me.id)) genderWas.set(me.id, me.gender ?? null);
      if (!me.gender || (!st.gender && me.source !== "family")) {
        const said = st.gender ? null : answersGender(src.chapters.filter((c) => c.storyteller_id === st.id).map((c) => c.text_ru));
        me.gender = st.gender ?? (said === "mixed" ? guessGender(st.name) : (said ?? me.gender ?? null));
      }
    }
    narratorOf.set(st.id, canon(id));
  }
  const onlyNarrator = narratorOf.size === 1 ? [...narratorOf.values()][0] : null;
  const chapterNarrator = new Map(src.chapters.map((c) => [c.id, narratorOf.get(c.storyteller_id) ?? null]));
  const narratorOfStories = (ids: string[]): string | null => ids.map((id) => chapterNarrator.get(id)).find((x): x is string => !!x) ?? onlyNarrator ?? null;

  // ---- Р1в: слово родства → кем приходится. Без флага — прежний разбор ----
  const unclear = new Map<string, string>();
  const later: { person: string; narrator: string | null; text: string; self: string }[] = [];
  let known: ReturnType<typeof knownPeople> | null = null;
  const phrase = (text: string | null | undefined, narrator: string | null, self: string, value = false): KinPhrase =>
    parseKinPhrase(text, { self, value, people: () => (known ??= knownPeople(src, canon)), narrator: narrator ? byId.get(narrator)?.name_ru : null });
  /** Кем приходится: сначала родство, потом само имя («отец», «Дочь брата») */
  const readKin = (relation: string | null | undefined, name: string | null, narrator: string | null, self: string): KinPhrase => {
    if (!src.kin) {
      const kin = parseKin(relation) ?? parseKin(name);
      return kin && { kin };
    }
    return phrase(relation, narrator, self) ?? phrase(name, narrator, self, true);
  };
  const kinOf = (got: KinPhrase): Kin | null => (got && got !== "unclear" && !got.of ? got.kin : null);
  /** Поставить утверждение; «жена Виктора» — жена Виктора, а не рассказчика; не поняли — запомнить слова рассказа */
  const claimPhrase = (person: string, narrator: string | null, got: KinPhrase, text: string, self: string) => {
    if (!got) return;
    if (got === "unclear") {
      unclear.set(person, unclear.get(person) ?? text);
      return;
    }
    if (!got.of) return claim(person, narrator, got.kin);
    const whose = got.of.startsWith("?") ? findPerson(got.of.slice(1))?.id : got.of;
    if (!whose) later.push({ person, narrator, text, self });
    else if (canon(whose) !== canon(person)) claim(person, canon(whose), got.kin);
  };

  // ---- #2013: «муж» в facts — чей: по словам рассказов рядом с именем ----
  const notMine = new Set<string>(); // кого не ставим супругом рассказчика
  const foreign = new Set<string>(); // из них — кого рассказ прямо называет чужим мужем или женой
  const owners = new Map<string, SpouseOwner>();
  /** Супруг рассказчика по всем его рассказам: хоть один говорит «мой» — свой; только чужой — чужой; иначе не ясно */
  const spouseOf = (person: string, narrator: string): SpouseOwner => {
    const key = `${narrator}|${person}`;
    const was = owners.get(key);
    if (was !== undefined) return was;
    const names = [...new Set(all.filter((e) => e.kind === "person" && canon(e.id) === person).map((e) => e.name_ru))];
    const mine = (n: string) => names.some((x) => sameEntity(x, n));
    let out: SpouseOwner = null;
    for (const ch of src.chapters) {
      if (chapterNarrator.get(ch.id) !== narrator) continue;
      const facts = (ch.facts ?? []).filter((f) => f.type === "person");
      const about = facts.filter((f) => factPeople(f).some(mine));
      if (!about.length) continue;
      if (about.some((f) => countsSpouses(f.relation))) out = "own";
      const others = [...facts.flatMap((f) => factPeople(f)), ...persons().filter((e) => !isKinOnlyName(e.name_ru)).map((e) => e.name_ru)].filter((n) => !mine(n) && !sameEntity(n, byId.get(narrator)?.name_ru ?? ""));
      for (const n of names) {
        const got = spouseOwner(ch.text_ru, n, others);
        if (got === "own" || (got && !out)) out = got;
      }
      if (out === "own") break;
    }
    owners.set(key, out);
    return out;
  };
  const isNarrator = new Set(narratorOf.values());
  function foreignSpouse(person: string, narrator: string): boolean {
    if (!isNarrator.has(narrator) || byId.get(person)?.source === "family" || spouseOf(person, narrator) !== "other") return false;
    notMine.add(person);
    foreign.add(person);
    return true;
  }

  const claims: Claim[] = [];
  const claim = (person: string, narrator: string | null, kin: Kin | null) => {
    if (!narrator || !kin) return;
    const p = canon(person);
    if (p === narrator) return;
    if (claims.some((c) => c.person === p && c.narrator === narrator)) return;
    if (kin.role === "spouse" && !kin.steps && foreignSpouse(p, narrator)) return;
    claims.push({ person: p, narrator, kin });
  };
  /** У рассказчика уже есть человек с этой ролью (другой, не except): второй «отец» без имени не нужен */
  const hasRole = (narrator: string, kin: Kin, except: string | null = null) =>
    claims.find((c) => c.narrator === narrator && c.person !== except && sameKin(c.kin, kin));
  /** Человек без имени («отец», «омани»), чья роль у рассказчика уже занята, — дубль, на древо не ставим */
  const duplicateKin = (name: string, kin: Kin | null, narrator: string | null, person: string | null) =>
    !!kin && !!narrator && isKinOnlyName(name) && !!hasRole(narrator, kin, person ? canon(person) : null);

  // 2. люди из facts глав (как словарь, #102): «отец» без имени — тоже человек
  const mentions = src.chapters.flatMap((ch) =>
    (ch.facts ?? []).filter((f) => f.type === "person").flatMap((f) => factPeople(f).map((name) => ({ ch, f, name }))),
  );
  // U3 (флаг book_assembler): сначала названные по имени во всех главах, потом «Амани» / «отец» без имени — иначе
  // безымянная мама из ранней главы вставала на древо рядом с мамой по имени из поздней
  if (src.assembler) mentions.sort((a, b) => Number(isKinOnlyName(a.name)) - Number(isKinOnlyName(b.name)));
  for (const { ch, f, name } of mentions) {
    const narrator = chapterNarrator.get(ch.id) ?? null;
    const got = readKin(f.relation, f.value, narrator, name);
    const kin = kinOf(got);
    let p = findPerson(name);
    if (duplicateKin(name, kin, narrator, p?.id ?? null)) continue;
    p ??= addPerson({ name_ru: name, description: f.relation?.trim() || null, story_ids: [ch.id], gender: kin?.gender ?? (got && got !== "unclear" ? got.kin.gender : null) });
    if (p) claimPhrase(p.id, narrator, got, f.relation?.trim() || f.value, name);
  }

  // 3. люди словаря с родством в описании («жена, бабушка внуков»)
  for (const e of persons()) {
    const narrator = narratorOfStories(e.story_ids ?? []);
    const got = readKin(e.description, isKinOnlyName(e.name_ru) || (src.kin && !/\s\p{Lu}/u.test(e.name_ru)) ? e.name_ru : null, narrator, e.name_ru);
    if (duplicateKin(e.name_ru, kinOf(got), narrator, e.id)) continue;
    claimPhrase(e.id, narrator, got, e.description?.trim() || e.name_ru, e.name_ru);
  }
  // «жена Виктора» сказано раньше, чем встретился сам Виктор: теперь все люди на месте
  for (const l of later.splice(0)) {
    const got = phrase(l.text, l.narrator, l.self);
    const whose = got && got !== "unclear" && got.of?.startsWith("?") ? findPerson(got.of.slice(1))?.id : null;
    if (got && got !== "unclear" && whose && canon(whose) !== canon(l.person)) claim(l.person, canon(whose), got.kin);
    else unclear.set(l.person, unclear.get(l.person) ?? l.text);
  }

  // 4. слова родства из словаря (корё мар, kz): «омани» в главах → у рассказчика есть мама
  for (const w of all.filter((e) => e.kind === "word")) {
    const kin = parseKin(w.name_ru);
    if (!kin || !["parent", "grandparent"].includes(kin.role) || !isKinOnlyName(w.name_ru)) continue;
    const narrator = narratorOfStories(w.story_ids ?? []);
    if (!narrator || hasRole(narrator, kin)) continue;
    const name = plainName(kin.role, kin.gender);
    const p = findPerson(name) ?? addPerson({ name_ru: name, description: `${name} (${w.name_ru})`, story_ids: [...(w.story_ids ?? [])], gender: kin.gender });
    if (p) claim(p.id, narrator, kin);
  }

  // 4б. #416: мама / папа без имени по обращению в тексте глав («апа», «омани», «мама») — если их на древе ещё нет:
  // узел «мама (апа)» без имени лучше, чем ничего (семья впишет имя)
  for (const ch of src.chapters) {
    const narrator = chapterNarrator.get(ch.id) ?? null;
    if (!narrator || !ch.text_ru) continue;
    for (const w of parentAddresses(ch.text_ru)) {
      const kin = parseKin(w);
      if (!kin || kin.role !== "parent" || hasRole(narrator, kin)) continue;
      const name = plainName(kin.role, kin.gender);
      const p = findPerson(name) ?? addPerson({ name_ru: name, description: w === name ? name : `${name} (${w})`, story_ids: [ch.id], gender: kin.gender });
      if (p) claim(p.id, narrator, kin);
    }
  }

  // 4в. #416: ответ на «Как вы познакомились с мужем или женой?» — единственный человек без родства в нём — супруг
  // (муж Серік в книге Ахметқызы: «На тое… Серик на домбре играл»). Только если супруга у рассказчика ещё нет.
  const answersOf = (narrator: string) => src.chapters.filter((c) => chapterNarrator.get(c.id) === narrator).map((c) => c.text_ru);
  for (const ch of src.chapters) {
    if (!ch.question_id || !SPOUSE_QUESTIONS.has(ch.question_id)) continue;
    const narrator = chapterNarrator.get(ch.id) ?? null;
    if (!narrator || claims.some((c) => c.narrator === narrator && c.kin.role === "spouse")) continue;
    if (src.relations.some((r) => r.kind === "spouse" && (canon(r.from_entity_id) === narrator || canon(r.to_entity_id) === narrator))) continue;
    const names = [...new Set((ch.facts ?? []).filter((f) => f.type === "person" && !readKin(f.relation, f.value, narrator, f.value)).flatMap((f) => factPeople(f)))];
    if (names.length !== 1) continue;
    const p = findPerson(names[0]!);
    if (!p || canon(p.id) === narrator || claims.some((c) => c.person === canon(p.id))) continue;
    const mine = byId.get(narrator)?.gender ?? genderFromAnswers(answersOf(narrator));
    const gender: TreeGender | null = mine === "f" ? "m" : mine === "m" ? "f" : (p.gender ?? null);
    if (gender && p.gender && p.gender !== gender) continue; // тот же пол, что у рассказчика по ответам — не угадываем
    claim(p.id, narrator, { role: "spouse", gender, side: null, gen: 0, ru: plainName("spouse", gender) });
  }

  // 4в′. #2013: супругов двое. «Коля» и «Николай Цой» — один муж под домашним и полным именем (same_as); о ком-то сказано «мой», а о
  // другом только слово «муж» — второй ждёт слова семьи («Ещё в рассказах»). Никто не назван своим — не выбираем, как раньше
  const placedByFamily = new Set(src.relations.filter((r) => r.source === "family").flatMap((r) => [canon(r.from_entity_id), canon(r.to_entity_id)]));
  const merges: { id: string; into: string }[] = [];
  /** Запись p — тот же человек, что into: новую не ставим, у прежней — same_as */
  const mergeInto = (p: TreePerson, into: string) => {
    const fresh = plan.people.findIndex((n) => n.id === p.id);
    if (fresh >= 0) {
      plan.people.splice(fresh, 1);
      all.splice(all.indexOf(p), 1);
      byId.delete(p.id);
    } else {
      p.same_as = into;
      merges.push({ id: p.id, into });
    }
  };
  for (const narrator of isNarrator) {
    const spouses = () => claims.filter((c) => c.narrator === narrator && c.kin.role === "spouse" && !c.kin.steps);
    const free = (id: string) => byId.get(id)?.source !== "family" && !placedByFamily.has(id);
    for (const c of spouses()) {
      const p = byId.get(c.person)!;
      const full = spouses().filter((o) => o !== c && sameGivenName(p.name_ru, byId.get(o.person)!.name_ru));
      if (full.length !== 1 || !free(p.id)) continue;
      claims.splice(claims.indexOf(c), 1);
      if (spouseOf(p.id, narrator) === "own") owners.set(`${narrator}|${full[0]!.person}`, "own");
      mergeInto(p, full[0]!.person);
    }
    const list = spouses();
    if (list.length < 2 || !list.some((c) => spouseOf(c.person, narrator) === "own")) continue;
    for (const c of list) {
      if (spouseOf(c.person, narrator) === "own" || !free(c.person)) continue;
      claims.splice(claims.indexOf(c), 1);
      notMine.add(c.person);
      if (!unclear.has(c.person)) unclear.set(c.person, c.kin.ru);
    }
  }
  if (merges.length) plan.merges = merges;

  // 4г. U3 (флаг book_assembler): человек без имени («Амани · мама»), чья роль у рассказчика уже занята человеком
  // с именем («Пак Ён Сук · мама»), — тот же человек: «это один человек» (same_as), на древе одна мама.
  // Только автоматика: человека, которого поставила или подписала семья, не склеиваем.
  if (src.assembler) {
    const familyEdge = new Set(src.relations.filter((r) => r.source === "family").flatMap((r) => [canon(r.from_entity_id), canon(r.to_entity_id)]));
    plan.merges = merges;
    const namedFor = (narrator: string, kin: Kin) =>
      claims.find(
        (o) =>
          o.narrator === narrator &&
          sameKin(o.kin, kin) &&
          !isKinOnlyName(byId.get(o.person)?.name_ru ?? ""),
      );
    for (const p of persons()) {
      if (p.same_as || p.source === "family" || familyEdge.has(p.id) || !isKinOnlyName(p.name_ru)) continue;
      const own = claims.find((c) => c.person === p.id);
      const narrator = own?.narrator ?? narratorOfStories(p.story_ids ?? []);
      const kin = own?.kin ?? kinOf(readKin(p.description, p.name_ru, narrator, p.name_ru));
      if (!narrator || !kin) continue;
      const named = namedFor(narrator, kin);
      if (!named || named.person === p.id) continue;
      if (own) claims.splice(claims.indexOf(own), 1);
      mergeInto(p, named.person);
    }
  }

  // Р1в: кого прежний разбор понял неверно. Его автосвязи — от той ошибки: не берём их (в базе остаются), новые строим ниже.
  // Человека, чьё место поставила семья, не трогаем: «Поставить на место» стирает его автосвязи. Если же прежняя связь цела, семья
  // только добавила к нему родню — место всё ещё от автоматики.
  const familyTouched = new Set(src.relations.filter((r) => r.source === "family").flatMap((r) => [canon(r.from_entity_id), canon(r.to_entity_id)]));
  const autoPlaced = new Set(src.relations.filter((r) => r.source === "auto").map((r) => old?.subjects?.get(edgeKey(r))));
  const misread = new Map<string, Kin>();
  for (const o of old?.claims ?? []) {
    const p = byId.has(o.person) ? canon(o.person) : null;
    if (!p || (familyTouched.has(p) && !autoPlaced.has(p))) continue;
    const now = claims.find((c) => c.person === p && c.narrator === canon(o.narrator)) ?? claims.find((c) => c.person === p);
    if (!now || now.narrator !== canon(o.narrator) || now.kin.role !== o.kin.role || now.kin.gender !== o.kin.gender) misread.set(p, o.kin);
  }
  // пол, который автоматика взяла из чужого слова («жены брат» → «жена»); по-новому пол не ясен («babamın kardeşi») — пусто
  for (const [id, was] of misread) {
    const p = byId.get(id)!;
    const claimed = claims.find((c) => c.person === id);
    const now = claimed?.kin.gender ?? null;
    if (!claimed || !p.gender || p.source === "family" || p.gender !== was.gender || p.gender === now) continue;
    p.gender = now;
    plan.genders.push({ id, gender: now });
  }

  // 5. пол из слова родства, где пусто
  for (const c of claims) {
    const p = byId.get(c.person);
    if (p && !p.gender && c.kin.gender) {
      p.gender = c.kin.gender;
      if (genderWas.has(p.id)) continue; // рассказчик — ниже
      if (!plan.people.some((n) => n.id === p.id)) plan.genders.push({ id: p.id, gender: c.kin.gender });
      else plan.people.find((n) => n.id === p.id)!.gender = c.kin.gender;
    }
  }

  // #2014: пол рассказчика пересмотрен — новому человеку сразу, прежнему — правкой в базе
  for (const [id, was] of genderWas) {
    const g = byId.get(id)?.gender ?? null;
    const fresh = plan.people.find((n) => n.id === id);
    if (fresh) fresh.gender = g;
    else if (g !== was) plan.genders = [...plan.genders.filter((x) => x.id !== id), { id, gender: g }];
  }

  // 6. рёбра
  const canonEdge = (r: TreeEdge): TreeEdge => ({ ...r, from_entity_id: canon(r.from_entity_id), to_entity_id: canon(r.to_entity_id) });
  // #2013: автосвязи чужого мужа — с рассказчицей и её детьми — тоже от ошибки; связи, которые он заслужил иначе, строятся ниже заново
  const stays = new Set(claims.map((c) => c.person));
  for (const p of notMine) if (stays.has(p) || familyTouched.has(p) || !byId.has(p)) notMine.delete(p);
  const wrong = (id: string) => misread.has(canon(id)) || notMine.has(canon(id));
  const isStale = (r: TreeEdge) => r.source === "auto" && (wrong(r.from_entity_id) || wrong(r.to_entity_id));
  let stale = src.relations.filter(isStale);
  const edges: TreeEdge[] = src.relations.filter((r) => !isStale(r)).map(canonEdge);
  const has = (kind: FamilyRelationKind, a: string, b: string) =>
    edges.some((e) => e.kind === kind && ((e.from_entity_id === a && e.to_entity_id === b) || (kind !== "parent" && e.from_entity_id === b && e.to_entity_id === a)));
  /** subject — кого ставит автоматика (человек из утверждения): если его место поправила семья — не трогаем */
  const addEdge = (kind: FamilyRelationKind, a: string | undefined, b: string | undefined, subject: string) => {
    if (!a || !b) return;
    const x = canon(a);
    const y = canon(b);
    if (x === y || (familyTouched.has(canon(subject)) && !misread.has(canon(subject))) || has(kind, x, y)) return;
    if (kind === "parent" && has("parent", y, x)) return; // не делаем петлю «родитель своего родителя»
    const e = { from_entity_id: x, to_entity_id: y, kind, source: "auto" as const };
    edges.push(e);
    plan.subjects?.set(edgeKey(e), canon(subject));
    // Р1в: такая связь уже есть в базе и верна и по-новому — оставляем её
    const kept = stale.filter((r) => edgeKey(canonEdge(r)) === edgeKey(e));
    if (kept.length) stale = stale.filter((r) => !kept.includes(r));
    else plan.edges.push(e);
  };
  const gender = (id: string) => byId.get(id)?.gender ?? null;
  const parentsOf = (id: string) => edges.filter((e) => e.kind === "parent" && e.to_entity_id === id).map((e) => e.from_entity_id);
  const childrenOf = (id: string) => edges.filter((e) => e.kind === "parent" && e.from_entity_id === id).map((e) => e.to_entity_id);
  const pairOf = (kind: FamilyRelationKind, id: string) =>
    edges.filter((e) => e.kind === kind && (e.from_entity_id === id || e.to_entity_id === id)).map((e) => (e.from_entity_id === id ? e.to_entity_id : e.from_entity_id));
  const one = (list: string[]) => (new Set(list).size === 1 ? list[0] : undefined);
  /** Главы, где человек упоминается (с записями «это один человек») */
  const storiesOf = (id: string) => all.filter((e) => canon(e.id) === id).flatMap((e) => e.story_ids ?? []);
  const sideParent = (n: string, side: Kin["side"]) => (side ? one(parentsOf(n).filter((p) => gender(p) === (side === "mother" ? "f" : "m"))) : undefined);

  /**
   * Р1в: составное родство — идём по шагам от рассказчика («внук брата»: брат → его ребёнок) и вешаем связь, только если на каждом
   * шаге один подходящий человек. Кого-то нет или их двое — человек остаётся в своём ряду с верной подписью, без связи.
   */
  const stepTo = (from: string, { k, g, name }: KinStep): string | undefined => {
    const near =
      k === "P" ? parentsOf(from)
      : k === "C" ? childrenOf(from)
      : k === "S" ? pairOf("spouse", from)
      : [...pairOf("sibling", from), ...parentsOf(from).flatMap(childrenOf).filter((x) => x !== from)];
    const fit = [...new Set(near)].filter((x) => (!g || gender(x) === g) && (!name || sameEntity(byId.get(x)?.name_ru.split(/\s+/).find((w) => sameEntity(w, name)) ?? "", name)));
    return one(fit);
  };
  const walk = (c: Claim) => {
    let at: string | undefined = c.narrator;
    for (const step of c.kin.steps!.slice(0, -1)) at = at && stepTo(at, step);
    if (!at || at === c.person) return;
    const last = c.kin.steps!.at(-1)!.k;
    if (last === "P") addEdge("parent", c.person, at, c.person);
    else if (last === "C") addEdge("parent", at, c.person, c.person);
    else if (last === "S") addEdge("spouse", at, c.person, c.person);
    else {
      addEdge("sibling", at, c.person, c.person);
      for (const par of parentsOf(at)) addEdge("parent", par, c.person, c.person);
    }
  };
  const chains = claims.filter((c) => c.kin.steps).sort((a, b) => a.kin.steps!.length - b.kin.steps!.length);

  // Р1в: цепочка опирается на связи, найденные раньше, — повторяем, пока находятся новые (без флага — ровно два прохода, как было)
  for (let pass = 0, before = -1; pass < 2 || (chains.length > 0 && pass < 8 && edges.length !== before); pass++) {
    before = edges.length;
    for (const role of ROLE_ORDER) {
      for (const c of claims.filter((x) => x.kin.role === role && !x.kin.steps)) {
        const n = c.narrator;
        const x = c.person;
        switch (role) {
          case "spouse":
            addEdge("spouse", n, x, x);
            break;
          case "parent":
            addEdge("parent", x, n, x);
            break;
          case "sibling":
            addEdge("sibling", n, x, x);
            for (const par of parentsOf(n)) addEdge("parent", par, x, x); // брат — ребёнок тех же родителей
            break;
          case "child":
            addEdge("parent", n, x, x);
            addEdge("parent", one(pairOf("spouse", n)), x, x);
            break;
          case "grandparent":
            addEdge("parent", x, sideParent(n, c.kin.side), x);
            break;
          case "auntuncle":
            addEdge("sibling", x, sideParent(n, c.kin.side), x);
            break;
          case "parentInLaw":
            addEdge("parent", x, one(pairOf("spouse", n)), x);
            break;
          case "grandchild": {
            // #416: детей несколько — родитель тот, кого вспоминают в той же главе («Тұсаукесер у внука Әлихана. Айжан сказала…»)
            const kids = childrenOf(n);
            const mine = new Set(storiesOf(x));
            addEdge("parent", one(kids) ?? one(kids.filter((k) => storiesOf(k).some((st) => mine.has(st)))), x, x);
            break;
          }
          case "nephew":
            addEdge("parent", one(pairOf("sibling", n)), x, x);
            break;
          case "childInLaw":
            addEdge("spouse", one(childrenOf(n)), x, x);
            break;
        }
      }
    }
    for (const c of chains) walk(c);
  }
  // двое родителей разного пола — супруги
  for (const id of new Set(edges.filter((e) => e.kind === "parent").map((e) => e.to_entity_id))) {
    const [a, b, ...rest] = [...new Set(parentsOf(id))];
    if (a && b && !rest.length && gender(a) && gender(b) && gender(a) !== gender(b) && !familyTouched.has(a)) addEdge("spouse", a, b, b);
  }

  plan.claims = claims;
  if (foreign.size) plan.notMine = [...foreign].filter((id) => notMine.has(id));
  if (src.kin) {
    const placed = new Set([...claims.map((c) => c.person), ...familyTouched, ...narratorOf.values()]);
    plan.unclear = Object.fromEntries([...unclear].filter(([id]) => byId.has(id) && !placed.has(canon(id))).map(([id, text]) => [canon(id), text]));
    plan.stale = stale;
  } else if (stale.length) plan.stale = stale; // #2013: чужой муж — и без флага
  return plan;
}

/** Р1в: люди семьи по именам — чтобы понять «жена Виктора». «?имя» — назван в главе, но на древе его ещё нет. */
function knownPeople(src: TreeSource, canon: (id: string) => string): { id: string; name: string }[] {
  const out = src.entities.filter((e) => e.kind === "person" && !isKinOnlyName(e.name_ru)).map((e) => ({ id: canon(e.id), name: e.name_ru }));
  for (const f of src.chapters.flatMap((c) => c.facts ?? [])) {
    if (f.type !== "person") continue;
    for (const name of factPeople(f)) if (!isKinOnlyName(name) && !out.some((p) => sameEntity(p.name, name))) out.push({ id: `?${name}`, name });
  }
  return out;
}

/** Р1в: кем считал людей прежний разбор — только если в семье есть слова, которые новый понимает иначе. */
function oldPlan(src: TreeSource): TreePlan | null {
  if (!src.relations.some((r) => r.source === "auto")) return null; // древо ещё не собирали — исправлять нечего
  const texts = new Set([
    ...src.chapters.flatMap((c) => (c.facts ?? []).filter((f) => f.type === "person").flatMap((f) => [f.relation, f.value])),
    ...src.entities.filter((e) => e.kind === "person").flatMap((e) => [e.description, e.name_ru]),
  ]);
  const differs = [...texts].some((t) => {
    const was = parseKin(t);
    if (!was) return false;
    const now = parseKinPhrase(t);
    return !now || now === "unclear" || now.kin.role !== was.role || now.kin.gender !== was.gender;
  });
  if (!differs) return null;
  let n = 0;
  // связи — как если бы семья ничего не правила: по ним видно, чьё место в базе от автоматики
  return planTree({ ...src, kin: false, relations: [], entities: src.entities.map((e) => ({ ...e })) }, () => `was-${++n}`, new Map());
}

/** Применить план к данным в памяти (для чтения древа без записи и для тестов). */
export function applyPlan(src: TreeSource, plan: TreePlan): TreeSource {
  const genders = new Map(plan.genders.map((g) => [g.id, g.gender]));
  const links = new Map(plan.links.map((l) => [l.storytellerId, l.entityId]));
  const merges = new Map((plan.merges ?? []).map((m) => [m.id, m.into]));
  const stale = new Set((plan.stale ?? []).map(edgeKey));
  return {
    ...src,
    storytellers: src.storytellers.map((s) => (links.has(s.id) ? { ...s, entity_id: links.get(s.id)! } : s)),
    entities: [
      ...src.entities.map((e) => {
        const g = genders.has(e.id) ? { ...e, gender: genders.get(e.id) ?? null } : e;
        return merges.has(e.id) ? { ...g, same_as: merges.get(e.id)! } : g;
      }),
      ...plan.people.map((p) => ({ ...p, same_as: null })),
    ],
    ...(plan.unclear ? { unclear: plan.unclear } : {}),
    ...(plan.notMine?.length ? { notMine: plan.notMine } : {}),
    relations: [...(plan.stale?.length ? src.relations.filter((r) => !stale.has(edgeKey(r))) : src.relations), ...plan.edges],
  };
}

export function planIsEmpty(plan: TreePlan): boolean {
  return !plan.people.length && !plan.genders.length && !plan.links.length && !plan.edges.length && !plan.merges?.length;
}
