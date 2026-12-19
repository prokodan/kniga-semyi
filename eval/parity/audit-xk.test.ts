// ХК (контрольный аудит «Перед включением в проде», 20.12): сторожа краевых случаев на стыке версий книги, аудиокниги,
// турецкого и оплаты — там, где сторожа не было (docs/audit/2026-12-20-prelaunch.md, часть 3). Найденные ошибки — issues с
// меткой audit-xk (it.fails и todo не добавляем, решение Данила). Код продукта не менялся.
//
// Путь — как у ручек семьи без базы (память процесса): заказ → демо-оплата → права → записи аудиокниги настоящим портом А1
// (lib/audiobook), возврат — настоящими narratorStarted / stopRefunded (в lib/payments/audiobook-refund.test.ts порт — заглушка).
import { readFileSync } from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { EDITION_PROFILES } from "@/content/editions";
import * as a1 from "@/lib/audiobook";
import { audiobookChapters } from "@/lib/audiobook/intro";
import { runAudiobookJob } from "@/lib/audiobook/job";
import { DEFAULT_MALE_VOICE, FEMALE_VOICE, narratorVoiceFor } from "@/lib/audiobook/narrator";
import { sweepAudiobooks } from "@/lib/audiobook/sweep";
import { audiobookStore } from "@/lib/db/audiobook";
import { EXCLUDED, MOVE_TABLES } from "@/lib/db/move/tables";
import { memoryPaymentsStore } from "@/lib/db/payments";
import { nativeStageDef } from "@/lib/i18n/languages";
import type { EnqueueSpec, JobCtx } from "@/lib/jobs/types";
import { audiobookShop, buyAudiobook, setAudiobookSalePort } from "@/lib/payments/audiobook-server";
import { serverPayments } from "@/lib/payments/server";
import { audiobookConsent, CONSENT_VERSION } from "@/lib/voices/core";

const ROOT = process.cwd();
const read = (file: string) => readFileSync(path.join(ROOT, file), "utf8");

const FLAGS = "payments_v2,audiobook_v1,book_editions,lang_kk,lang_tr,book_any_lang";
const origin = "http://localhost";
const URLS = { returnUrl: "http://x/", failUrl: "http://x/", resultUrl: "http://x/" };

beforeEach(() => {
  vi.stubEnv("FLAGS_ON", FLAGS);
  setAudiobookSalePort(null); // настоящий порт А1; хранилище аудиокниг — память процесса
});

const family = (book_langs: string[]) => ({ id: crypto.randomUUID(), source: "family" as const, labs: [] as string[], book_langs });

/** Заказ → демо-оплата → уведомление (как POST /api/checkout). */
async function pay(familyId: string, sku: string, meta?: Record<string, string>) {
  const p = serverPayments();
  const r = await p.createOrder({ familyId, items: [{ sku, ...(meta ? { meta } : {}) }], idempotencyKey: `xk-${crypto.randomUUID()}` });
  const start = await p.createPayment(r.order, URLS);
  if (start.confirmation) await p.handleWebhook(r.order.provider, start.confirmation.rawBody, start.confirmation.signature);
  return (await p.getStatus(r.order.id))!;
}

const rows = async (familyId: string) => (await a1.status(familyId)).map((v) => [v.lang, v.track, v.status]).sort();
const rights = async (familyId: string) => (await memoryPaymentsStore().entitlementsOf(familyId)).filter((e) => !e.revoked_at).map((e) => e.sku);
const buyBase = (f: ReturnType<typeof family>, lang: string) => buyAudiobook({ family: f, token: "tok", kind: "base", lang, origin });

describe("ХК · апгрейд и возврат при купленной аудиокниге", () => {
  it("апгрейд Стандарт → Полная при купленной аудиокниге: доплата 2 000 ₸, право и записи аудиокниги на месте; возврат доплаты аудиокнигу не останавливает", async () => {
    const f = family(["ru"]);
    await pay(f.id, "book.standard");
    expect((await buyBase(f, "ru")).amountKzt).toBe(6_900);
    const before = await rows(f.id);
    expect(before).toEqual([
      ["ru", "A", "awaiting_confirm"],
      ["ru", "B", "queued"],
    ]);

    const up = await pay(f.id, "upgrade.standard.full");
    expect(up).toMatchObject({ status: "paid", amount_kzt: 2_000 });
    expect(await serverPayments().editionOf(f.id)).toBe("full");
    expect(await rights(f.id)).toContain("extra.audiobook");
    expect(await rows(f.id)).toEqual(before); // вторых записей нет, статусы прежние

    expect((await serverPayments().refund(up.id, "family_request")).status).toBe("refunded");
    expect(await serverPayments().editionOf(f.id)).toBe("standard");
    expect(await rights(f.id)).toContain("extra.audiobook");
    expect(await rows(f.id)).toEqual(before); // возврат доплаты — не возврат аудиокниги: сборка не остановлена
  });

  it("возврат аудиокниги до подтверждения «Книги вслух» (настоящий порт): незаконченные записи остановлены (failed · refunded), право снято, версия книги не тронута", async () => {
    const f = family(["ru"]);
    await pay(f.id, "book.standard");
    const ab = await buyBase(f, "ru");
    expect((await serverPayments().refund(ab.orderId, "family_request")).status).toBe("refunded");
    expect((await a1.status(f.id)).map((v) => [v.track, v.status, v.error]).sort()).toEqual([
      ["A", "failed", "refunded"],
      ["B", "failed", "refunded"],
    ]);
    expect(await rights(f.id)).not.toContain("extra.audiobook");
    expect(await serverPayments().editionOf(f.id)).toBe("standard");
  });

  it("после подтверждения «Книги вслух» возврат аудиокниги отклонён (настоящий порт): записи и право на месте", async () => {
    const f = family(["ru"]);
    const ab = await buyBase(f, "ru");
    const rowA = (await a1.status(f.id)).find((v) => v.track === "A")!;
    await a1.confirm(f.id, rowA.id);
    await expect(serverPayments().refund(ab.orderId, "family_request")).rejects.toMatchObject({ code: "not_refundable" });
    expect(await rows(f.id)).toEqual([
      ["ru", "A", "queued"],
      ["ru", "B", "queued"],
    ]);
    expect(await rights(f.id)).toContain("extra.audiobook");
  });
});

describe("ХК · аудиокнига при книге tr | ru", () => {
  it("основной язык аудиокниги — турецкий (первый язык книги), 6 900 ₸; русский — следующим языком за 2 900 ₸; записи: tr — A и B, ru — только A", async () => {
    const f = family(["tr", "ru"]);
    await expect(buyBase(f, "ru")).rejects.toThrow(/нет в вашей книге/);
    expect((await buyBase(f, "tr")).amountKzt).toBe(6_900);
    const offers = (await audiobookShop(f)).offers.map((o) => [o.kind, o.lang, o.state, o.priceKzt]);
    expect(offers).toContainEqual(["base", "tr", "owned", 6_900]);
    expect(offers).toContainEqual(["lang", "ru", "buy", 2_900]);
    expect((await buyAudiobook({ family: f, token: "tok", kind: "lang", lang: "ru", origin })).amountKzt).toBe(2_900);
    expect(await rows(f.id)).toEqual([
      ["ru", "A", "awaiting_confirm"],
      ["tr", "A", "awaiting_confirm"],
      ["tr", "B", "queued"],
    ]);
  });
});

describe("ХК · Короткая + «Добавить язык» + аудиокнига", () => {
  it("записи аудиокниги — по Короткой (5 глав) на основном и на докупленном языке; суммы: 12 900 + 4 900 + 6 900 + 2 900 ₸", async () => {
    const f = family(["ru", "kk", "en"]);
    expect(await pay(f.id, "book.short")).toMatchObject({ status: "paid", amount_kzt: 12_900 });
    expect(await pay(f.id, "extra.lang", { lang: "en" })).toMatchObject({ status: "paid", amount_kzt: 4_900 });
    expect((await buyBase(f, "ru")).amountKzt).toBe(6_900);
    expect((await buyAudiobook({ family: f, token: "tok", kind: "lang", lang: "en", origin })).amountKzt).toBe(2_900);

    const views = await a1.status(f.id);
    expect(views.map((v) => [v.lang, v.track]).sort()).toEqual([
      ["en", "A"],
      ["ru", "A"],
      ["ru", "B"],
    ]);
    expect([...new Set(views.map((v) => v.edition))]).toEqual(["short"]);
    expect(audiobookChapters("short")).toBe(EDITION_PROFILES.short.chapters);
    expect(audiobookChapters("short")).toHaveLength(5);
    expect(audiobookChapters(null)).toBe(EDITION_PROFILES.standard.chapters); // книга без версии — как Стандарт

    const paid = (await memoryPaymentsStore().ordersOf(f.id)).filter((o) => o.status === "paid");
    expect(paid.reduce((sum, o) => sum + o.amount_kzt, 0)).toBe(12_900 + 4_900 + 6_900 + 2_900);
  });
});

describe("ХК · переезд семьи в другой регион: ссылки родных и аудиокнига", () => {
  const byName = new Map(MOVE_TABLES.map((t) => [t.name, t]));

  it("с семьёй переезжают строки аудиокниги, ссылки и записи родных, заказы и права (выбор — по family_id)", () => {
    for (const name of ["audiobooks", "kin_links", "kin_questions", "voice_links", "family_voices", "orders", "entitlements"]) {
      expect(byName.get(name)?.select, name).toEqual({ kind: "family", column: "family_id" });
    }
    expect(byName.get("refunds")?.select).toEqual({ kind: "via", column: "order_id", parent: "orders" });
  });

  it("номер ссылки аудиокниги для родных не переезжает и не чистится: он в регионе по умолчанию (id семьи при переезде тот же)", () => {
    expect(byName.has("audiobook_shares")).toBe(false);
    expect(EXCLUDED.audiobook_shares?.purge).toBe(false);
    const src = read("lib/db/audiobook/index.ts");
    expect(src).toMatch(/export function audiobookShares\(\)[^}]*sqlFor\("audiobook", DEFAULT_DATA_REGION\)/);
    expect(src).toMatch(/export function ttsBudgetStore\(\)[^}]*sqlFor\("audiobook", DEFAULT_DATA_REGION\)/);
  });
});

describe("ХК · удаление книги и выключение флага посреди сборки аудиокниги", () => {
  const ctx = (): JobCtx => ({ origin, deadline: Date.now() + 60_000, attempt: 1, now: () => Date.now(), enqueue: async () => "queued" });

  it("книгу удалили во время сборки: строки аудиокниги уже нет (каскад от families) — шаг молча выходит, без ошибки и без продолжения", async () => {
    expect(await runAudiobookJob({ family: crypto.randomUUID(), id: crypto.randomUUID() }, ctx())).toEqual({ note: { skipped: "row" } });
    expect(read("supabase/migrations/20261219020000_a1_audiobooks.sql")).toMatch(/family_id uuid not null references public\.families\(id\) on delete cascade/);
  });

  it("флаг audiobook_v1 выключили посреди сборки: шаг не идёт, запись остаётся «в очереди», право на месте; сторож подхватывает её только после включения флага", async () => {
    const f = family(["ru"]);
    await buyBase(f, "ru");
    const rowB = (await a1.status(f.id)).find((v) => v.track === "B")!;
    const sweep = async () => {
      const keys: string[] = [];
      await sweepAudiobooks({
        store: audiobookStore()!,
        region: null,
        now: Date.now() + 2 * 60 * 60_000,
        flagOn: a1.audiobookFlagOn,
        plan: async () => {
          throw new Error("состав глав здесь не нужен");
        },
        enqueue: async (s: EnqueueSpec) => {
          keys.push(String(s.key));
          return "queued";
        },
        jobKind: a1.AUDIOBOOK_JOB,
        jobKey: a1.audiobookJobKey,
      });
      return keys;
    };

    vi.stubEnv("FLAGS_ON", "payments_v2");
    expect(await runAudiobookJob({ family: f.id, id: rowB.id }, ctx())).toEqual({ note: { skipped: "flag" } });
    expect((await a1.get(f.id, rowB.id))?.status).toBe("queued");
    expect(await rights(f.id)).toContain("extra.audiobook");
    expect(await sweep()).not.toContain(a1.audiobookJobKey(rowB.id));

    vi.stubEnv("FLAGS_ON", FLAGS);
    expect(await sweep()).toContain(a1.audiobookJobKey(rowB.id));
  });
});

describe("ХК · решения Данила 19.12 и порядок включения", () => {
  it("диктор: рассказчик — Charon по умолчанию, рассказчица и пол не указан — Gacrux", () => {
    expect(DEFAULT_MALE_VOICE).toBe("Charon");
    expect(FEMALE_VOICE).toBe("Gacrux");
    expect(narratorVoiceFor("m")).toBe("Charon");
    expect(narratorVoiceFor("f")).toBe("Gacrux");
    expect(narratorVoiceFor(null)).toBe("Gacrux");
  });

  it("#1574: согласие родных на всех шести языках говорит об аудиокниге; версия согласия fv-2, голоса с fv-1 в аудиокнигу не идут", () => {
    const word: Record<string, RegExp> = { ru: /аудиокниг/, kk: /аудиокітап/, ko: /오디오북/, en: /audiobook/, uk: /аудіокниз/, tr: /sesli kitap/ };
    for (const [lang, re] of Object.entries(word)) {
      const line = read(`lib/i18n/dict/${lang}/voices.ts`)
        .split("\n")
        .find((l) => l.includes('"fv.consent.agree"'));
      expect(line, lang).toMatch(re);
    }
    expect(CONSENT_VERSION).toBe("fv-2");
    expect(audiobookConsent("fv-2")).toBe(true);
    expect(audiobookConsent("fv-1")).toBe(false);
    expect(audiobookConsent(null)).toBe(false);
  });

  it("ступени «книга сразу на языке»: tr — выключено, потолок pilot (до on — отдельный PR); kk — on; en, uk, ko — выключено с потолком on", () => {
    expect(nativeStageDef("tr")).toMatchObject({ default: "off", ceiling: "pilot" });
    expect(nativeStageDef("kk")).toMatchObject({ default: "on", ceiling: "on" });
    for (const lang of ["en", "uk", "ko"]) expect(nativeStageDef(lang), lang).toMatchObject({ default: "off", ceiling: "on" });
    expect(nativeStageDef("ru")).toEqual({ default: "on", ceiling: "on" });
  });

  it("ни один из 14 флагов ранбука не включён всем в коде (everyone): включение — только FLAGS_ON или labs семьи", () => {
    const flags = ["promo_v1", "review_v2", "start_v3", "lang_live", "i18n_v1", "interview_lang_full", "book_any_lang", "spoken_en", "spoken_uk", "spoken_ko", "lang_tr", "spoken_tr", "book_editions", "audiobook_v1"];
    for (const name of flags) expect(read(`lib/flags/defs/${name}.ts`), name).not.toMatch(/everyone\s*:\s*true/);
  });
});
