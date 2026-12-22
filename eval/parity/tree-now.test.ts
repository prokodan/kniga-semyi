// [Р1а] Сторож древа: как древо семьи выглядит СЕЙЧАС — на экране (модель loadTree) и в PDF (treeForBook), на вымышленных
// семьях. Слои «Семья» и «Род» (docs/v3/ROD.md) строятся рядом: при выключенных флагах и в слое «Книга» этот снимок меняться
// не должен. Братья без родителей (случай 16) сняты тоже как сейчас — без правил §3.6.
//
// Снимок — eval/parity/tree-now.snapshot.json. Изменение древа, которое разрешил Данил, — обновить снимок осознанно:
//   TREE_NOW_UPDATE=1 npx vitest run eval/parity/tree-now.test.ts
// и в PR перечислить, что поменялось в снимке и почему (diff файла снимка — часть ревью).
//
// Вместо id в снимке — имена. Новым людям автосборка даёт случайные id, а люди без связей стоят в ряду по порядку id, поэтому
// снимок снят с id по счётчику; что при настоящих случайных id меняется только порядок в ряду — отдельная проверка ниже.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({})); // в тестах нет сборки Next с условием react-server

import { loadTree, type TreeModel } from "@/lib/tree";
import { treeForBook } from "@/lib/tree/book";
import type { TreeSource } from "@/lib/tree/build";
import { BROTHERS_STORYTELLER_ID, brothersFamily } from "@/lib/tree/fixtures/brothers";
import { MANY_STORYTELLER_ID, manyPeople } from "@/lib/tree/fixtures/many-people";
import { countIds, FAMILIES, MemRepo, named, pretty, SCREEN, shoot, type Shot } from "./tree-shot";

const FILE = path.join(process.cwd(), "eval/parity/tree-now.snapshot.json");
const UPDATE = process.env.TREE_NOW_UPDATE === "1";
afterEach(() => void vi.restoreAllMocks());

const saved = (): Record<string, Shot> => {
  if (!existsSync(FILE)) throw new Error("нет снимка древа: TREE_NOW_UPDATE=1 npx vitest run eval/parity/tree-now.test.ts");
  return JSON.parse(readFileSync(FILE, "utf8")) as Record<string, Shot>;
};

describe("древо сейчас: экран и PDF", () => {
  it.runIf(UPDATE)("обновить снимок", async () => {
    const all: Record<string, Shot> = {};
    for (const [name, make] of Object.entries(FAMILIES)) {
      countIds();
      all[name] = await shoot(new MemRepo(make()));
    }
    writeFileSync(FILE, `${pretty(all)}\n`);
  }, 60_000);

  it("в снимке те же семьи, что в тесте", () => {
    expect(Object.keys(saved())).toEqual(Object.keys(FAMILIES));
  });

  for (const [name, make] of Object.entries(FAMILIES)) {
    it(`${name}: как в снимке; повторное открытие ничего не меняет и не дописывает`, async () => {
      countIds();
      const repo = new MemRepo(make());
      const first = JSON.parse(JSON.stringify(await shoot(repo))) as Shot;
      expect(first).toEqual(saved()[name]);

      const { entities, relations } = structuredClone(repo.src);
      expect(JSON.parse(JSON.stringify(await shoot(repo)))).toEqual(first);
      expect(repo.src.entities).toEqual(entities);
      expect(repo.src.relations).toEqual(relations);
    }, 30_000);
  }
});

/** Модель без порядка в ряду: кто на древе, в каком ряду, как подписан и с кем связан. */
function meaning(m: TreeModel) {
  const key = (x: unknown) => JSON.stringify(x);
  const place = (n: TreeModel["nodes"][number]) => key([n.name, n.rel, n.label, n.years, n.gender, n.loose, n.storytellerId, n.storyIds]);
  return {
    viewer: m.viewer,
    nodes: m.nodes.map(place).sort(),
    hidden: m.hidden.map(place).sort(),
    others: m.others.map(place).sort(),
    rows: m.rows.map((r) => ({ rel: r.rel, y: r.y, ids: [...r.ids].sort() })),
    edges: m.edges.map(key).sort(),
    lines: m.lines.map((l) => l.kind).sort(),
    size: [m.width, m.height],
  };
}

describe("древо сейчас: случайные id", () => {
  const fromStory = Object.entries(FAMILIES).filter(([name]) => name.endsWith("из глав"));

  it.each(fromStory)("%s: люди, подписи, ряды и связи одни и те же, записанное древо не «прыгает»", async (_name, make) => {
    let first: ReturnType<typeof meaning> | null = null;
    for (let run = 0; run < 6; run++) {
      const repo = new MemRepo(make());
      const open = async () => {
        const { model, source } = await loadTree(repo.src.familyId, { write: true, viewer: repo.src.storytellers[0]!.id, repo, layout: SCREEN });
        return named(model, source);
      };
      const opened = await open();
      first ??= meaning(opened);
      expect(meaning(opened)).toEqual(first);
      expect(await open()).toEqual(opened); // id уже в базе — и порядок в ряду тот же
    }
  }, 30_000);
});

describe("братья без родителей (случай 16) — как сейчас, без правил §3.6", () => {
  const load = async (src: TreeSource, viewer: string) => {
    const { model, source } = await loadTree(src.familyId, { write: true, viewer, repo: new MemRepo(src), layout: SCREEN });
    return { model, source, label: (n: string) => [...model.nodes, ...model.others].find((x) => x.name === n)?.label?.ru };
  };

  it.each(["story", "family"] as const)("книга дедушки (%s): брат рядом по связи «брат», родителей нет, ветви брата нет", async (made) => {
    const { model, source, label } = await load(brothersFamily("grandfather", made), BROTHERS_STORYTELLER_ID.grandfather);
    expect(label("Тян Платон")).toBe("брат");
    expect(model.rows.map((r) => r.rel)).toEqual([0, 1, 2]); // неизвестных родителей не рисуем
    expect(model.lines.filter((l) => l.kind === "sibling")).toHaveLength(1);
    const pdf = treeForBook(model, ["ru"], { source })!;
    expect(pdf.core.rows).toEqual([]);
    expect(pdf.core.narrator.siblings).toEqual(["Тян Платон"]);
  });

  it.each(["story", "family"] as const)("книга брата (%s): жена со своей роднёй, дедушка — брат", async (made) => {
    const { model, label } = await load(brothersFamily("brother", made), BROTHERS_STORYTELLER_ID.brother);
    expect(label("Тян Герасим")).toBe("брат");
    expect(label("Огай Матвей")).toBe("тесть");
    expect(label("Огай Софья")).toBe("тёща");
    expect(model.lines.filter((l) => l.kind === "sibling")).toHaveLength(1);
  });

  it("оба рассказчика в одной семье: ветвь брата видна дедушке на экране, в PDF от неё — только имя брата", async () => {
    const src = brothersFamily("together", "family");
    const { model, source, label } = await load(src, BROTHERS_STORYTELLER_ID.grandfather);
    expect(label("Огай Нелли")).toBe("жена брата");
    expect(label("Тян Станислав")).toBe("племянник");
    expect(label("Тян Данияр")).toBe("внучатый племянник");
    expect(label("Огай Матвей")).toBe("родня");
    const printed = JSON.stringify(treeForBook(model, ["ru"], { source }));
    expect(printed).toContain("Тян Платон");
    for (const name of ["Огай Нелли", "Тян Станислав", "Тян Данияр", "Огай Матвей"]) expect(printed).not.toContain(name);
  });
});

/**
 * Сторож скорости: показ на 600 человек (предел ROD_VIEW_MAX_PEOPLE, docs/v3/ROD.md §8.4) собирается быстрее цели 800 мс.
 * Берём лучший из прогонов: сосед по раннеру может задержать любой, а медленный код медленный во всех. Раннер CI общий и слабее
 * сервера, тесты на нём идут параллельно — порог вдвое выше. Таблица по размерам — scripts/tree-bench.mjs.
 */
describe("скорость сборки", () => {
  const LIMIT_MS = process.env.CI ? 1600 : 800;

  it(`600 человек с главами быстрее ${LIMIT_MS} мс`, async () => {
    const src = manyPeople(600);
    const repo = new MemRepo(src);
    let best = Infinity;
    for (let run = 0; run < 6 && best >= LIMIT_MS / 2; run++) {
      const t = performance.now();
      const { model } = await loadTree(src.familyId, { write: true, viewer: MANY_STORYTELLER_ID, repo, layout: SCREEN });
      best = Math.min(best, performance.now() - t);
      expect(model.nodes.length + model.hidden.length).toBe(600);
    }
    console.info(`[tree-now] 600 человек: лучший прогон ${Math.round(best)} мс (порог ${LIMIT_MS})`);
    expect(best).toBeLessThan(LIMIT_MS);
  }, 60_000);
});
