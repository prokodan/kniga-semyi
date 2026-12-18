import { describe, expect, it } from "vitest";
import { genderFromAnswers, genderFromName, narratorGender, voiceCaption } from "./narrator";

// Тексты — как у «Сәуле Ахметқызы» (staging, книга Ахметқызы) и демо Ким
const SAULE = [
  "Родилась я в Уштөбе весной 1949 года. Жили мы в саман үй на краю города.",
  "Иногда брал меня в кабину, и я сидела как царица.",
  "Пятый класс, 32 ребенка. Я так волновалась, что забыла перекличку.",
];
const KIM = ["Я родился в 1940 году в Уштобе.", "Потом я работал на тракторе, и я был бригадиром."];

describe("#415 пол рассказчика", () => {
  it("по формам глаголов в русских ответах", () => {
    expect(genderFromAnswers(SAULE)).toBe("f");
    expect(genderFromAnswers(KIM)).toBe("m");
    expect(genderFromAnswers(["Жили мы на краю города. Папа работал шофёром."])).toBeNull(); // не о себе
    expect(genderFromAnswers(["Я сидела дома.", "Я пошёл в школу."])).toBeNull(); // поровну — не угадываем
    expect(genderFromAnswers([null, ""])).toBeNull();
  });

  it("по имени — только явное", () => {
    expect(genderFromName("Пак Мария Николаевна")).toBe("f");
    expect(genderFromName("Сәуле Ахметқызы")).toBe("f");
    expect(genderFromName("Тен Иван Петрович")).toBe("m");
    expect(genderFromName("Ким Чер Су")).toBeNull();
  });

  it("порядок: рассказчик → древо → ответы → имя → нейтрально", () => {
    expect(narratorGender({ storyteller: "m", entity: "f", answers: SAULE })).toBe("m");
    expect(narratorGender({ storyteller: null, entity: "f", answers: KIM })).toBe("f");
    expect(narratorGender({ answers: SAULE, name: "Тен Иван Петрович" })).toBe("f");
    expect(narratorGender({ answers: [], name: "Тен Иван Петрович" })).toBe("m");
    expect(narratorGender({ answers: [], name: "Ким Чер Су" })).toBeNull();
  });

  it("подпись QR", () => {
    expect(voiceCaption("f")).toBe("Послушайте этот рассказ её голосом");
    expect(voiceCaption("m")).toBe("Послушайте этот рассказ его голосом");
    expect(voiceCaption(null)).toBe("Послушайте этот рассказ голосом рассказчика");
  });
});

describe("#550 подписи пунктов костяка на втором языке книги", () => {
  it("у каждого пункта костяка есть подпись по-корейски и по-казахски; лишних пунктов в таблице нет", async () => {
    const { SPINE } = await import("@/content/questions/spine");
    const { ITEM_CAPTIONS, itemCaptionIn } = await import("./narrator");
    expect(Object.keys(ITEM_CAPTIONS).sort()).toEqual(SPINE.map((i) => i.id).sort());
    for (const item of SPINE) {
      for (const g of ["f", "m", null] as const) {
        const ko = itemCaptionIn(item.id, "ko", g)!;
        const kk = itemCaptionIn(item.id, "kk", g)!;
        expect(ko, `${item.id} ko`).toMatch(/[가-힣]/);
        expect(ko, `${item.id} ko`).not.toMatch(/[а-яё]/i);
        // нейтральный 해요체: без панмаля («했어», «했다») и без 합쇼체 («습니다»)
        expect(ko, `${item.id} ko`).not.toMatch(/(습니다|ㅂ니다|했다|었다|았다)$/);
        expect(kk, `${item.id} kk`).toMatch(/[а-яёәғқңөұүһі]/i);
        expect(kk.length, `${item.id} kk`).toBeLessThanOrEqual(48);
        expect(ko.length, `${item.id} ko`).toBeLessThanOrEqual(24);
      }
    }
  });

  it("по полу разнятся только «муж / жена»; пол не знаем — «супруг»; kk — слова глоссария", async () => {
    const { itemCaptionIn } = await import("./narrator");
    expect(itemCaptionIn("L1", "ko", "f")).toContain("남편");
    expect(itemCaptionIn("L1", "ko", "m")).toContain("아내");
    expect(itemCaptionIn("L1", "ko", null)).toContain("배우자");
    expect(itemCaptionIn("L1", "kk", "m")).toBe("Әйеліммен қалай таныстым");
    expect(itemCaptionIn("L1", "kk", null)).toBe("Жұбайыммен қалай таныстым");
    expect(itemCaptionIn("R3", "kk", "f")).toBe("Анам");
    expect(itemCaptionIn("R4", "kk", "f")).toBe("Әкем");
    expect(itemCaptionIn("R7", "kk", "f")).toContain("Нағашы");
    expect(itemCaptionIn("C6", "kk", "f")).toBe("Жайлау");
  });

  it("русский, неизвестный язык или пункт — null (остаётся одна русская строка)", async () => {
    const { itemCaptionIn } = await import("./narrator");
    expect(itemCaptionIn("R3", "ru", "f")).toBeNull();
    expect(itemCaptionIn("R3", null, "f")).toBeNull();
    expect(itemCaptionIn("ZZ", "ko", "f")).toBeNull();
    expect(itemCaptionIn(null, "ko", "f")).toBeNull();
  });
});

// ТР3: у турецкого рода глагола нет — пол только по явным словам о себе; без них — null, и ничего не падает
describe("ТР3: пол рассказчика по турецкому тексту", () => {
  it("явные слова о себе — пол; обычный рассказ — null; английские правила к турецкому не применяются", () => {
    expect(genderFromAnswers(["Ben Kızılorda'da doğdum. Kız çocuğuydum, annemle birlikte ekmek pişirirdik.", "Tek kızıydım, babam beni çok severdi."])).toBe("f");
    expect(genderFromAnswers(["Erkek çocuğuydum, dedemle tarlaya giderdim.", "Askerliğimi Erzurum'da yaptım."])).toBe("m");
    expect(genderFromAnswers(["Annem her pazar mantı yapardı. Ben çalıştım, okudum, evlendim."])).toBeNull();
    expect(genderFromAnswers(["KIZ ÇOCUĞUYDUM, İSTANBUL'DA BÜYÜDÜM.", "Kız olarak doğdum, dört ağabeyim vardı."])).toBe("f");
  });
});

