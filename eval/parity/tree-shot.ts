// [Р1а, Р1в] Снимок древа для сторожей eval/parity: вымышленные семьи, база в памяти и «всё, что видит семья» — экран и PDF.
// Тест, который берёт этот файл, сам заглушает server-only (vi.mock) и после каждой проверки возвращает случайные id
// (vi.restoreAllMocks).
import { expect, vi } from "vitest";
import { loadTree, type LayoutOptions } from "@/lib/tree";
import { treeForBook } from "@/lib/tree/book";
import type { TreePerson, TreeSource } from "@/lib/tree/build";
import { bigFamily } from "@/lib/tree/fixtures/big-family";
import { brothersFamily } from "@/lib/tree/fixtures/brothers";
import { kazakhFamily, kimFamily, liFamily } from "@/lib/tree/fixtures/from-chapters";
import { generationsFamily } from "@/lib/tree/fixtures/generations";
import type { NewPerson, PersonPatch, TreeRepo } from "@/lib/tree/store";

/** Экран открывает древо со свёрнутыми дальними ветками (app/(family)/f/[token]/tree/page.tsx), PDF — без свёртки. */
export const SCREEN: LayoutOptions = { collapse: { open: [] } };
const LANGS = [["ru"], ["ru", "ko"], ["ru", "kk"]] as const;

const withAssembler = (src: TreeSource): TreeSource => ({ ...src, assembler: true }); // так отдают древо адаптеры базы

export const FAMILIES: Record<string, () => TreeSource> = {
  "Ким: из глав": kimFamily,
  "Ли Нина: из глав": liFamily,
  "казахская семья: из глав": kazakhFamily,
  "3 поколения": () => withAssembler(generationsFamily(3)),
  "5 поколений": () => withAssembler(generationsFamily(5)),
  "7 поколений": () => withAssembler(generationsFamily(7)),
  "40 человек": () => withAssembler(bigFamily()),
  "братья, книга дедушки: из глав": () => brothersFamily("grandfather", "story"),
  "братья, книга дедушки: руками": () => brothersFamily("grandfather", "family"),
  "братья, книга брата: из глав": () => brothersFamily("brother", "story"),
  "братья, книга брата: руками": () => brothersFamily("brother", "family"),
  "братья, оба в одной семье: из глав": () => brothersFamily("together", "story"),
  "братья, оба в одной семье: руками": () => brothersFamily("together", "family"),
};

/** База в памяти: то, что автосборка записала, следующее открытие читает обратно. */
export class MemRepo implements TreeRepo {
  constructor(public src: TreeSource) {}
  async load() {
    return structuredClone(this.src);
  }
  async insertPeople(rows: NewPerson[]) {
    this.src.entities.push(...rows.map((r): TreePerson => ({ ...r, same_as: r.same_as ?? null })));
    return rows.map((r) => r.id);
  }
  async updatePerson(_family: string, id: string, patch: PersonPatch) {
    this.src.entities = this.src.entities.map((e) => (e.id === id ? { ...e, ...patch } : e));
  }
  async linkStoryteller(storytellerId: string, entityId: string) {
    this.src.storytellers = this.src.storytellers.map((s) => (s.id === storytellerId ? { ...s, entity_id: entityId } : s));
  }
  async insertEdges(_family: string, rows: TreeSource["relations"]) {
    this.src.relations.push(...rows);
  }
  async deleteEdgesOf(...args: [family: string, ids: string[]]): Promise<void> {
    throw new Error(`чтение древа связи не удаляет: ${args[1].length}`);
  }
}

/** id людей → имена (в том числе внутри ключей «tree-branch:<id>») */
export function named<T>(value: T, src: TreeSource): T {
  let text = JSON.stringify(value);
  for (const e of src.entities) text = text.replaceAll(e.id, e.name_ru);
  return JSON.parse(text) as T;
}

let lastId = 0;
export const countIds = () => {
  lastId = 0;
  vi.spyOn(crypto, "randomUUID").mockImplementation(() => `00000000-0000-4000-8000-${(0xf000000 + ++lastId).toString(16).padStart(12, "0")}`);
};
/** Всё, что видит семья: экран и PDF от лица каждого рассказчика. */
export async function shoot(repo: MemRepo): Promise<Record<string, unknown>> {
  const out: Record<string, unknown> = {};
  for (const st of repo.src.storytellers) {
    const screen = await loadTree(repo.src.familyId, { write: true, viewer: st.id, repo, layout: SCREEN });
    const full = await loadTree(repo.src.familyId, { write: true, viewer: st.id, repo });
    // без свёрнутых веток экран и PDF раскладывают древо одинаково; отличается только большая семья — там снимаем обе модели
    if (!screen.model.hidden.length) expect(full.model).toEqual(screen.model);
    out[st.name] = {
      screen: named(screen.model, screen.source),
      ...(screen.model.hidden.length ? { full: named(full.model, full.source) } : {}),
      pdf: Object.fromEntries(LANGS.map((langs) => [langs.join("+"), named(treeForBook(full.model, langs, { source: full.source }), full.source)])),
    };
  }
  return out;
}

/** JSON, который удобно читать в diff: короткие значения (карточка, связь, линия) — одной строкой. */
export function pretty(v: unknown, pad = ""): string {
  const flat = JSON.stringify(v);
  const nested = v !== null && typeof v === "object" && Object.values(v).some((x) => x !== null && typeof x === "object" && Object.values(x).some((y) => y !== null && typeof y === "object"));
  if (v === null || typeof v !== "object" || !Object.keys(v).length || (!nested && flat.length <= 700)) return flat;
  const inner = `${pad}  `;
  const rows = Array.isArray(v) ? v.map((x) => inner + pretty(x, inner)) : Object.entries(v).map(([k, x]) => `${inner}${JSON.stringify(k)}: ${pretty(x, inner)}`);
  const [open, close] = Array.isArray(v) ? "[]" : "{}";
  return `${open}\n${rows.join(",\n")}\n${pad}${close}`;
}

export type Shot = Awaited<ReturnType<typeof shoot>>;
