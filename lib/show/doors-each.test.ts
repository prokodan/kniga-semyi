// Ф-контроль: то же правило, что в doors.test.ts, но для каждой функции. Там хватает одной проверки на файл, и второе действие
// в том же файле могло бы остаться без неё. Здесь каждое экспортированное действие и метод ручки сам доходит до проверки показа —
// прямо или через функцию своего файла.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

const files = (dir: string): string[] =>
  readdirSync(join(process.cwd(), dir), { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(`${dir}/${e.name}`) : /\.tsx?$/.test(e.name) && !/\.(test|spec|d)\.tsx?$/.test(e.name) ? [`${dir}/${e.name}`] : [],
  );
const code = (file: string) =>
  readFileSync(join(process.cwd(), file), "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:"'`])\/\/.*$/gm, "$1");

const DIRS = ["app/center", "app/kiosk", "app/api/center", "app/api/kiosk", "app/take", "app/gift", "app/community", "app/(centers)", "app/account/center-access", "app/account/enter", "app/account/rod", "app/rod", "components/center", "components/kiosk"];
const GATE = /\b(centersForMe|centerForMe|centerOpen|kioskByCenters|connectShown|checkTabletCode|cabinetShown|requireOrg|orgVisit|requireTablet|kioskNow|tabletEntry|kioskEntry|requireCenter|requireCenterApi|requireKiosk|requireKioskApi|movedTabletUrl|rodForMe|rodScreens|rodActor|gate|press)\s*[(<]/;
/** Без проверки — только с причиной. */
const FREE: Record<string, string> = {
  "app/api/center/login/route.ts POST": "общий PIN АКНЦ, пока он не переведён",
  "app/api/kiosk/login/route.ts POST": "общий PIN киоска АКНЦ: то же правило",
  "app/api/kiosk/logout/route.ts POST": "выход: только стирает cookie",
  "app/center/actions.ts leaveSupportAction": "выход из админского режима: только стирает cookie",
};

/** Экспортированные функции файла, которые ни сами, ни через соседние функции проверку не спрашивают. */
export function openExports(source: string): string[] {
  const parts = source.split(/\n(?=(?:export\s+)?(?:async\s+)?(?:function|const)\s)/);
  const body = new Map<string, { exported: boolean; text: string }>();
  for (const p of parts) {
    const m = /^(export\s+)?(?:async\s+)?(?:function|const)\s+(\w+)/.exec(p);
    if (m) body.set(m[2]!, { exported: Boolean(m[1]), text: p });
  }
  const good = new Set([...body].filter(([, b]) => GATE.test(b.text)).map(([n]) => n));
  for (let grew = true; grew; ) {
    grew = false;
    for (const [n, b] of body)
      if (!good.has(n) && [...good].some((g) => new RegExp(`\\b${g}\\b`).test(b.text))) {
        good.add(n);
        grew = true;
      }
  }
  return [...body].filter(([n, b]) => b.exported && !good.has(n) && !/^(dynamic|runtime|maxDuration|revalidate|preferredRegion)$/.test(n)).map(([n]) => n);
}

it("разбор видит действие без проверки рядом с проверенным", () => {
  const src = `const own = async () => requireOrg("org_view");\nexport async function a(fd: FormData) {\n  await own();\n}\nexport async function b(fd: FormData) {\n  save(fd);\n}`;
  expect(openExports(src)).toEqual(["b"]);
});

it("каждое действие и каждый метод ручки центров и Рода сам спрашивает проверку показа", () => {
  const doors = DIRS.flatMap(files).filter((f) => f.endsWith("/route.ts") || /^"use server"/m.test(code(f)));
  expect(doors.length).toBeGreaterThan(40);
  const open = doors.flatMap((f) => openExports(code(f)).map((n) => `${f} ${n}`));
  expect(open.filter((x) => !(x in FREE)), "добавьте проверку показа или причину в FREE").toEqual([]);
  expect(Object.keys(FREE).filter((x) => !open.includes(x)), "исключения устарели").toEqual([]);
});
