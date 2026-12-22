// Р1в (#1688): родство, сказанное двумя словами («дочь брата», «внук брата», «брат жены»), — по одной вымышленной семье на
// язык рассказа. Родство — словами рассказчика, как его отдаёт конвейер; часть слов понять нельзя нарочно («крёстный», «мать внуков»).
// Люди вымышленные; только тесты.
import type { TreePerson, TreeSource } from "../build";

export type KinLang = "ru" | "koryo" | "uk" | "kk" | "en" | "ko" | "tr" | "mixed";

type Said = [name: string, relation: string];
interface Told {
  narrator: string;
  gender: "f" | "m";
  born: number;
  /** Главы: кто назван и какими словами */
  chapters: Said[][];
}

const FAMILIES: Record<KinLang, Told> = {
  ru: {
    narrator: "Ларин Захар",
    gender: "m",
    born: 1940,
    chapters: [
      [["Ларина Ульяна", "жена"], ["Ларин Фёдор", "брат"], ["Ларин Егор", "сын"]],
      [["Ларина Майя", "внучка"], ["Ларина Инга", "дочь брата"], ["Ларин Савва", "внук брата"], ["Ларина Рената", "жена брата"]],
      [["Быков Глеб", "брат жены"], ["Быкова Агния", "мать жены"], ["Ларин Прохор", "отец"], ["Ларин Тихон", "отца брат"]],
      // понять нельзя: у внуков две бабушки, крёстный — не родня, у жены Виктора нет самого Виктора
      [["Сомова Эльза", "мать внуков"], ["Рогов Назар", "крёстный сына"], ["Чижова Нора", "жена Виктора"], ["Юрьева Тая", "учительница"]],
    ],
  },
  // корё мар в русской речи: слова родства не склоняются
  koryo: {
    narrator: "Ли Вера",
    gender: "f",
    born: 1938,
    chapters: [
      [["Ли Сан Ир", "аппади"], ["Тен Анна", "омани"], ["Ли Матвей", "брат"], ["Ким Аркадий", "муж"]],
      [["Ли Роза", "дочь брата"], ["Ким Прасковья", "омани мужа"], ["Ли Пен Су", "брат аппади"], ["Тен Ок Сун", "мать омани"], ["Ли Тимур", "внук оппы"]],
    ],
  },
  uk: {
    narrator: "Гончар Остап",
    gender: "m",
    born: 1942,
    chapters: [
      [["Гончар Леся", "дружина"], ["Гончар Данило", "брат"], ["Гончар Соломія", "донька"]],
      [["Гончар Мирослава", "донька брата"], ["Гончар Назар", "онук брата"], ["Кравець Богдан", "брат дружини"], ["Гончар Устим", "батьків брат"]],
    ],
  },
  kk: {
    narrator: "Сәрсен Айгүл",
    gender: "f",
    born: 1945,
    chapters: [
      [["Сәрсен Омар", "әкем"], ["Сәрсен Ерлан", "ағам"], ["Нұрлан", "күйеуім"], ["Дәурен", "ұлым"]],
      [["Сәрсен Бақыт", "әкемнің інісі"], ["Сәрсен Жанна", "ағамның қызы"], ["Сәрсен Алихан", "ағамның немересі"], ["Күләш", "күйеуімнің апасы"], ["Рысбек", "жиен"]],
    ],
  },
  en: {
    narrator: "Harper Edith",
    gender: "f",
    born: 1939,
    chapters: [
      [["Harper George", "husband"], ["Mills Arthur", "my brother"], ["Harper Susan", "daughter"]],
      [["Mills Clara", "my brother's daughter"], ["Mills Owen", "grandson of my brother"], ["Harper Frank", "husband's brother"], ["Bell Walter", "godfather"], ["Mills Rose", "sister-in-law"]],
    ],
  },
  ko: {
    narrator: "한영자",
    gender: "f",
    born: 1941,
    chapters: [
      [["박상철", "남편"], ["한민수", "오빠"], ["박지훈", "아들"]],
      [["한수빈", "오빠의 딸"], ["한도윤", "오빠의 손자"], ["박상호", "남편의 형"], ["한태식", "아버지의 형"], ["최말순", "친척"]],
    ],
  },
  tr: {
    narrator: "Yıldız Kemal",
    gender: "m",
    born: 1944,
    chapters: [
      [["Yıldız Emine", "eşim"], ["Yıldız Hasan", "erkek kardeşim"], ["Yıldız Murat", "oğlum"]],
      [["Yıldız Selin", "erkek kardeşimin kızı"], ["Yıldız Can", "erkek kardeşimin torunu"], ["Demir Orhan", "eşimin erkek kardeşi"], ["Yıldız Nuri", "babamın kardeşi"], ["Kaya Ayla", "yenge"]],
    ],
  },
  // рассказ вперемешку: родство в одной главе — на двух языках
  mixed: {
    narrator: "Пак Елизар",
    gender: "m",
    born: 1937,
    chapters: [
      [["Пак Мария", "жена"], ["Пак Роман", "ағам"], ["Пак Ирина", "дочь"]],
      [["Пак Дина", "дочь брата"], ["Пак Руслан", "ағамның немересі"], ["Ни Виктор", "брат жены"], ["Ни Олеся", "жена Виктора"]],
    ],
  },
};

const LANGS = Object.keys(FAMILIES) as KinLang[];
const uuid = (n: number) => `00000000-0000-4000-8000-${n.toString(16).padStart(12, "0")}`;
const base = (lang: KinLang) => 0xb1000 + LANGS.indexOf(lang) * 0x100;

export const KIN_LANGS = LANGS;
export const kinStorytellerId = (lang: KinLang) => uuid(base(lang) + 1);

/** Семья, как её отдаёт база до первого открытия древа: рассказчик и люди глав в словаре, связей ещё нет. */
export function kinFamily(lang: KinLang): TreeSource {
  const f = FAMILIES[lang];
  const at = base(lang);
  const familyId = uuid(at);
  const said = f.chapters.flatMap((c, i) => c.map(([name, relation]) => ({ name, relation, story: `${lang}-${i + 1}` })));
  return {
    familyId,
    assembler: true,
    storytellers: [
      { id: uuid(at + 1), name: f.narrator, name_ko: null, gender: f.gender, birth_year: f.born, death_year: null, photo_url: null, created_at: "2026-12-01T00:00:00Z", entity_id: null },
    ],
    entities: said.map(
      (p, i): TreePerson => ({
        id: uuid(at + 16 + i),
        family_id: familyId,
        kind: "person",
        name_ru: p.name,
        name_ko: null,
        description: p.relation,
        story_ids: [p.story],
        source: "auto",
        birth_year: null,
        death_year: null,
        gender: null,
        same_as: null,
      }),
    ),
    chapters: f.chapters.map((c, i) => ({
      id: `${lang}-${i + 1}`,
      storyteller_id: uuid(at + 1),
      question_id: null,
      text_ru: null,
      facts: c.map(([value, relation]) => ({ type: "person" as const, value, relation })),
    })),
    relations: [],
  };
}
