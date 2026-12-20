// Ф2 (#1198): язык письма о книге — язык семьи (основной язык книги) при i18n_v1; выключен у семьи — ru (null).
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { getFamilyStore, MemoryFamilyStore } from "@/lib/db/access";
import { offLab } from "@/lib/flags/core";
import { familyMailLang, recipientMailLang, scopedMailLang, withMailLang } from "./lang";

async function family(book_langs: string[], labs: string[] = []) {
  const store = getFamilyStore() as MemoryFamilyStore;
  const { family } = await store.createFamily({ name: "Книга семьи", gift_date: null, contact: null, storyteller: { name: "А", name_ko: null, birth_year: null, birth_place: null }, photo: null });
  store.families.set(family.id, { ...store.families.get(family.id)!, book_langs: book_langs as never, labs });
  return family.id;
}

describe("язык писем семьи", () => {
  it("основной язык книги; i18n_v1 выключен у семьи — null (письмо на ru, как было)", async () => {
    expect(await familyMailLang(await family(["kk", "ru"]))).toBe("kk");
    expect(await familyMailLang(await family(["ru", "ko"]))).toBe("ru");
    expect(await familyMailLang(await family(["kk", "ru"], [offLab("i18n_v1")]))).toBeNull();
    expect(await familyMailLang("нет-такой-семьи")).toBeNull();
  });

  it("язык вокруг отправки виден внутри и не утекает наружу", async () => {
    expect(scopedMailLang()).toBeUndefined();
    expect(await withMailLang("uk", async () => scopedMailLang())).toBe("uk");
    expect(await withMailLang(null, async () => scopedMailLang())).toBeUndefined();
    expect(scopedMailLang()).toBeUndefined();
  });

  it("Х-финал (#1650): язык получателя кода — один из шести; чужой или пустой — null (письмо как раньше)", () => {
    for (const l of ["ru", "en", "kk", "ko", "uk", "tr"]) expect(recipientMailLang(l)).toBe(l);
    expect(recipientMailLang("de")).toBeNull();
    expect(recipientMailLang("")).toBeNull();
    expect(recipientMailLang(null)).toBeNull();
    expect(recipientMailLang(undefined)).toBeNull();
  });
});
