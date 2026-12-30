// Ф0 (решение Данила 25.12): название центра — ни партнёром, ни клиентом, ни примером. Его видят только внутри самого центра и в наших
// служебных разделах. Любой новый экран, перевод, письмо, PDF, сказка или картинка с названием роняют этот тест: по умолчанию файл считается
// публичным, исключения перечислены поимённо в INSIDE — с причиной. Живые страницы на всех языках — e2e/public-names*.spec.ts.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { PUBLIC_PAGES } from "@/e2e/public-pages";
import { centerAddressIn, centerNameIn } from "@/lib/centers/public-names";

const ROOT = process.cwd();

/** Где название центра остаётся: сам центр (кабинет, киоск, его ссылки и книги), админка и служебное. */
const INSIDE: readonly [prefix: string, why: string][] = [
  ["app/admin/", "админка: видит только команда"],
  ["lib/bot/", "служебный бот команды"],
  ["lib/flags/defs/", "описания флагов: админка"],
  ["lib/centers/name.ts", "название для кабинета, киоска и книг самого центра"],
  ["lib/db/centers/memory.ts", "строка центра в хранилище для тестов"],
  ["lib/community/orgs.ts", "собственная ссылка центра /start?center=akcc"],
  ["lib/community/server.ts", "код скидки семей центра: сверка на сервере"],
  ["lib/payments/server.ts", "код скидки семей центра: сверка на сервере"],
  ["lib/demo/index.ts", "подпись демо-книги киоска: админка"],
];

const walk = (dir: string): string[] =>
  readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => {
    const rel = `${dir}/${e.name}`;
    return e.isDirectory() ? walk(rel) : [rel];
  });

/** Ключ словаря, адрес, id: «aknc.leadNeutral», «/start?center=akcc» — человек их не читает. */
const isId = (s: string) => /^[a-z0-9_.:/#?=&%-]*$/.test(s) || /^[a-z0-9]+(?:\.[a-zA-Z0-9]+)+$/.test(s);

/** Всё, что может попасть человеку на глаза: строки, шаблоны и текст разметки. Комментарии и имена переменных — нет. */
function humanText(file: string, code: string): string[] {
  const out: string[] = [];
  const visit = (n: ts.Node): void => {
    if (ts.isJsxText(n)) out.push(n.text);
    else if (ts.isStringLiteralLike(n) || n.kind === ts.SyntaxKind.TemplateHead || n.kind === ts.SyntaxKind.TemplateMiddle || n.kind === ts.SyntaxKind.TemplateTail) {
      const text = (n as ts.LiteralLikeNode).text;
      if (!isId(text) || centerAddressIn(text)) out.push(text);
    }
    ts.forEachChild(n, visit);
  };
  visit(ts.createSourceFile(file, code, ts.ScriptTarget.Latest, false, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS));
  return out;
}

const read = (file: string) => readFileSync(path.join(ROOT, file), "utf8");
const codeFiles = ["app", "components", "lib", "fixtures"].flatMap(walk).filter((f) => /\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f));
const textFiles = [
  ...["content", "prompts", "public"].flatMap(walk).filter((f) => /\.(?:md|txt|json|svg|html|webmanifest|xml)$/.test(f)),
  // [Ф-контроль] стили (content: "…") и скрипты картинок книги: раньше их никто не читал
  ...["app", "components", "lib"].flatMap(walk).filter((f) => /\.(?:css|mjs|svg)$/.test(f)),
  "README.md",
];
const inside = (file: string) => INSIDE.some(([p]) => file.startsWith(p));
const named = (file: string, texts: string[]) => texts.flatMap((t) => ((centerNameIn(t) ?? centerAddressIn(t)) ? [`${file}: «${centerNameIn(t) ?? centerAddressIn(t)}» — ${t.trim().slice(0, 80)}`] : []));

describe("название центра не видно посторонним", () => {
  it("узнаём название на всех языках и не путаем с обычными словами", () => {
    for (const s of ["Первый партнёр — АКНЦ.", "Алматинский корейский национальный центр", "корейского  национального центра", "AKNC", "akcc", "Almaty Korean National Center", "Korean Cultural Centre", "Алматы корей ұлттық орталығы", "Алматинський корейський національний центр", "Almatı Kore Ulusal Merkezi", "알마티 고려인 센터", "고려인 민족 문화 센터", "Корейский центр Алматы", "корейского центра в г. Алматы", "Корейський центр Алмати", "Алматы корей орталығы", "Almaty Korean Center", "Korean Center in Almaty", "Almatı Kore Merkezi"])
      expect(centerNameIn(s), s).not.toBeNull();
    for (const s of ["корё-сарам", "по-корейски", "고려인", "알마티", "Национальные центры и общины", "Для национальных центров", "Korean", "культурный центр", "Центр истории", "문화센터", "корейский центр", "Korean center", "центры Алматы"]) expect(centerNameIn(s), s).toBeNull();
  });

  it("[Ф-контроль] адрес сайта, почта и соцсеть центра — тоже название; наши ссылки и ключи — нет", () => {
    for (const s of ["aknc.kz", "https://aknc.kz/ru", "info@aknc.kz", "https://instagram.com/aknc_almaty", "https://t.me/akncalmaty", "www.aknc.org"]) expect(centerAddressIn(s), s).not.toBeNull();
    for (const s of ["/start?center=akcc", "https://kniga.example/start?center=akcc", "aknc.leadNeutral", "/center/aknc", "akcc"]) expect(centerAddressIn(s), s).toBeNull();
    expect(humanText("x.ts", 'const a = "aknc.kz"; const b = "aknc.leadNeutral";')).toEqual(["aknc.kz"]);
  });

  it("[Ф-контроль] новый раздел сайта попадает в обход живых страниц (e2e/public-pages.ts)", () => {
    // app/(группа)/раздел/…/page.tsx → «раздел»; админка — внутри команды, design-v3 — образец дизайна для команды
    const sections = new Set(walk("app").filter((f) => f.endsWith("/page.tsx")).map((f) => f.split("/").slice(1).filter((s) => !s.startsWith("("))[0]!.replace("page.tsx", "")));
    const seen = new Set(PUBLIC_PAGES.map((p) => p.split(/[/?]/)[1] ?? ""));
    expect([...sections].filter((s) => !seen.has(s) && !["admin", "design-v3"].includes(s))).toEqual([]);
  });

  it("экраны, шесть словарей, письма, PDF, сказка, описания для поиска и примеры", () => {
    expect(codeFiles.length).toBeGreaterThan(500);
    expect(codeFiles.filter((f) => !inside(f)).flatMap((f) => named(f, humanText(f, read(f))))).toEqual([]);
  });

  it("юридические тексты, картинки SVG, манифест и README", () => {
    expect(textFiles.length).toBeGreaterThan(10);
    expect(textFiles.filter((f) => !inside(f)).flatMap((f) => named(f, [read(f)]))).toEqual([]);
  });

  it("исключения не лишние: в каждом название и правда есть", () => {
    const files = [...codeFiles, ...textFiles];
    const idle = INSIDE.filter(([p]) => !files.some((f) => f.startsWith(p) && named(f, /\.tsx?$/.test(f) ? humanText(f, read(f)) : [read(f)]).length > 0));
    expect(idle).toEqual([]);
  });
});
