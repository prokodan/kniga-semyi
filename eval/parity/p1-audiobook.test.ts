// П1 (волна П «Финальный полишинг», флаг audiobook_v1): сторожа решений по аудиокниге — путь как у ручек семьи без базы
// (память процесса): заказ → демо-оплата → настоящий порт А1 (lib/audiobook) → возврат настоящими narratorStarted /
// stopRefunded / followEdition. Без имён и текстов семей.
//   #1598 возврат знает язык и регион; #1603 возврат закрывает обе дорожки, переозвучка не открывает возврат;
//   #1602 апгрейд версии — аудиокнига следует за версией (новые главы бесплатно, без повторного подтверждения);
//   #1606 удаление книги — ссылка родных уходит, в окне удаления сборка не идёт; #1591 согласие голоса родного на аудиокнигу.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const deletion = vi.hoisted(() => ({ scheduled: new Set<string>() }));
vi.mock("@/lib/db/cabinet", async (orig) => ({
  ...(await orig<typeof import("@/lib/db/cabinet")>()),
  deletionScheduledAt: async (id: string) => (deletion.scheduled.has(id) ? new Date().toISOString() : null),
}));
const pdf = vi.hoisted(() => ({ calls: [] as { familyId: string; origin: string }[], hasPdf: new Set<string>() }));
vi.mock("@/lib/book/build", async (orig) => ({
  ...(await orig<typeof import("@/lib/book/build")>()),
  latestBook: async (id: string) => (pdf.hasPdf.has(id) ? { pdf_url: "x.pdf" } : null),
}));
vi.mock("@/lib/book/background", async (orig) => ({
  ...(await orig<typeof import("@/lib/book/background")>()),
  queueBookPdf: async (familyId: string, origin: string) => (pdf.calls.push({ familyId, origin }), { state: "queued", progress: {} }),
}));
import * as a1 from "@/lib/audiobook";
import { MemoryAudiobookShares } from "@/lib/audiobook/aux";
import { runAudiobookJob } from "@/lib/audiobook/job";
import { audiobookStore } from "@/lib/db/audiobook";
import { memoryPaymentsStore } from "@/lib/db/payments";
import type { JobCtx } from "@/lib/jobs/types";
import { buyAudiobook, setAudiobookSalePort } from "@/lib/payments/audiobook-server";
import { serverPayments } from "@/lib/payments/server";
import { audiobookConsent, awaitsAudiobookConsent, CONSENT_AUDIOBOOK_LATER } from "@/lib/voices/core";

const FLAGS = "payments_v2,audiobook_v1,book_editions,lang_kk,lang_tr,book_any_lang";
const origin = "http://localhost";
const URLS = { returnUrl: "http://x/", failUrl: "http://x/", resultUrl: "http://x/" };

beforeEach(() => {
  vi.stubEnv("FLAGS_ON", FLAGS);
  setAudiobookSalePort(null);
  deletion.scheduled.clear();
});

const family = (book_langs: string[]) => ({ id: crypto.randomUUID(), source: "family" as const, labs: [] as string[], book_langs });

async function pay(familyId: string, sku: string, meta?: Record<string, string>) {
  const p = serverPayments();
  const r = await p.createOrder({ familyId, items: [{ sku, ...(meta ? { meta } : {}) }], idempotencyKey: `p1-${crypto.randomUUID()}` });
  const start = await p.createPayment(r.order, URLS);
  if (start.confirmation) await p.handleWebhook(r.order.provider, start.confirmation.rawBody, start.confirmation.signature);
  return (await p.getStatus(r.order.id))!;
}

const view = async (familyId: string) => (await a1.status(familyId)).map((v) => [v.lang, v.track, v.status, v.error ?? null]).sort();
const rights = async (familyId: string) => (await memoryPaymentsStore().entitlementsOf(familyId)).filter((e) => !e.revoked_at).map((e) => e.sku);
const buy = (f: ReturnType<typeof family>, kind: "base" | "lang" | "redo", lang: string) => buyAudiobook({ family: f, token: "tok", kind, lang, origin });
const rowOf = async (familyId: string, lang: string, track: "A" | "B") => (await a1.status(familyId)).find((v) => v.lang === lang && v.track === track)!;
const store = () => audiobookStore()!;

/** Готовая дорожка: главы собраны (как после сборки), статус ready. */
async function markReady(familyId: string, id: string, chapterIds: string[]) {
  const r = (await store().get(familyId, id))!;
  const chapters = chapterIds.map((cid, i) => ({ n: i + 1, id: cid, blocks: [cid], items: 1, done: true, duration_sec: 10, m4a: `${familyId}/ab/${i}.m4a`, mp3: `${familyId}/ab/${i}.mp3` }));
  await store().update(familyId, id, { status: "ready", chapters, chapters_total: chapters.length, chapters_done: chapters.length, confirmed_at: r.confirmed_at, ready_at: new Date().toISOString() }, [r.status]);
}

describe("П1 #1597 · QR аудиокниги на обложке", () => {
  it("PDF уже собран — после оплаты аудиокниги пересборка PDF ставится с адресом сервиса (оплата уведомлением — без адреса запроса)", async () => {
    vi.stubEnv("APP_ORIGIN", "https://app.example");
    const f = family(["ru"]);
    pdf.hasPdf.add(f.id);
    pdf.calls.length = 0;
    await buy(f, "base", "ru");
    expect(pdf.calls.length).toBeGreaterThan(0);
    expect(pdf.calls.every((c) => c.familyId === f.id && c.origin === "https://app.example")).toBe(true);
    // без origin (оплата пришла уведомлением) задание всё равно ставится
    pdf.calls.length = 0;
    expect(await a1.requeueCoverPdf(f.id)).toBe(true);
    expect(pdf.calls).toEqual([{ familyId: f.id, origin: "" }]);
  });

  it("PDF ещё нет — ничего не ставим (соберётся с QR сам)", async () => {
    pdf.calls.length = 0;
    expect(await a1.requeueCoverPdf(crypto.randomUUID(), origin)).toBe(false);
    expect(pdf.calls).toEqual([]);
  });
});

describe("П1 #1598 · возврат знает язык", () => {
  it("возврат второго языка не трогает первый; подтверждение одного языка не закрывает возврат другого", async () => {
    const f = family(["ru", "kk"]);
    const base = await buy(f, "base", "ru");
    const kk = await buy(f, "lang", "kk");
    // ru: «Книга вслух» подтверждена — возврат основного закрыт; kk ещё не подтверждён — возврат kk открыт
    await a1.confirm(f.id, (await rowOf(f.id, "ru", "A")).id);
    await expect(serverPayments().refund(base.orderId, "family_request")).rejects.toMatchObject({ code: "not_refundable" });
    expect((await serverPayments().refund(kk.orderId, "family_request")).status).toBe("refunded");
    expect(await view(f.id)).toEqual([
      ["kk", "A", "failed", "refunded"],
      ["ru", "A", "queued", null],
      ["ru", "B", "queued", null],
    ]);
    expect(await rights(f.id)).toContain("extra.audiobook");
  });

  it("подтверждён второй язык — возврат основного открыт, останавливает только основной язык (A и B)", async () => {
    const f = family(["ru", "kk"]);
    const base = await buy(f, "base", "ru");
    await buy(f, "lang", "kk");
    await a1.confirm(f.id, (await rowOf(f.id, "kk", "A")).id);
    expect((await serverPayments().refund(base.orderId, "family_request")).status).toBe("refunded");
    expect(await view(f.id)).toEqual([
      ["kk", "A", "queued", null],
      ["ru", "A", "failed", "refunded"],
      ["ru", "B", "failed", "refunded"],
    ]);
  });
});

describe("П1 #1603 · возврат закрывает обе дорожки", () => {
  it("готовая B до подтверждения A: возврат — B закрыта (ни плеера, ни скачивания), повтора нет", async () => {
    const f = family(["ru"]);
    const base = await buy(f, "base", "ru");
    const b = await rowOf(f.id, "ru", "B");
    await markReady(f.id, b.id, ["childhood"]);
    expect((await serverPayments().refund(base.orderId, "family_request")).status).toBe("refunded");
    expect((await a1.get(f.id, b.id))).toMatchObject({ status: "failed", error: "refunded" });
    expect(await a1.urls(f.id, b.id)).toBeNull();
    await expect(a1.retry(f.id, b.id)).rejects.toMatchObject({ code: "status" });
    expect(await a1.retryFamily(f.id)).toBe(0);
  });

  // Ф1 (#1620, решение 20.12): возврат переозвучки до подтверждения — прежняя «Книга вслух» снова «готово» (была: failed redo_refunded)
  it("оплаченная переозвучка не открывает возврат исходного заказа; саму переозвучку до её подтверждения вернуть можно — прежняя озвучка снова доступна", async () => {
    const f = family(["ru"]);
    const base = await buy(f, "base", "ru");
    const a = await rowOf(f.id, "ru", "A");
    await a1.confirm(f.id, a.id);
    await markReady(f.id, a.id, ["childhood"]);
    const redo = await buy(f, "redo", "ru");
    expect(await a1.get(f.id, a.id)).toMatchObject({ status: "awaiting_confirm" });
    await expect(serverPayments().refund(base.orderId, "family_request")).rejects.toMatchObject({ code: "not_refundable" });
    expect((await serverPayments().refund(redo.orderId, "family_request")).status).toBe("refunded");
    expect(await a1.get(f.id, a.id)).toMatchObject({ status: "ready", error: null, listen: { previous: false, complete: true } });
    expect((await store().get(f.id, a.id))!).toMatchObject({ redo_count: 0, ver: 0, live: null });
    await expect(serverPayments().refund(base.orderId, "family_request")).rejects.toMatchObject({ code: "not_refundable" });
    await expect(a1.retry(f.id, a.id)).rejects.toMatchObject({ code: "status" });
    expect(await view(f.id)).toContainEqual(["ru", "B", "queued", null]);
  });
});

describe("П1 #1602 · апгрейд версии: аудиокнига следует за книгой", () => {
  it("Стандарт → Полная: обе дорожки на Полной, готовые — снова в очереди с готовыми главами, A без повторного подтверждения; отметка «добавились главы»; возврат доплаты — назад к Стандарту", async () => {
    const f = family(["ru"]);
    await pay(f.id, "book.standard");
    await buy(f, "base", "ru");
    const a = await rowOf(f.id, "ru", "A");
    const b = await rowOf(f.id, "ru", "B");
    await a1.confirm(f.id, a.id);
    const std = (await import("@/lib/audiobook/intro")).audiobookChapters("standard").map((c) => c.id);
    await markReady(f.id, a.id, std);
    await markReady(f.id, b.id, std);

    const up = await pay(f.id, "upgrade.standard.full");
    expect(up.status).toBe("paid");
    const after = await a1.status(f.id);
    for (const v of after) {
      expect(v).toMatchObject({ edition: "full", status: "queued" });
      expect(v.addedAt).toBeTruthy();
    }
    expect(a1.chaptersAddedRecently(after)).toBe(true);
    const rowA = (await store().get(f.id, a.id))!;
    expect(rowA.confirmed_at).toBeTruthy(); // подтверждение прежнее — «Книгу вслух» второй раз не проверяют
    expect(rowA.chapters.filter((c) => c.done)).toHaveLength(std.length); // готовые главы на месте, озвучиваются только новые
    expect(await rights(f.id)).toContain("extra.audiobook");

    expect((await serverPayments().refund(up.id, "family_request")).status).toBe("refunded");
    const back = await a1.status(f.id);
    for (const v of back) {
      expect(v.edition).toBe("standard");
      expect(v.addedAt ?? null).toBeNull();
    }
    expect(a1.chaptersAddedRecently(back)).toBe(false);
  });

  it("A ещё ждёт подтверждения — версия меняется, статус прежний (сборку поставит подтверждение)", async () => {
    const f = family(["ru"]);
    await pay(f.id, "book.standard");
    await buy(f, "base", "ru");
    await pay(f.id, "upgrade.standard.full");
    expect((await rowOf(f.id, "ru", "A"))).toMatchObject({ status: "awaiting_confirm", edition: "full" });
  });
});

describe("П1 #1606 · удаление книги", () => {
  const ctx = (): JobCtx => ({ origin, deadline: Date.now() + 60_000, attempt: 1, now: () => Date.now(), enqueue: async () => "queued" });

  it("окно удаления: шаг сборки не идёт (как с выключенным флагом), отменили удаление — снова идёт", async () => {
    const f = family(["ru"]);
    await buy(f, "base", "ru");
    const b = await rowOf(f.id, "ru", "B");
    deletion.scheduled.add(f.id);
    expect(await a1.audiobookFlagOn(f.id)).toBe(false);
    expect(await runAudiobookJob({ family: f.id, id: b.id }, ctx())).toEqual({ note: { skipped: "flag" } });
    deletion.scheduled.delete(f.id);
    expect(await a1.audiobookFlagOn(f.id)).toBe(true);
  });

  it("строка номера ссылки родных удаляется вместе с книгой", async () => {
    const shares = new MemoryAudiobookShares();
    const id = crypto.randomUUID();
    await shares.bump(id);
    expect(await shares.rev(id)).toBe(1);
    await shares.remove(id);
    expect(await shares.rev(id)).toBe(0);
    expect(shares.revs.has(id)).toBe(false);
  });
});

describe("П1 #1591 · голос родного со старым согласием", () => {
  it("fv-1 — только книга (ждёт согласия на аудиокнигу); после нажатия записавшего — и аудиокнига", () => {
    expect(audiobookConsent("fv-1")).toBe(false);
    expect(awaitsAudiobookConsent("fv-1")).toBe(true);
    expect(audiobookConsent(CONSENT_AUDIOBOOK_LATER)).toBe(true);
    expect(awaitsAudiobookConsent(CONSENT_AUDIOBOOK_LATER)).toBe(false);
    expect(awaitsAudiobookConsent("fv-2")).toBe(false);
    expect(CONSENT_AUDIOBOOK_LATER.length).toBeLessThanOrEqual(20); // check в базе: 1–20 символов
  });
});
