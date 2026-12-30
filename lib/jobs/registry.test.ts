// S3b: задание с timeoutMs больше бюджета тика /api/cron/tick не захватывается никогда (runTick берёт только задания,
// которые успевают до конца бюджета) — так «Экспорт книги» и удаление по сроку (S2d) не выполнялись при jobs_v2.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/payments/server", () => ({ reconcilePayments: vi.fn() }));

import { heavyStepBudgetMs, tickBudgetMs } from "@/lib/hosting";
import { memoryJobStore } from "./memory-store";
import { jobRegistry } from "./registry";
import { PREVIEW_SCHEDULE } from "./tick-run";

// А2д: бюджет тика зависит от хостинга (Vercel — 52 с, контейнер — шаг + запас). Сторож проверяет Vercel-значение (то, что в проде)
// и что ручка берёт бюджет именно из порта Hosting, а не из числа в коде.
// #1577: тик вынесен в lib/jobs/tick-run.ts (общий для /api/cron/tick и тика превью из /api/cron/kick)
const route = readFileSync(path.join(process.cwd(), "lib/jobs/tick-run.ts"), "utf8");
const budget = tickBudgetMs({ VERCEL: "1" });

describe("реестр заданий", () => {
  it("П4 (#1608): расписание превью — настоящие задания с расписанием; сторож аудиокниг и сверка оплат есть, бота и писем нет", () => {
    const store = memoryJobStore();
    const reg = jobRegistry(() => store);
    for (const name of PREVIEW_SCHEDULE) expect(reg.get(name)?.schedule, name).toBeTruthy();
    expect(PREVIEW_SCHEDULE).toEqual(expect.arrayContaining(["audiobook.sweep", "payments.reconcile"]));
    expect(PREVIEW_SCHEDULE.filter((n) => /^(bot\.|quality\.digest|mail\.|keys\.)/.test(n))).toEqual([]);
  });

  it("бюджет тика — из порта Hosting (ручка не держит своё число)", () => {
    expect(budget).toBeGreaterThan(10_000);
    expect(route).toMatch(/budgetMs: tickBudgetMs\(\),/);
  });

  it("каждое задание помещается в бюджет одного тика", () => {
    const store = memoryJobStore();
    const over = jobRegistry(() => store)
      .all()
      .filter((d) => d.timeoutMs > budget)
      .map((d) => `${d.name}: ${d.timeoutMs} мс`);
    expect(over).toEqual([]);
  });

  it("А2д: тяжёлые задания живут на бюджете шага хостинга и укладываются в тик; book.pdf — только за jobs_heavy", () => {
    const store = memoryJobStore();
    const defs = new Map(jobRegistry(() => store).all().map((d) => [d.name, d]));
    for (const name of ["book.pdf", "family.export"]) {
      const d = defs.get(name);
      expect(d, name).toBeDefined();
      expect(d!.timeoutMs, name).toBe(heavyStepBudgetMs({ VERCEL: "1" }));
      expect(d!.timeoutMs, name).toBeLessThanOrEqual(budget);
    }
    expect(typeof defs.get("book.pdf")!.enabled).toBe("function"); // без флага jobs_heavy задание не планируется и не берётся
  });

  it("#1896: сверка оплат — права по заказу не записались: заход падает (тревога в бот), без ошибок — итог числами", async () => {
    const { reconcilePayments } = await import("@/lib/payments/server");
    const def = jobRegistry(() => memoryJobStore()).get("payments.reconcile")!;
    const ctx = { origin: "", deadline: Date.now() + 20_000, attempt: 1, now: Date.now, enqueue: async () => undefined } as unknown as Parameters<typeof def.run>[1];
    const zero = { checked: 0, paid: 0, failed: 0, expired: 0, regranted: 1, errors: 0, grantErrors: 0, stillPending: 0 };
    vi.mocked(reconcilePayments).mockResolvedValueOnce(zero);
    expect(await def.run({}, ctx)).toMatchObject({ note: { regranted: 1 } });
    vi.mocked(reconcilePayments).mockResolvedValueOnce({ ...zero, errors: 1, grantErrors: 1 });
    await expect(def.run({}, ctx)).rejects.toThrow(/права не записаны, заказов: 1/);
  });

  it("S1в: есть чистка входа по расписанию и повтор писем по событию, оба в бюджете", () => {
    const all = jobRegistry(() => memoryJobStore()).all();
    const cleanup = all.find((d) => d.name === "auth.cleanup");
    const mail = all.find((d) => d.name === "mail.send");
    expect(cleanup?.schedule).toBeTruthy();
    expect(cleanup!.timeoutMs).toBeLessThanOrEqual(budget - 10_000); // запас на засев и отметку выполнения
    expect(mail?.schedule).toBeUndefined();
    expect(mail!.maxAttempts).toBeGreaterThan(1);
  });

  it("Ф9: смена почты через поддержку идёт по расписанию и только за флагом", () => {
    const d = jobRegistry(() => memoryJobStore()).get("auth.support_email")!;
    expect(d.schedule).toBe("*/10 * * * *");
    expect(d.timeoutMs).toBeLessThanOrEqual(budget - 10_000);
    vi.stubEnv("FLAGS_ON", "accounts_v1,staff_v1");
    expect(d.enabled!()).toBe(false);
    vi.stubEnv("FLAGS_ON", "accounts_v1,staff_v1,support_email_change");
    expect(d.enabled!()).toBe(true);
    vi.unstubAllEnvs();
  });
});
