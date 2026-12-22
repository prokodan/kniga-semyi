// Р5а (docs/v3/ROD.md §3.4, §10.8): правила показа людей ДРУГОЙ семье — единственное место, где решается «видно / что видно».
// Меняются настройкой, без правки экранов. Не задано, опечатка, данных не хватает — самый строгий вариант.
// Экран, сборка древа и счётчики людей берут решение отсюда (personView); сами год смерти, возраст и согласие не смотрят.
import { env } from "@/lib/env";

/** Живые: all — все; consent — только с согласия человека; deceased — только умершие (строгий вариант). */
export const LIVING_RULES = ["all", "consent", "deceased"] as const;
/** Дети: name — имя и родство, без годов; none — не показывать (строгий вариант). */
export const CHILDREN_RULES = ["name", "none"] as const;
export type LivingRule = (typeof LIVING_RULES)[number];
export type ChildrenRule = (typeof CHILDREN_RULES)[number];
export interface DisplayRules {
  living: LivingRule;
  children: ChildrenRule;
}

export const STRICTEST: DisplayRules = { living: "deceased", children: "none" };

/** Текст настройки → правила. Каждое правило отдельно: ошибка в одном не ослабляет и не портит другое. */
export function parseRules(living: string | undefined, children: string | undefined): DisplayRules {
  const l = living?.trim().toLowerCase();
  const c = children?.trim().toLowerCase();
  return {
    living: LIVING_RULES.find((x) => x === l) ?? STRICTEST.living,
    children: CHILDREN_RULES.find((x) => x === c) ?? STRICTEST.children,
  };
}

/** Правила этого сайта: ROD_SHOW_LIVING, ROD_SHOW_CHILDREN. Читаем при каждом вызове, как флаги. */
export function displayRules(): DisplayRules {
  return parseRules(env.rodShowLiving(), env.rodShowChildren());
}

/**
 * Версии текстов: предупреждение владельцу перед показом книги Роду (§6, шаг 2) и согласие человека. Текст изменился по смыслу —
 * новая версия здесь, и прежнее согласие больше не действует: его просят заново.
 */
export const ROD_TEXT_VERSIONS = { warning: "2026-12-23", person: "2026-12-23" } as const;
export type RodTextKind = keyof typeof ROD_TEXT_VERSIONS;

/** Действует ли согласие: не отозвано и дано на нынешний текст. */
export function consentValid(kind: RodTextKind, c: { text_version: string; revoked_at: string | null } | null | undefined): boolean {
  return Boolean(c && !c.revoked_at && c.text_version === ROD_TEXT_VERSIONS[kind]);
}

/** Что известно о человеке его книге. Чужих данных здесь быть не должно: правила применяются к карточке каждой книги отдельно. */
export interface PersonFacts {
  birth_year?: number | null;
  death_year?: number | null;
  /** «Умер, год неизвестен» */
  deceased?: boolean | null;
  /** Поколений вниз от рассказчика книги: 0 — он сам, братья, супруг; 1 — дети; 2 — внуки. Не знаем — не передаём. */
  generation?: number | null;
}

export interface PersonContext {
  rules: DisplayRules;
  now: Date;
  /** «Скрыть от Рода» (rod_hidden) */
  hidden: boolean;
  /** «Не показывать детей Роду» у этой книги (rod_members.hide_children) */
  hideChildren: boolean;
  /** Есть действующее согласие этого человека (consentValid) */
  consent: boolean;
}

/** Нет ни отметки, ни года смерти — человек живой (решение Данила). */
export const isAlive = (p: PersonFacts): boolean => !p.deceased && !p.death_year;

const ADULT = 18;

/**
 * Младше 18 (§3.4). Знаем только год, поэтому весь год восемнадцатилетия человек ещё ребёнок. Года рождения нет — ребёнок, если он
 * на два поколения и больше ниже рассказчика; поколения тоже не знаем — тоже ребёнок (строже). Умерший — ребёнок, если до 18 не дожил
 * или по данным не понять, что дожил, а сейчас ему всё ещё было бы меньше 18.
 */
export function isChild(p: PersonFacts, now: Date): boolean {
  const year = now.getUTCFullYear();
  if (p.birth_year) return year - p.birth_year <= ADULT;
  if (p.death_year && year - p.death_year > ADULT) return false; // умер больше 18 лет назад — сейчас был бы взрослым
  return p.generation == null || p.generation >= 2;
}

/** hide — человека для Рода нет (и в счётчиках); name — имя и родство без годов; full — ещё и годы жизни, пол. */
export type PersonView = "hide" | "name" | "full";

export function personView(p: PersonFacts, c: PersonContext): PersonView {
  if (c.hidden) return "hide";
  const { living, children } = c.rules;
  if (isAlive(p)) {
    if (living === "deceased") return "hide";
    if (living === "consent" && !c.consent) return "hide";
    if (living !== "all" && living !== "consent") return "hide";
  }
  if (isChild(p, c.now)) return children === "name" && !c.hideChildren ? "name" : "hide";
  return "full";
}
