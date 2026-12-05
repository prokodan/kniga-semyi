// Чат D (#850, флаг chapter_polish): строка под названием книги — «Литературная запись по рассказам Николая Петровича».
// Имя и отчество — в родительном падеже по правилам русских имён; не нашли отчества или не умеем склонить — имя как есть
// после двоеточия («Литературная запись по рассказам: Ким Чер Су»), чтобы не исказить имя.
import type { NarratorGender } from "./narrator";

const MALE_PATRONYMIC = /^(\p{Lu}\p{Ll}+)(ович|евич|ич)$/u;
const FEMALE_PATRONYMIC = /^(\p{Lu}\p{Ll}+)(овна|евна|ична|инична)$/u;

/** Мужское имя в родительном: Николай → Николая, Сергей → Сергея, Иван → Ивана, Игорь → Игоря, Никита → Никиты, Илья → Ильи. */
function maleName(n: string): string | null {
  if (/[йь]$/.test(n)) return `${n.slice(0, -1)}я`;
  if (/[гкхжшщч]а$/.test(n)) return `${n.slice(0, -1)}и`;
  if (/а$/.test(n)) return `${n.slice(0, -1)}ы`;
  if (/я$/.test(n)) return `${n.slice(0, -1)}и`;
  if (/[бвгджзклмнпрстфхцчшщ]$/.test(n)) return `${n}а`;
  return null;
}

/** Женское имя в родительном: Анна → Анны, Ольга → Ольги, Мария → Марии, Любовь → Любови, Наталья → Натальи. */
function femaleName(n: string): string | null {
  if (/ия$/.test(n)) return `${n.slice(0, -1)}и`;
  if (/[гкхжшщч]а$/.test(n)) return `${n.slice(0, -1)}и`;
  if (/а$/.test(n)) return `${n.slice(0, -1)}ы`;
  if (/я$/.test(n)) return `${n.slice(0, -1)}и`;
  if (/ь$/.test(n)) return `${n.slice(0, -1)}и`;
  return null;
}

/** «Имя Отчество» в родительном падеже из полного имени рассказчика (порядок слов любой) или null. */
export function nameGenitive(fullName: string, gender: NarratorGender = null): string | null {
  const words = fullName.replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  for (let i = 1; i < words.length; i++) {
    const pat = words[i]!;
    const name = words[i - 1]!;
    if (!/^\p{Lu}\p{Ll}+$/u.test(name)) continue;
    const male = MALE_PATRONYMIC.test(pat);
    const female = FEMALE_PATRONYMIC.test(pat);
    if (!male && !female) continue;
    if ((male && gender === "f") || (female && gender === "m")) return null;
    const n = male ? maleName(name) : femaleName(name);
    if (!n) return null;
    return `${n} ${male ? `${pat}а` : `${pat.slice(0, -1)}ы`}`;
  }
  return null;
}

/** Строка под названием книги. */
export function literaryLine(fullName: string, gender: NarratorGender = null): string {
  const g = nameGenitive(fullName, gender);
  return g ? `Литературная запись по рассказам ${g}` : `Литературная запись по рассказам: ${fullName.replace(/\s+/g, " ").trim()}`;
}
