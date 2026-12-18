// В2a (#1487): ссылка родных, вопросы по ней, лимит, модерация владельцем, шифрование полей, включение (флаг + Полная).
import { randomUUID } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { KIN_MAX_ACTIVE } from "@/lib/interview/kin";
import { memoryPaymentsStore } from "@/lib/db/payments";
import { kinAad, openWith, parseSealed, sealPlain, sealWith } from "./fields";
import {
  MemoryKinStore,
  kinFamilyByToken,
  kinLinkFor,
  kinOn,
  kinQuestions,
  markKinAnswered,
  pendingKinAsks,
  reissueKinLink,
  setKinQuestionStatus,
  setKinStoreForTests,
  submitKinQuestion,
} from "./index";

let store: MemoryKinStore;
const fam = () => randomUUID();
const Q = { text: "Во что вы играли в детстве?", name: "Аня", age: 9 };

beforeEach(() => {
  store = new MemoryKinStore();
  setKinStoreForTests(store);
});
afterEach(() => {
  setKinStoreForTests(null);
  vi.unstubAllEnvs();
});

describe("ссылка родных", () => {
  it("одна действующая ссылка на семью; в базе — только хэш; токен ведёт к своей семье", async () => {
    const f = fam();
    const a = await kinLinkFor(f);
    expect(await kinLinkFor(f)).toBe(a);
    expect(store.links.size).toBe(1);
    const row = [...store.links.values()][0]!;
    expect(row.token_hash).not.toContain(a);
    expect(await kinFamilyByToken(a)).toMatchObject({ familyId: f });
    expect(await kinFamilyByToken(randomUUID().replace(/-/g, "").repeat(2))).toBeNull();
    expect(await kinFamilyByToken(null)).toBeNull();
  });

  it("новая ссылка — старая больше не работает, вопросы остаются", async () => {
    const f = fam();
    const old = await kinLinkFor(f);
    await submitKinQuestion(f, Q, []);
    const fresh = await reissueKinLink(f);
    expect(fresh).not.toBe(old);
    expect(await kinFamilyByToken(old)).toBeNull();
    expect(await kinFamilyByToken(fresh)).toMatchObject({ familyId: f });
    expect(await kinQuestions(f)).toHaveLength(1);
  });
});

describe("вопросы", () => {
  it("принимается, адресат — только рассказчик этой книги, трудная тема помечена", async () => {
    const f = fam();
    const ok = await submitKinQuestion(f, { ...Q, storytellerId: "st-1", lang: "ru" }, ["st-1"]);
    expect(ok).toMatchObject({ ok: true, verdict: "ok" });
    const foreign = await submitKinQuestion(f, { ...Q, storytellerId: "чужой" }, ["st-1"]);
    expect(foreign.ok).toBe(true);
    const hard = await submitKinQuestion(f, { ...Q, text: "Как умер прадедушка?" }, ["st-1"]);
    expect(hard).toMatchObject({ ok: true, verdict: "hard" });
    const all = await kinQuestions(f);
    expect(all.map((q) => q.storytellerId).sort()).toEqual([null, null, "st-1"].sort());
    expect((await pendingKinAsks(f, "st-1")).map((q) => q.verdict)).toEqual(["ok", "ok"]);
  });

  it("ошибки формы не пишут ничего", async () => {
    const f = fam();
    expect(await submitKinQuestion(f, { text: "?", name: "Аня" }, [])).toEqual({ ok: false, error: "short" });
    expect(store.rows.size).toBe(0);
  });

  it(`лимит на семью: ${KIN_MAX_ACTIVE} вопросов без ответа`, async () => {
    const f = fam();
    for (let i = 0; i < KIN_MAX_ACTIVE; i++) expect((await submitKinQuestion(f, Q, [])).ok).toBe(true);
    expect(await submitKinQuestion(f, Q, [])).toEqual({ ok: false, error: "limit" });
    // у другой семьи свой лимит
    expect((await submitKinQuestion(fam(), Q, [])).ok).toBe(true);
    // ответ освобождает место
    const first = (await kinQuestions(f))[0]!;
    await markKinAnswered(f, first.id, randomUUID());
    expect((await submitKinQuestion(f, Q, [])).ok).toBe(true);
  });

  it("модерация: «убрать» — вопрос не звучит, «вернуть» — снова в очереди; чужая семья не может", async () => {
    const f = fam();
    const r = await submitKinQuestion(f, Q, []);
    if (!r.ok) throw new Error("ожидали ok");
    expect(await setKinQuestionStatus(f, r.id, "removed")).toBe(true);
    expect(await pendingKinAsks(f, "st-1")).toEqual([]);
    expect(await setKinQuestionStatus(fam(), r.id, "active")).toBe(false);
    expect(await setKinQuestionStatus(f, r.id, "active")).toBe(true);
    expect(await pendingKinAsks(f, "st-1")).toHaveLength(1);
  });

  it("ответ и отказ: ответ привязан к записи, отказ — больше не задаём", async () => {
    const f = fam();
    const a = await submitKinQuestion(f, Q, []);
    const b = await submitKinQuestion(f, { ...Q, text: "Какая у вас была первая работа?" }, []);
    if (!a.ok || !b.ok) throw new Error("ожидали ok");
    const story = randomUUID();
    await markKinAnswered(f, a.id, story);
    await markKinAnswered(f, b.id, null);
    const qs = await kinQuestions(f);
    expect(qs.find((q) => q.id === a.id)?.answerStoryId).toBe(story);
    expect(qs.find((q) => q.id === b.id)?.verdict).toBe("declined");
    expect(await pendingKinAsks(f, "st-1")).toEqual([]);
  });
});

describe("шифрование полей", () => {
  it("ключом семьи: AES-GCM, привязка к семье, строке и полю", () => {
    const key = new Uint8Array(32).fill(7);
    const aad = kinAad("f1", "r1", "question");
    const sealed = sealWith(key, 3, "Во что вы играли?", aad);
    expect(sealed).not.toContain("играли");
    const p = parseSealed(sealed);
    expect(p).toMatchObject({ kind: "enc", version: 3 });
    if (p?.kind !== "enc") return;
    expect(openWith(key, p.data, aad)).toBe("Во что вы играли?");
    expect(() => openWith(key, p.data, kinAad("f2", "r1", "question"))).toThrow();
    expect(() => openWith(key, p.data, kinAad("f1", "r1", "asker"))).toThrow();
    expect(() => openWith(new Uint8Array(32).fill(8), p.data, aad)).toThrow();
  });
  it("без настроенных ключей — открыто с пометкой p:", () => {
    expect(parseSealed(sealPlain("Аня"))).toEqual({ kind: "plain", text: "Аня" });
    expect(parseSealed("мусор")).toBeNull();
  });
});

describe("включение", () => {
  it("флаг book_editions выключен — нет; включён — только у Полной версии", async () => {
    const f = fam();
    const family = { id: f, labs: null, source: "family" as const };
    vi.stubEnv("FLAGS_ON", "none");
    expect(await kinOn(family)).toBe(false);
    vi.stubEnv("FLAGS_ON", "book_editions");
    expect(await kinOn(family)).toBe(false);
    await memoryPaymentsStore().grant([{ family_id: f, sku: "book.standard", source: "order", order_id: null }]);
    expect(await kinOn(family)).toBe(false);
    await memoryPaymentsStore().grant([{ family_id: f, sku: "upgrade.standard.full", source: "order", order_id: null }]);
    expect(await kinOn(family)).toBe(true);
  });
});
