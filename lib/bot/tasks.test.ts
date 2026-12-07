import { describe, expect, it } from "vitest";
import { buildOverview, buildProgress, buildTasks, closedByPull, parseDeps, parseFiles, progressBar, type GhIssue, type GhPull } from "./tasks";

function issue(n: number, title: string, opts: Partial<GhIssue> & { deps?: string; zone?: string; files?: string[] } = {}): GhIssue {
  const body = [
    `**Исполнитель:** Codex · **Зона:** ${opts.zone ?? "Z3"}`,
    "## Файлы",
    "```",
    ...(opts.files ?? [`lib/x${n}/*   — что-то`]),
    "```",
    "## Зависит от",
    opts.deps ?? "—",
    "",
    "---",
    "_Источник: docs/issues/I5.md_",
  ].join("\n");
  return {
    number: n,
    title,
    body,
    state: "open",
    html_url: `https://github.com/o/r/issues/${n}`,
    labels: [],
    assignees: [],
    milestone: { number: 1, title: "MLP 27.11" },
    ...opts,
  };
}

describe("разбор issue", () => {
  it("код, зависимости, файлы", () => {
    const i = issue(9, "[I5] Книга PDF", { deps: "I2, I3 (QR)", files: ["lib/book/pdf/*   — документ", "app/book/[token]/page.tsx — экран"] });
    expect(parseDeps(i.body)).toEqual(["I2", "I3"]);
    expect(parseFiles(i.body)).toEqual(["lib/book/pdf/*", "app/book/[token]/page.tsx"]);
    const [t] = buildTasks([i]);
    expect(t).toMatchObject({ code: "I5", name: "Книга PDF", zone: "Z3", status: "todo" });
  });

  it("зона из метки важнее текста", () => {
    const [t] = buildTasks([issue(1, "[I1] x", { labels: [{ name: "zone:Z1" }], zone: "Z9" })]);
    expect(t!.zone).toBe("Z1");
  });

  it("PR из выдачи /issues — не задача", () => {
    expect(buildTasks([issue(1, "[I1] x", { pull_request: {} })])).toHaveLength(0);
  });

});

describe("зависимости", () => {
  it("неизвестная зависимость (W0) считается выполненной", () => {
    const [t] = buildTasks([issue(12, "[I7] оплата", { deps: "W0" })]);
    expect(t!.status).toBe("todo");
  });
});

describe("заголовки [Z6] (#212)", () => {
  it("[Z6] — зона, а не код задачи; пометки не попадают в название", () => {
    const [a, b] = buildTasks([issue(212, "[Z6] Telegram-бот: ссылки"), issue(150, "[Z1/Z5] Отложенное уточнение")]);
    expect(a).toMatchObject({ code: null, name: "Telegram-бот: ссылки" });
    expect(b).toMatchObject({ code: null, name: "Отложенное уточнение" });
  });
});

describe("обзор по открытым issues (#212)", () => {
  it("зоны, в работе, дела людей, без срока, закрыто за неделю, возраст PR", () => {
    const now = new Date("2026-11-27T05:00:00Z");
    const o = buildOverview(
      [
        issue(1, "[Z6] a", { labels: [{ name: "zone:Z6" }, { name: "in-progress" }], milestone: null }),
        issue(2, "[Z1/Z5] b", { labels: [{ name: "zone:Z1" }, { name: "zone:Z5" }, { name: "owner:human" }] }),
        issue(3, "c", { state: "closed", closed_at: "2026-11-25T00:00:00Z" }),
        issue(4, "d", { state: "closed", closed_at: "2026-11-01T00:00:00Z" }),
      ],
      [{ number: 7, title: "PR", body: null, state: "open", html_url: "p7", user: null, merged_at: null, created_at: "2026-11-26T05:00:00Z" }],
      now,
    );
    expect(o.open).toBe(2);
    expect(o.byZone).toEqual([{ zone: "Z1", count: 1 }, { zone: "Z5", count: 1 }, { zone: "Z6", count: 1 }]);
    expect(o.inProgress.map((t) => t.number)).toEqual([1]);
    expect(o.human.map((t) => t.number)).toEqual([2]);
    expect(o.later).toBe(1);
    expect(o.closedWeek).toBe(1);
    expect(o.openPulls[0]!.hours).toBe(24);
  });
});

describe("прогресс", () => {
  it("совпадает с milestone и знает автора слитого PR", () => {
    const issues = [
      issue(1, "[V0] банк", { state: "closed" }),
      issue(2, "[I1] запись", { state: "closed", assignees: [{ login: "vlad-gh" }] }),
      issue(9, "[I5] книга", { assignees: [{ login: "prokodan" }] }),
      issue(12, "[I7] оплата"),
      issue(29, "[I16] бот", { milestone: null }),
    ];
    const pulls: GhPull[] = [
      { number: 25, title: "I1", body: "Closes #2", state: "closed", html_url: "u", user: { login: "codex-vlad" }, merged_at: "2026-11-22" },
      { number: 30, title: "I5", body: "Closes #9", state: "open", html_url: "u", user: { login: "prokodan" }, merged_at: null },
    ];
    const p = buildProgress(buildTasks(issues), pulls, "MLP 27.11");
    expect(p.total).toBe(4);
    expect(p.done.map((d) => [d.task.code, d.who])).toEqual([
      ["V0", null],
      ["I1", "codex-vlad"],
    ]);
    expect(p.inProgress.map((x) => x.task.code)).toEqual(["I5"]);
    expect(p.left.map((t) => t.code)).toEqual(["I7"]);
    expect(p.openPulls.map((x) => x.number)).toEqual([30]);
  });

  it("Closes / Fixes / Resolves только у слитых PR", () => {
    const base = { number: 1, title: "", state: "closed" as const, html_url: "", user: null };
    expect(closedByPull({ ...base, body: "Closes #8\nfixes #9", merged_at: "x" })).toEqual([8, 9]);
    expect(closedByPull({ ...base, body: "Closes #8", merged_at: null })).toEqual([]);
  });

  it("полоса прогресса", () => {
    expect(progressBar(6, 19)).toBe("▓▓▓▓░░░░░░░░ 6/19");
    expect(progressBar(0, 0)).toBe("░░░░░░░░░░░░ 0/0");
  });
});

describe("метка in-progress у закрытых задач (#69)", () => {
  it("закрытая задача с меткой in-progress — «готово», а не «в работе»", () => {
    const tasks = buildTasks([
      issue(1, "[V0] Банк вопросов", { state: "closed", labels: [{ name: "in-progress" }] }),
      issue(2, "[I9] Кабинет", { labels: [{ name: "in-progress" }] }),
    ]);
    expect(tasks.map((t) => [t.number, t.status])).toEqual([
      [1, "done"],
      [2, "in_progress"],
    ]);
    const p = buildProgress(tasks, [], "MLP 27.11");
    expect(p.inProgress.map((x) => x.task.number)).toEqual([2]);
  });
});
