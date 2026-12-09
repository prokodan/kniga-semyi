// P1e: сторож своего раннера — офлайн → переключение и тревога; онлайн → возврат; ручное значение не трогаем;
// повтор не чаще 2 ч; 403 → одна тревога; зависшие job отменяются и перезапускаются; /runner.
import { describe, expect, it } from "vitest";
import type { BotConfig } from "./config";
import { GithubError, type GhRunner, type GithubApi, type QueuedJob } from "./github";
import { runnerStatusText, runnerTick, stuckRuns } from "./runner";
import { MemoryBotStore } from "./store";

const cfg = {
  repo: "prokodan/kniga-semyi",
  runnerOfflineMin: 20,
  oracleUrl: "https://cloud.oracle.com/compute/instances/ocid1.test",
} as BotConfig;

const T0 = new Date("2026-12-09T10:00:00Z");
const at = (min: number) => new Date(T0.getTime() + min * 60_000);

class Gh {
  canWrite = true;
  repo = cfg.repo;
  runners: GhRunner[] = [{ id: 1, name: "kniga-heavy-1", status: "online", busy: false, labels: [{ name: "self-hosted" }, { name: "kniga-heavy" }] }];
  vars: Record<string, string> = { HEAVY_RUNNER: "kniga-heavy" };
  queued: QueuedJob[] = [];
  runStatuses: Record<number, string> = {};
  forbid: "runners" | "vars-write" | null = null;
  calls: string[] = [];
  setOnline(online: boolean) {
    this.runners[0]!.status = online ? "online" : "offline";
  }
  async listRunners() {
    if (this.forbid === "runners") throw new GithubError(403, "GitHub 403: Resource not accessible by personal access token");
    return this.runners;
  }
  async getVariable(n: string) {
    return this.vars[n] ?? null;
  }
  async setVariable(n: string, v: string) {
    if (this.forbid === "vars-write") throw new GithubError(403, "GitHub 403");
    this.calls.push(`set ${n}=${v}`);
    this.vars[n] = v;
  }
  async listQueuedJobs() {
    return this.queued;
  }
  async cancelRun(id: number) {
    this.calls.push(`cancel ${id}`);
    this.runStatuses[id] = "in_progress";
  }
  async runStatus(id: number) {
    return this.runStatuses[id] ?? null;
  }
  async rerunFailedJobs(id: number) {
    this.calls.push(`rerun ${id}`);
  }
}

function setup() {
  const gh = new Gh();
  const store = new MemoryBotStore();
  const tick = (now: Date) => runnerTick({ cfg, gh: gh as unknown as GithubApi, store, now: () => now });
  return { gh, store, tick };
}

describe("сторож раннера: офлайн", () => {
  it("раннер в сети — ничего не делает", async () => {
    const { gh, tick } = setup();
    const r = await tick(at(0));
    expect(r.messages).toEqual([]);
    expect(gh.calls).toEqual([]);
  });

  it("офлайн меньше порога — ждём; дольше 20 мин — переключение в облако и тревога без ПД", async () => {
    const { gh, store, tick } = setup();
    gh.setOnline(false);
    expect((await tick(at(0))).messages).toEqual([]);
    expect((await tick(at(15))).messages).toEqual([]);
    expect(gh.vars.HEAVY_RUNNER).toBe("kniga-heavy");

    const r = await tick(at(20));
    expect(gh.vars.HEAVY_RUNNER).toBe("ubuntu-latest");
    expect(r.messages).toHaveLength(1);
    const m = r.messages[0]!;
    expect(m.critical).toBe(true);
    expect(m.html).toContain("🛑 Раннер <b>kniga-heavy-1</b> не в сети 20 мин. Проверки переключены в облако.");
    expect(m.html).toContain("https://cloud.oracle.com/compute/instances/ocid1.test → кнопка Start (2–3 мин)");
    expect(m.html).toContain("«Out of capacity» — повторить через 15–30 мин.");
    // запомнили, что переключил бот
    expect((await store.getRunnerState()).watch?.HEAVY_RUNNER?.switched).toMatchObject({ from: "kniga-heavy", to: "ubuntu-latest" });
  });

  it("порог берётся из конфига (RUNNER_OFFLINE_MIN)", async () => {
    const { gh, tick } = setup();
    gh.setOnline(false);
    const strict = (now: Date) => runnerTick({ cfg: { ...cfg, runnerOfflineMin: 5 } as BotConfig, gh: gh as unknown as GithubApi, store: new MemoryBotStore(), now: () => now });
    await strict(at(0));
    expect((await strict(at(5))).messages).toHaveLength(0); // новый store — отсчёт заново
    expect(gh.vars.HEAVY_RUNNER).toBe("kniga-heavy");
    void tick;
  });

  it("повтор тревоги — не чаще раза в 2 часа, пока раннер офлайн", async () => {
    const { gh, tick } = setup();
    gh.setOnline(false);
    await tick(at(0));
    await tick(at(20)); // первая тревога
    for (const min of [25, 60, 100, 139]) expect((await tick(at(min))).messages).toEqual([]);
    const again = await tick(at(140)); // 2 ч после первой (20 + 120)
    expect(again.messages).toHaveLength(1);
    expect(again.messages[0]!.html).toContain("🔁 Всё ещё");
    expect((await tick(at(200))).messages).toEqual([]);
    expect((await tick(at(260))).messages).toHaveLength(1);
  });

  it("LIGHT_RUNNER поддерживается так же; нет переменной — молчим", async () => {
    const { gh, tick } = setup();
    gh.vars = { LIGHT_RUNNER: "kniga-light" }; // HEAVY_RUNNER не задана
    gh.runners = [{ id: 2, name: "kniga-light-1", status: "offline", busy: false, labels: [{ name: "kniga-light" }] }];
    await tick(at(0));
    const r = await tick(at(21));
    expect(gh.vars.LIGHT_RUNNER).toBe("ubuntu-latest");
    expect(r.messages[0]!.html).toContain("kniga-light-1");
  });

  it("переменная уже не метка раннера (человек поставил ubuntu-latest) — ничего не трогаем", async () => {
    const { gh, tick } = setup();
    gh.vars.HEAVY_RUNNER = "ubuntu-latest";
    gh.setOnline(false);
    await tick(at(0));
    expect((await tick(at(60))).messages).toEqual([]);
    expect(gh.calls).toEqual([]);
  });
});

describe("сторож раннера: возврат", () => {
  async function switched() {
    const s = setup();
    s.gh.setOnline(false);
    await s.tick(at(0));
    await s.tick(at(20));
    return s;
  }

  it("онлайн и переключал бот → переменная возвращается на метку раннера, «✅ снова в сети»", async () => {
    const { gh, store, tick } = await switched();
    gh.setOnline(true);
    const r = await tick(at(30));
    expect(gh.vars.HEAVY_RUNNER).toBe("kniga-heavy");
    expect(r.messages).toHaveLength(1);
    expect(r.messages[0]!.html).toContain("✅ Раннер <b>kniga-heavy-1</b> снова в сети");
    expect((await store.getRunnerState()).watch?.HEAVY_RUNNER?.switched).toBeUndefined();
    // и дальше тишина
    expect((await tick(at(35))).messages).toEqual([]);
  });

  it("значение менял человек (не то, что записал бот) → не трогаем, только сообщаем", async () => {
    const { gh, tick } = await switched();
    gh.vars.HEAVY_RUNNER = "my-own-label"; // человек поставил своё
    gh.calls.length = 0;
    gh.setOnline(true);
    const r = await tick(at(30));
    expect(gh.calls).toEqual([]);
    expect(gh.vars.HEAVY_RUNNER).toBe("my-own-label");
    expect(r.messages).toHaveLength(1);
    expect(r.messages[0]!.html).toContain("значение меняли вручную, бот его не трогает");
    expect((await tick(at(35))).messages).toEqual([]);
  });

  it("человек вернул метку, пока раннер всё ещё офлайн — бот переключает заново (новая запись о переключении)", async () => {
    const { gh, store, tick } = await switched();
    gh.vars.HEAVY_RUNNER = "kniga-heavy";
    await tick(at(25));
    expect(gh.vars.HEAVY_RUNNER).toBe("ubuntu-latest");
    expect((await store.getRunnerState()).watch?.HEAVY_RUNNER?.switched?.at).toBe(at(25).toISOString());
  });
});

describe("сторож раннера: зависшие job", () => {
  const job = (runId: number, ageMin: number, labels = ["kniga-heavy"]): QueuedJob => ({
    runId,
    jobId: runId * 10,
    labels,
    createdAt: new Date(at(20).getTime() - ageMin * 60_000).toISOString(),
  });

  it("stuckRuns: только метки раннера и дольше 20 мин, прогон — один раз", () => {
    const jobs = [job(1, 25), job(1, 40), job(2, 5), job(3, 90, ["ubuntu-latest"])];
    expect(stuckRuns(jobs, ["kniga-heavy"], at(20))).toEqual([1]);
  });

  it("после переключения отменяет прогоны с job > 20 мин в очереди, на следующем заходе перезапускает в облаке", async () => {
    const { gh, tick } = setup();
    gh.setOnline(false);
    gh.queued = [job(101, 30), job(102, 5), job(103, 45, ["ubuntu-latest"])];
    await tick(at(0));
    const r1 = await tick(at(20));
    expect(gh.calls).toContain("cancel 101");
    expect(gh.calls).not.toContain("cancel 102");
    expect(gh.calls).not.toContain("cancel 103");
    expect(r1.messages.some((m) => m.html.includes("♻️"))).toBe(false); // ещё не остановился
    expect(gh.calls.filter((c) => c.startsWith("rerun"))).toEqual([]);

    gh.runStatuses[101] = "completed";
    gh.queued = [];
    const r2 = await tick(at(25));
    expect(gh.calls).toContain("rerun 101");
    expect(r2.messages.some((m) => m.html.includes("перезапущены в облаке: 1"))).toBe(true);
    // второй раз не перезапускаем
    gh.calls.length = 0;
    await tick(at(30));
    expect(gh.calls).toEqual([]);
  });

  it("до переключения (офлайн < порога) job не трогаем", async () => {
    const { gh, tick } = setup();
    gh.setOnline(false);
    gh.queued = [job(101, 30)];
    await tick(at(0));
    expect(gh.calls).toEqual([]);
  });
});

describe("сторож раннера: нет прав (403)", () => {
  it("одна тревога про права и тишина до исправления; после исправления — работает", async () => {
    const { gh, store, tick } = setup();
    gh.forbid = "runners";
    const r1 = await tick(at(0));
    expect(r1.messages).toHaveLength(1);
    expect(r1.messages[0]!.html).toContain("нет прав Administration: Read / Variables: Read and write");
    for (const min of [5, 10, 200]) expect((await tick(at(min))).messages).toEqual([]);
    expect((await store.getRunnerState()).forbiddenAt).toBeTruthy();

    gh.forbid = null;
    expect((await tick(at(210))).messages).toEqual([]);
    expect((await store.getRunnerState()).forbiddenAt).toBeUndefined();
    // права снова пропали — снова одна тревога
    gh.forbid = "runners";
    expect((await tick(at(215))).messages).toHaveLength(1);
  });

  it("нет права на запись переменных — тоже одна тревога про права, ложного «переключено» нет", async () => {
    const { gh, tick } = setup();
    gh.setOnline(false);
    gh.forbid = "vars-write";
    await tick(at(0));
    const r = await tick(at(20));
    expect(r.messages).toHaveLength(1);
    expect(r.messages[0]!.html).toContain("нет прав");
    expect(r.messages[0]!.html).not.toContain("переключены");
    expect((await tick(at(25))).messages).toEqual([]);
  });

  it("без токена на запись сторож молчит", async () => {
    const { gh, tick } = setup();
    gh.canWrite = false;
    gh.forbid = "runners";
    expect((await tick(at(0))).messages).toEqual([]);
  });
});

describe("/runner", () => {
  it("статус раннеров, переменные, кто переключил, очередь", async () => {
    const { gh, store, tick } = setup();
    gh.setOnline(false);
    await tick(at(0));
    gh.queued = [{ runId: 7, jobId: 70, labels: ["kniga-heavy"], createdAt: new Date(at(30).getTime() - 40 * 60_000).toISOString() }];
    await tick(at(20));
    const text = await runnerStatusText({ cfg, gh: gh as unknown as GithubApi, store, now: () => at(30) });
    expect(text).toContain("🔴 kniga-heavy-1 — не в сети");
    expect(text).toContain("HEAVY_RUNNER = <code>ubuntu-latest</code> — переключил бот");
    expect(text).toContain("LIGHT_RUNNER — не задана");
  });

  it("раннер в сети, переменная не трогалась; очередь пуста", async () => {
    const { gh, store } = setup();
    const text = await runnerStatusText({ cfg, gh: gh as unknown as GithubApi, store, now: () => at(0) });
    expect(text).toContain("🟢 kniga-heavy-1 — в сети, свободен");
    expect(text).toContain("HEAVY_RUNNER = <code>kniga-heavy</code> — не переключали");
    expect(text).toContain("на метках kniga-*: <b>0</b>");
  });

  it("значение задано вручную", async () => {
    const { gh, store } = setup();
    gh.vars.HEAVY_RUNNER = "ubuntu-latest";
    const text = await runnerStatusText({ cfg, gh: gh as unknown as GithubApi, store, now: () => at(0) });
    expect(text).toContain("значение задано вручную");
  });

  it("403 — подсказка про права", async () => {
    const { gh, store } = setup();
    gh.forbid = "runners";
    const text = await runnerStatusText({ cfg, gh: gh as unknown as GithubApi, store, now: () => at(0) });
    expect(text).toContain("нет прав Administration: Read");
  });
});
