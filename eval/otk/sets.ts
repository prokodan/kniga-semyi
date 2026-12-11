// ОТК: наборы личностей eval (docs/v2/QUALITY_OTK.md §2). Ворота флага — только «Полная книга»; «Языки» и «Трудные» —
// отдельные отчёты без голосования.
//   «Полная книга» — в каждом из восьми разделов ≥ 3 историй (OTK_THRESHOLDS.fullBookMinStories): четыре тестовые
//                    личности с ответами из таблиц и две личности интервью-симулятора в режиме «полная книга»
//                    (по три вопроса на раздел, сначала обязательные пункты костяка). Книга вышла неполной —
//                    личность в ворота не идёт, отчёт пишет почему.
//   «Языки»        — ru + ko, ru + kk и рассказ по-казахски (kk первым).
//   «Трудные»      — одна история в главе, односложные ответы и отказы, смешанная речь: то, на чём оценщик раньше
//                    ставил низкую оценку «книге из одной главы», — смотрим отдельно и в ворота не пускаем.
import { normalizePacks } from "@/content/packs";
import { BLOCKS } from "@/content/questions/blocks";
import { bankFor, levelFor, spineItemsForQuestion } from "@/content/questions/spine";
import { createQuestionBank, type QuestionBank } from "@/lib/interview/bank";
import { OTK_THRESHOLDS, type PersonaSetId } from "@/lib/otk/spec";
import { DEFAULT_CULTURE_PACKS, LIFE_BLOCKS } from "@/lib/types";

export interface SetMember {
  persona: string;
  sets: PersonaSetId[];
  /** Личность симулятора: столько вопросов на раздел (полная книга — 3; «одна история в главе» — 1) */
  perBlock?: number;
  /** Личность симулятора: первые N вопросов банка (как прежний eval — «книга из одной главы») */
  questions?: number;
  note: string;
}

export const OTK_PERSONAS: readonly SetMember[] = [
  { persona: "saule", sets: ["full-book", "langs"], note: "таблица · ru + kk · казахская семья" },
  { persona: "lyudmila", sets: ["full-book", "langs"], note: "таблица · ru + ko · корё-сарам" },
  { persona: "nikolai", sets: ["full-book"], note: "таблица · ru · уходит в сторону" },
  { persona: "oksana", sets: ["full-book"], note: "таблица · ru + kk · украинский слой" },
  { persona: "pak", sets: ["full-book"], perBlock: OTK_THRESHOLDS.fullBookMinStories, note: "симулятор, полная книга · говорит долго, уходит в сторону" },
  { persona: "serik", sets: ["full-book"], perBlock: OTK_THRESHOLDS.fullBookMinStories, note: "симулятор, полная книга · путает даты" },
  { persona: "kuljamal", sets: ["langs"], questions: 4, note: "симулятор · рассказ по-казахски (kk первым)" },
  { persona: "tsoi", sets: ["hard"], questions: 4, note: "симулятор · односложные ответы и отказы, одна глава" },
  { persona: "galina", sets: ["hard"], questions: 4, note: "симулятор · односложные ответы и отказы, одна глава" },
  { persona: "kim", sets: ["hard"], perBlock: 1, note: "симулятор · одна история в главе, смешанная речь (корё мар), путает даты" },
  { persona: "vera", sets: ["hard"], note: "таблица · короткие ответы, уточнение-повтор, рассказ об отце в «Работе» (чат Q1: #1083 #1084 #1085)" },
];

export const memberOf = (persona: string): SetMember => OTK_PERSONAS.find((m) => m.persona === persona) ?? { persona, sets: [], questions: 4, note: "вне наборов" };

export const personasOfSet = (set: PersonaSetId): string[] => OTK_PERSONAS.filter((m) => m.sets.includes(set)).map((m) => m.persona);

/**
 * «--personas» принимает ключи личностей и наборы: `@full-book`, `@langs`, `@hard`, `@all` (можно вперемешку через запятую).
 * Возвращает ключи без повторов в порядке OTK_PERSONAS; неизвестное имя набора — ошибка.
 */
export function resolvePersonas(spec: string, known: readonly string[]): string[] {
  const out: string[] = [];
  for (const raw of spec.split(",").map((s) => s.trim()).filter(Boolean)) {
    if (raw.startsWith("@")) {
      const id = raw.slice(1);
      if (id === "all") out.push(...OTK_PERSONAS.map((m) => m.persona));
      else if (id === "full-book" || id === "langs" || id === "hard") out.push(...personasOfSet(id));
      else throw new Error(`нет набора «${raw}» (есть: @full-book, @langs, @hard, @all)`);
    } else {
      if (!known.includes(raw)) throw new Error(`нет персонажа «${raw}»`);
      out.push(raw);
    }
  }
  const order = OTK_PERSONAS.map((m) => m.persona);
  return [...new Set(out)].sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99));
}

/**
 * Банк интервью «по N вопросов на раздел» (банк v2 по пакетам личности): сначала вопросы обязательных пунктов костяка,
 * потом остальные; порядок внутри раздела — как в банке. Так симулятор проходит ВСЕ восемь разделов, а не первые
 * четыре вопроса «Корней».
 */
export function perBlockBank(packs: readonly string[] | null | undefined, perBlock: number): QuestionBank {
  const layers = normalizePacks(packs?.length ? packs : DEFAULT_CULTURE_PACKS);
  const withKo = layers.includes("koryo");
  const all = bankFor(layers, "ru", { bookAssembler: true }).map((q) => (withKo ? q : { ...q, ko: "" }));
  const picked: typeof all = [];
  for (const block of LIFE_BLOCKS) {
    const own = all.filter((q) => q.block === block);
    const must = own.filter((q) => spineItemsForQuestion(q.id).some((i) => levelFor(i, layers) === "must"));
    const take = new Set([...must, ...own.filter((q) => !must.includes(q))].slice(0, perBlock).map((q) => q.id));
    picked.push(...own.filter((q) => take.has(q.id)));
  }
  return createQuestionBank(picked, withKo ? BLOCKS : BLOCKS.map((b) => ({ ...b, ko: "" })));
}
