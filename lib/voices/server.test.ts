// В2b (#1485): «Голоса семьи» на уровне сервиса (память процесса, ИИ — заглушка): ссылка родных не открывает книгу и наоборот,
// лимит, удаление своей записи только своим ключом, расшифровка → готовый голос, подпись QR голоса не подходит другому.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const deletion = vi.hoisted(() => ({ at: null as string | null }));
vi.mock("@/lib/db/cabinet", () => ({ deletionScheduledAt: async () => deletion.at }));

import { MemoryVoiceStore } from "./store";
import {
  issueVoiceLink,
  listVoices,
  processVoice,
  removeOwnVoice,
  allowOwnVoiceAudiobook,
  removeVoice,
  resolveVoiceLink,
  saveVoice,
  VoicesError,
  voiceAudioPath,
  voiceSigOk,
} from "./server";
import { linkByToken } from "@/lib/db/access";

const FAM = "11111111-1111-4111-8111-111111111111";
const OTHER = "22222222-2222-4222-8222-222222222222";
const audio = new Uint8Array(4096).fill(7);
const consent = { name: "Анна", relation: "granddaughter" as const };

const g = globalThis as { __voicesMemory?: MemoryVoiceStore };
beforeEach(() => {
  g.__voicesMemory = new MemoryVoiceStore();
  deletion.at = null;
  vi.unstubAllEnvs();
});

async function linkOf(familyId = FAM) {
  const token = await issueVoiceLink({ id: familyId, data_region: null } as never);
  const link = await resolveVoiceLink(token);
  return { token, linkId: link!.linkId };
}

describe("ссылка «Расскажите о…»", () => {
  it("открывает только свою семью; новая ссылка гасит старую", async () => {
    const { token } = await linkOf();
    expect(await resolveVoiceLink(token)).toMatchObject({ familyId: FAM });
    const again = await issueVoiceLink({ id: FAM, data_region: null } as never);
    expect(again).toBe(token);
    const fresh = await issueVoiceLink({ id: FAM, data_region: null } as never, { renew: true });
    expect(fresh).not.toBe(token);
    expect(await resolveVoiceLink(token)).toBeNull();
    expect(await resolveVoiceLink(fresh)).toMatchObject({ familyId: FAM });
  });

  it("не открывает книгу: это не ссылка семьи", async () => {
    const { token } = await linkOf();
    expect(await linkByToken(token)).toBeNull();
  });

  it("Х3 #1533: книга назначена к удалению — ссылка не принимает голоса (как «Задайте вопрос»)", async () => {
    const { token } = await linkOf();
    vi.stubEnv("FLAGS_ON", "accounts_v1");
    deletion.at = "2026-12-30T00:00:00.000Z";
    expect(await resolveVoiceLink(token)).toBeNull();
    deletion.at = null; // удаление отменили — ссылка снова работает
    expect(await resolveVoiceLink(token)).toMatchObject({ familyId: FAM });
  });

  it("мусор и чужие токены — null", async () => {
    expect(await resolveVoiceLink("../etc")).toBeNull();
    expect(await resolveVoiceLink("a".repeat(64))).toBeNull();
    expect(await resolveVoiceLink(null)).toBeNull();
  });
});

describe("запись голоса", () => {
  it("лимит на книгу: сверх — ошибка limit, упавший не считается", async () => {
    const { linkId } = await linkOf();
    const base = { familyId: FAM, linkId, limit: 2, consent, audio, mime: "audio/webm", durationSec: 30, hint: "ru" };
    await saveVoice(base);
    const second = await saveVoice(base);
    await expect(saveVoice(base)).rejects.toMatchObject({ code: "limit" });
    await g.__voicesMemory!.update(FAM, second.id, { status: "failed" });
    await expect(saveVoice(base)).resolves.toMatchObject({ id: expect.any(String) });
  });

  it("флаг выключен (лимит 0) — записи нет", async () => {
    const { linkId } = await linkOf();
    await expect(saveVoice({ familyId: FAM, linkId, limit: 0, consent, audio, mime: "audio/webm", durationSec: 30, hint: null })).rejects.toBeInstanceOf(VoicesError);
  });

  it("слишком короткая или пустая запись — bad_audio", async () => {
    const { linkId } = await linkOf();
    const base = { familyId: FAM, linkId, limit: 3, consent, mime: "audio/webm", hint: null };
    await expect(saveVoice({ ...base, audio, durationSec: 2 })).rejects.toMatchObject({ code: "bad_audio" });
    await expect(saveVoice({ ...base, audio: new Uint8Array(10), durationSec: 30 })).rejects.toMatchObject({ code: "bad_audio" });
  });

  it("#816: повтор с тем же ключом записи — тот же голос, лимит не тратится; ключ нового дубля — новый голос", async () => {
    const { linkId } = await linkOf();
    const base = { familyId: FAM, linkId, limit: 2, consent, audio, mime: "audio/webm", durationSec: 30, hint: null };
    const key = "a".repeat(64);
    const first = await saveVoice({ ...base, key });
    expect(first.ownerKey).toBe(key);
    expect(await saveVoice({ ...base, key })).toEqual(first);
    const both = await Promise.all([saveVoice({ ...base, key: "b".repeat(64) }), saveVoice({ ...base, key: "b".repeat(64) })]);
    expect(both[0]).toEqual(both[1]);
    expect(await saveVoice({ ...base, key })).toEqual(first); // мест уже нет, но этот голос принят
    await expect(saveVoice({ ...base, key: "c".repeat(64) })).rejects.toMatchObject({ code: "limit" });
    expect(await listVoices(FAM)).toHaveLength(2);
    // тот же ключ в другой семье — своя запись, чужую не возвращает
    const alien = await linkOf(OTHER);
    expect((await saveVoice({ ...base, familyId: OTHER, linkId: alien.linkId, key })).id).not.toBe(first.id);
  });

  it("#816: повтор не стирает уже расшифрованный текст", async () => {
    const { linkId } = await linkOf();
    const v = { familyId: FAM, linkId, limit: 3, consent, audio, mime: "audio/webm", durationSec: 30, hint: "ru", key: "d".repeat(64) };
    const first = await saveVoice(v);
    await processVoice(FAM, first.id, { storytellerName: "Мария" });
    const [before] = await listVoices(FAM);
    await saveVoice(v);
    expect(await listVoices(FAM)).toEqual([before]);
  });

  it("#816: ключ не из 64 шестнадцатеричных знаков не принимаем — свой, случайный", async () => {
    const { linkId } = await linkOf();
    const v = { familyId: FAM, linkId, limit: 3, consent, audio, mime: "audio/webm", durationSec: 30, hint: null };
    for (const key of ["", "1", "A".repeat(64), "z".repeat(64)]) expect((await saveVoice({ ...v, limit: 9, key })).ownerKey).not.toBe(key);
    expect(await listVoices(FAM)).toHaveLength(4);
  });

  it("свою запись убирает только своим ключом", async () => {
    const { linkId } = await linkOf();
    const base = { familyId: FAM, linkId, limit: 3, consent, audio, mime: "audio/webm", durationSec: 30, hint: null };
    const a = await saveVoice(base);
    const b = await saveVoice(base);
    expect(await removeOwnVoice(FAM, a.id, b.ownerKey)).toBe(false);
    expect(await removeOwnVoice(FAM, a.id, null)).toBe(false);
    expect(await removeOwnVoice(OTHER, a.id, a.ownerKey)).toBe(false);
    expect(await removeOwnVoice(FAM, a.id, a.ownerKey)).toBe(true);
    expect((await listVoices(FAM)).map((v) => v.row.id)).toEqual([b.id]);
    expect(await removeVoice(FAM, b.id)).toBe(true);
    expect(await listVoices(FAM)).toEqual([]);
  });

  it("П1 #1591: голос со старым согласием (только книга) — записавший своим ключом разрешает аудиокнигу; чужой ключ — нет", async () => {
    const { linkId } = await linkOf();
    const base = { familyId: FAM, linkId, limit: 3, consent, audio, mime: "audio/webm", durationSec: 30, hint: null };
    const a = await saveVoice(base);
    const b = await saveVoice(base);
    g.__voicesMemory!.voices.get(a.id)!.consent_version = "fv-1"; // запись до fv-2
    expect(await allowOwnVoiceAudiobook(FAM, a.id, b.ownerKey)).toBe(false);
    expect(await allowOwnVoiceAudiobook(OTHER, a.id, a.ownerKey)).toBe(false);
    expect((await listVoices(FAM)).find((v) => v.row.id === a.id)!.row.consent_version).toBe("fv-1");
    expect(await allowOwnVoiceAudiobook(FAM, a.id, a.ownerKey)).toBe(true);
    expect((await listVoices(FAM)).find((v) => v.row.id === a.id)!.row.consent_version).toBe("fv-1+ab");
    // новое согласие (fv-2) не меняется
    expect(await allowOwnVoiceAudiobook(FAM, b.id, b.ownerKey)).toBe(true);
    expect((await listVoices(FAM)).find((v) => v.row.id === b.id)!.row.consent_version).toBe("fv-2");
  });

  it("расшифровка и правка → готовый голос с текстом; имя записавшего — в файле семьи, не в базе", async () => {
    const { linkId } = await linkOf();
    const v = await saveVoice({ familyId: FAM, linkId, limit: 3, consent, audio, mime: "audio/webm", durationSec: 30, hint: "ru" });
    const row = await g.__voicesMemory!.get(FAM, v.id);
    expect(JSON.stringify(row)).not.toContain("Анна");
    expect(await processVoice(FAM, v.id, { storytellerName: "Рассказчик" })).toBe("ready");
    const [item] = await listVoices(FAM);
    expect(item!.row.status).toBe("ready");
    expect(item!.content?.name).toBe("Анна");
    expect((item!.content?.text ?? "").length).toBeGreaterThan(0);
    expect(await processVoice(FAM, v.id, { storytellerName: "Рассказчик" })).toBe("ready");
  });
});

describe("QR голоса", () => {
  it("подпись голоса не подходит другому голосу и другой семье", () => {
    const id = "33333333-3333-4333-8333-333333333333";
    const sig = new URL(`https://x${voiceAudioPath(FAM, id)}`).searchParams.get("s");
    expect(voiceSigOk(FAM, id, sig)).toBe(true);
    expect(voiceSigOk(OTHER, id, sig)).toBe(false);
    expect(voiceSigOk(FAM, "44444444-4444-4444-8444-444444444444", sig)).toBe(false);
    expect(voiceSigOk(FAM, id, null)).toBe(false);
  });
});

describe("#1912: книга назначена к удалению — QR голоса закрыт", () => {
  it("файл голоса — 404, пока удаление назначено; отменили — снова звучит", async () => {
    const { linkId } = await linkOf();
    const { id } = await saveVoice({ familyId: FAM, linkId, limit: 3, consent, audio, mime: "audio/webm", durationSec: 30, hint: null });
    const { GET } = await import("@/app/api/voices/audio/[familyId]/[id]/route");
    const get = () => GET(new Request(`https://x${voiceAudioPath(FAM, id)}`), { params: Promise.resolve({ familyId: FAM, id }) });
    vi.stubEnv("FLAGS_ON", "accounts_v1");
    expect((await get()).status).toBe(200);
    deletion.at = "2026-12-30T00:00:00.000Z";
    expect((await get()).status).toBe(404);
    deletion.at = null;
    expect((await get()).status).toBe(200);
  });

  it("страница голоса — тоже", async () => {
    const { getFamilyStore } = await import("@/lib/db/access");
    const { family } = await getFamilyStore().createFamily({ name: "Семья 3В", gift_date: null, contact: null, storyteller: { name: "Рассказчик 3В" }, photo: null } as never);
    const { linkId } = await linkOf(family.id);
    const { id } = await saveVoice({ familyId: family.id, linkId, limit: 3, consent, audio, mime: "audio/webm", durationSec: 30, hint: null });
    // голоса есть только у «Полной»: право на заказ здесь не заводим
    vi.doMock("@/lib/voices/flag", async (orig) => ({ ...(await orig<typeof import("./flag")>()), voicesOn: async () => true }));
    const Page = (await import("@/app/listen/voice/[familyId]/[id]/page")).default;
    const s = new URL(`https://x${voiceAudioPath(family.id, id)}`).searchParams.get("s")!;
    const open = () => Page({ params: Promise.resolve({ familyId: family.id, id }), searchParams: Promise.resolve({ s }) });
    vi.stubEnv("FLAGS_ON", "accounts_v1,book_editions,design_v3");
    await expect(open()).resolves.toBeTruthy();
    deletion.at = "2026-12-30T00:00:00.000Z";
    await expect(open()).rejects.toThrow(/NEXT_HTTP_ERROR_FALLBACK;404|NEXT_NOT_FOUND/);
  });
});
