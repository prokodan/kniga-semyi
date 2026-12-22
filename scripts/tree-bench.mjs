// Р1а (docs/v3/ROD.md §8.4): замер сборки древа — тот же путь, что у страницы древа и PDF: loadTree (люди и связи, слова родства
// глав, раскладка) и treeForBook. Семьи синтетические (lib/tree/fixtures/many-people.ts, 60 глав с текстом), в памяти.
//
// Чего замер НЕ видит: чтение базы (4 запроса на книгу) и расшифровку. Поэтому цифры — нижняя оценка; на staging то же
// меряется настоящей семьёй (цель §8.4 — показ быстрее 800 мс на сервере).
//
// Запуск: npx tsx --conditions=react-server scripts/tree-bench.mjs
//   TREE_BENCH_PEOPLE=50,150,300,600,1200,2400   TREE_BENCH_RUNS=7
// (--conditions=react-server — чтобы открылись модули с `server-only`, как в сборке Next)
import { availableParallelism } from "node:os";
import { performance } from "node:perf_hooks";
import { treeForBook } from "@/lib/tree/book";
import { manyPeople, MANY_STORYTELLER_ID } from "@/lib/tree/fixtures/many-people";
import { loadTree } from "@/lib/tree/index";

const numbers = (v, def) => {
  const list = (v ?? "").split(",").map(Number).filter((n) => Number.isInteger(n) && n > 0);
  return list.length ? list : def;
};
const PEOPLE = numbers(process.env.TREE_BENCH_PEOPLE, [50, 150, 300, 600, 1200, 2400]);
const RUNS = numbers(process.env.TREE_BENCH_RUNS, [7])[0];

const median = (v) => [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)];
const ms = (v) => String(Math.round(v)).padStart(7);

async function measure(people) {
  const src = manyPeople(people);
  const repo = { load: async () => structuredClone(src) }; // write не просим — других методов замер не зовёт
  const screen = [];
  const pdf = [];
  for (let i = 0; i <= RUNS; i++) {
    let t = performance.now();
    await loadTree(src.familyId, { viewer: MANY_STORYTELLER_ID, repo, layout: { collapse: { open: [] } } });
    const s = performance.now() - t;
    t = performance.now();
    const { model, source } = await loadTree(src.familyId, { viewer: MANY_STORYTELLER_ID, repo });
    treeForBook(model, ["ru", "ko"], { source });
    const p = performance.now() - t;
    if (i === 0) continue; // первый прогон — прогрев
    screen.push(s);
    pdf.push(p);
  }
  return { screen, pdf };
}

console.log(`Сборка древа: Node ${process.version}, ядер ${availableParallelism()}, прогонов ${RUNS}, мс (без базы и расшифровки)`);
console.log("  людей | экран: медиана   макс | PDF: медиана    макс");
for (const n of PEOPLE) {
  const { screen, pdf } = await measure(n);
  console.log(`${String(n).padStart(7)} |       ${ms(median(screen))} ${ms(Math.max(...screen))} |     ${ms(median(pdf))} ${ms(Math.max(...pdf))}`);
}
