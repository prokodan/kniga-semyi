// А2г-2 (#981): сторож — каждая страница по ссылке семьи ([token]) сначала спрашивает индекс и отправляет семью другого
// региона на его хост (toFamilyRegion). Новая страница без этой строки ломает тест: добавьте вызов сразу после params.
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const NOT_FAMILY = [path.join(path.sep, "review", path.sep), path.join(path.sep, "center", "join", path.sep), path.join(path.sep, "take", path.sep)];
// Ц7: /gift/[token], /community/[token] — ссылки центра (org_links): книги за ними ещё нет, у ссылки нет региона
NOT_FAMILY.push(path.join(path.sep, "app", "gift", path.sep), path.join(path.sep, "app", "community", path.sep));
// П0: /print/join/[token] — приглашение сотрудника типографии (print_invites), семьи за ним нет
NOT_FAMILY.push(path.join(path.sep, "app", "print", path.sep));

function pages(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) pages(p, out);
    // /review/[token] — ссылка проверяющего (review_links), /center/join/[token] — приглашение сотрудника центра (org_invites):
    // семьи за ними нет, и у центров нет региона; /take/[token] — передача книги центром (org_handovers), это не ссылка семьи
    else if (name === "page.tsx" && p.includes(`${path.sep}[token]${path.sep}`) && !NOT_FAMILY.some((d) => p.includes(d))) out.push(p);
  }
  return out;
}

describe("страницы по ссылке семьи", () => {
  it("все зовут toFamilyRegion(token, путь) — перенаправление на хост региона", () => {
    const list = pages(path.join(process.cwd(), "app"));
    expect(list.length).toBeGreaterThanOrEqual(17);
    const missing = list.filter((p) => !/await toFamilyRegion\(token, `\//.test(readFileSync(p, "utf8"))).map((p) => path.relative(process.cwd(), p));
    expect(missing).toEqual([]);
  });
});
