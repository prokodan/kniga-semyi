// Т16 (13.12): /akcc — воронка теста семей АКНЦ. Текст (порог k, HTML Telegram, только числа), команда без флага, строка в
// сводке за test_banner, сторож порога «рассказ в обработке» против ALERTS.storyStuckMin.
import { beforeEach, describe, expect, it } from "vitest";
import { ORG_STUCK, type OrgFunnel } from "@/lib/community/store";
import { akccLine, akccText } from "./akcc";
import { ALERTS, type BotConfig } from "./config";
import type { GithubApi } from "./github";
import { createBot } from "./handler";
import { MemoryBotStore } from "./store";
import type { SendOptions, TelegramApi, TgUpdate } from "./telegram";

const GROUP = -1001234567890;
const NOW = new Date("2026-12-13T04:00:00Z"); // 09:00 Алматы

const cfg: BotConfig = {
  telegramToken: "123:SECRET",
  chatId: String(GROUP),
  repo: "prokodan/kniga-semyi",
  vercelUrl: "https://vercel.com/prokodan/kniga-semyi",
  limits: { dbBytes: 500 * 1024 * 1024, storageBytes: 1024 * 1024 * 1024 },
  vercelEnv: "production",
  runnerOfflineMin: 20,
  oracleUrl: "https://cloud.oracle.com/compute/instances",
};

const funnel = (over: Partial<OrgFunnel> = {}): OrgFunnel => ({
  books: { total: 12, today: 7 },
  consent: 10,
  firstRecord: 8,
  roots: 4,
  chapters: 9,
  voice: { answers: 31, minutes: 47.5 },
  feedbackDay: { book: 5, record: 0, cabinet: 1 },
  stuck: { noFirstRecord: 2, processing: 1 },
  ...over,
});

/** HTML Telegram: кроме разрешённых тегов — ни одного «<» (иначе Telegram отвергнет сообщение, например «<3»). */
const rawLt = (html: string) => html.replace(/<\/?(b|i|code|pre)>|<a href="[^"<>]*">|<\/a>/g, "").includes("<");

describe("Т16: текст /akcc", () => {
  it("все числа воронки: книги всего / за сутки, согласие, первая запись, «Корни», главы, голос, проблемы по страницам, застряли", () => {
    const t = akccText(funnel());
    expect(t).toContain("Книг по ссылке центра: <b>12</b> · за сутки <b>7</b>");
    expect(t).toContain("согласие <b>10</b> · первая запись <b>8</b> · «Корни» готовы <b>4</b>");
    expect(t).toContain("Глав готово: <b>9</b>");
    expect(t).toContain("Ответов голосом: <b>31</b> · минут: <b>47,5</b>");
    expect(t).toContain("страница книги <b>5</b> · запись <b>0</b> · кабинет книги <b>&lt;3</b>");
    expect(t).toContain(`без первой записи &gt; ${ORG_STUCK.noRecordHours} ч — <b>&lt;3</b>`);
    expect(t).toContain(`рассказ в обработке &gt; ${ORG_STUCK.processingMin} мин — <b>&lt;3</b>`);
    expect(rawLt(t)).toBe(false);
  });

  it("порог k: 1 и 2 — «<3» везде (книги, шаги, главы, ответы, проблемы, застряли); 0 — «0»; 3 — числом", () => {
    const t = akccText(
      funnel({
        books: { total: 2, today: 1 },
        consent: 2,
        firstRecord: 1,
        roots: 0,
        chapters: 2,
        voice: { answers: 2, minutes: 13.5 },
        feedbackDay: { book: 1, record: 2, cabinet: 3 },
        stuck: { noFirstRecord: 1, processing: 0 },
      }),
    );
    expect(t).toContain("Книг по ссылке центра: <b>&lt;3</b> · за сутки <b>&lt;3</b>");
    expect(t).toContain("согласие <b>&lt;3</b> · первая запись <b>&lt;3</b> · «Корни» готовы <b>0</b>");
    expect(t).toContain("Глав готово: <b>&lt;3</b>");
    expect(t).toContain("страница книги <b>&lt;3</b> · запись <b>&lt;3</b> · кабинет книги <b>3</b>");
    expect(t).toContain("— <b>0</b>"); // processing = 0
    expect(rawLt(t)).toBe(false);
  });

  it("минуты голоса при 1–2 ответах скрыты («—»): по ним видна конкретная семья; без ответов — 0", () => {
    expect(akccText(funnel({ voice: { answers: 2, minutes: 13.5 } }))).toContain("Ответов голосом: <b>&lt;3</b> · минут: <b>—</b>");
    expect(akccText(funnel({ voice: { answers: 0, minutes: 0 } }))).toContain("Ответов голосом: <b>0</b> · минут: <b>0</b>");
    expect(akccText(funnel({ voice: { answers: 3, minutes: 12 } }))).toContain("минут: <b>12</b>");
    expect(akccText(funnel({ voice: { answers: 3, minutes: 12 } }))).not.toContain("13,5");
  });

  it("нет данных и нет книг — честные строки, без нулей вместо «не знаем»", () => {
    expect(akccText(null)).toContain("База не ответила");
    expect(akccText(null)).not.toContain("<b>0</b>");
    const none = akccText(funnel({ books: { total: 0, today: 0 } }));
    expect(none).toContain("книг ещё нет");
    expect(none).not.toContain("Глав готово");
  });

  it("в тексте только числа: ни токенов, ни uuid, ни ссылок семьи", () => {
    const all = [akccText(funnel()), akccLine(funnel()), akccText(null), akccLine(null)].join("\n");
    expect(all).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-/i);
    expect(all).not.toMatch(/\/(f|record|book)\/[A-Za-z0-9]{6,}/);
  });

  it("порог «в обработке» совпадает с тревогой очереди (ALERTS.storyStuckMin)", () => {
    expect(ORG_STUCK.processingMin).toBe(ALERTS.storyStuckMin);
  });
});

describe("Т16: строка сводки", () => {
  it("одна строка: книги (за сутки), согласие, первая запись, «Корни», застряли — с порогом k", () => {
    const l = akccLine(funnel({ stuck: { noFirstRecord: 4, processing: 2 } }));
    expect(l).toContain("🧭 Тест АКНЦ: книг <b>12</b> (за сутки <b>7</b>) · согласие <b>10</b> · первая запись <b>8</b> · «Корни» <b>4</b>");
    expect(l).toContain("застряли: без записи <b>4</b>, в обработке <b>&lt;3</b> — /akcc");
    expect(l).not.toContain("\n");
    expect(rawLt(l)).toBe(false);
  });

  it("нет данных / нет книг — строка всё равно есть (тишина не должна выглядеть как «всё хорошо»)", () => {
    expect(akccLine(null)).toContain("нет данных");
    expect(akccLine(funnel({ books: { total: 0, today: 0 } }))).toContain("книг по ссылке пока нет");
  });
});

class FakeTg implements TelegramApi {
  sent: { html: string; opts?: SendOptions }[] = [];
  async send(_c: number | string, html: string, opts?: SendOptions) {
    this.sent.push({ html, opts });
  }
  async edit(_c: number | string, _m: number, html: string, opts?: SendOptions) {
    this.sent.push({ html, opts });
  }
  async answer() {}
}

/** GitHub без данных: сводке нужны только списки. */
const gh = {
  canWrite: false,
  repo: cfg.repo,
  listIssues: async () => [],
  listPulls: async () => [],
  listMainRuns: async () => [],
  checksFor: async () => null,
  mainHead: async () => null,
  latestPreview: async () => null,
} as unknown as GithubApi;

const msg = (text: string, chat = GROUP, from = 1): TgUpdate => ({
  update_id: 1,
  message: { message_id: 1, chat: { id: chat, type: "supergroup" }, from: { id: from, first_name: "Данил" }, text },
});

let tg: FakeTg;
let store: MemoryBotStore;
type Akcc = NonNullable<Parameters<typeof createBot>[0]["akcc"]>;

function bot(v2: boolean, akcc?: Akcc) {
  return createBot({ cfg, tg, gh, store, now: () => NOW, v2: () => v2, akcc });
}

beforeEach(async () => {
  tg = new FakeTg();
  store = new MemoryBotStore();
  await store.upsertUser({ tg_id: 1, name: "Данил", github_login: "prokodan", role: "danil" });
});

describe("Т16: команда /akcc и сводка 09:00", () => {
  const on: Akcc = { enabled: () => true, funnel: async () => funnel() };

  it("/akcc отвечает без флагов — и при выключенном bot_v2 (внутренний инструмент), и при test_banner выкл", async () => {
    for (const v2 of [false, true]) {
      tg.sent = [];
      await bot(v2, { enabled: () => false, funnel: async () => funnel() }).handleUpdate(msg("/akcc"));
      expect(tg.sent).toHaveLength(1);
      expect(tg.sent[0]!.html).toContain("Тест семей АКНЦ");
      expect(tg.sent[0]!.html).toContain("Книг по ссылке центра: <b>12</b>");
    }
  });

  it("/akcc@бот в группе работает; чужой чат и незнакомец — молчание, как у остальных команд", async () => {
    await bot(false, on).handleUpdate(msg("/akcc@kniga_bot"));
    expect(tg.sent).toHaveLength(1);
    await bot(false, on).handleUpdate(msg("/akcc", -100999));
    await bot(false, on).handleUpdate(msg("/akcc", GROUP, 777)); // роли нет — бот просит выбрать роль, воронки не показывает
    expect(tg.sent.slice(1).some((s) => s.html.includes("Тест семей АКНЦ"))).toBe(false);
  });

  it("нет зависимости, база молчит или бросает — «нет данных», не ошибка и не нули", async () => {
    await bot(false).handleUpdate(msg("/akcc"));
    await bot(false, { enabled: () => true, funnel: async () => null }).handleUpdate(msg("/akcc"));
    await bot(false, {
      enabled: () => true,
      funnel: async () => {
        throw new Error("db down 3f2b8c1e-9d4a-4e6b-8a1f-7c5d2e9b0a11");
      },
    }).handleUpdate(msg("/akcc"));
    expect(tg.sent).toHaveLength(3);
    for (const s of tg.sent) {
      expect(s.html).toContain("База не ответила");
      expect(s.html).not.toContain("3f2b8c1e");
    }
  });

  it("строка в сводке 09:00 — пока включён test_banner; выключили — строки нет", async () => {
    const withLine = await bot(true, on).digestText();
    expect(withLine).toContain("🧭 Тест АКНЦ: книг <b>12</b>");
    expect(withLine.indexOf("🧭 Тест АКНЦ")).toBeLessThan(withLine.indexOf("Пульт — /menu"));
    expect(await bot(true, { enabled: () => false, funnel: async () => funnel() }).digestText()).not.toContain("Тест АКНЦ");
    expect(await bot(true).digestText()).not.toContain("Тест АКНЦ");
  });

  it("строка в сводке при сбое базы — «нет данных», сама сводка уходит", async () => {
    const html = await bot(true, {
      enabled: () => true,
      funnel: async () => {
        throw new Error("boom");
      },
    }).digestText();
    expect(html).toContain("🧭 Тест АКНЦ: нет данных");
    expect(html).toContain("Сводка «Книги семьи»");
  });

  it("/help в обоих режимах знает /akcc", async () => {
    for (const v2 of [false, true]) {
      tg.sent = [];
      await bot(v2).handleUpdate(msg("/help"));
      expect(tg.sent[0]!.html).toContain("/akcc");
    }
  });
});
