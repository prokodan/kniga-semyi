// Л1a: каталог фраз движка — паритет языков, русский текст = то, что движок говорит сейчас, перевод выдачи.
import { describe, expect, it } from "vitest";
import { BLOCKS } from "@/content/questions/blocks";
import { SPINE } from "@/content/questions/spine";
import { textKey } from "@/lib/voice/text";
import { LIFE_BLOCKS, type Question } from "@/lib/types";
import { PHRASES } from "../engine";
import { GAP_PHRASES, YEAR_ASK } from "../gaps";
import { CONFIRM_TAIL } from "../names";
import { blockResume, blockTransition, fallbackFollowup, fallbackFollowupId, fallbackFollowups } from "../policy";
import { GENDER_TEXTS, nameAskText, PAYWALL, RECIPE_FOLLOWUP } from "../spine";
import { BLOCK_NAMES, CATALOG, group, localize, matchRu, phrase, phraseDef, PHRASE_LANGS, placeholders, type PhraseLang } from ".";
import { questionLangOf } from "./lang";

const OTHER: PhraseLang[] = PHRASE_LANGS.filter((l) => l !== "ru");

describe("Л1a: каталог фраз — паритет", () => {
  it("у каждого id все 6 языков, непустые, и одинаковый набор плейсхолдеров", () => {
    expect(CATALOG.length).toBeGreaterThanOrEqual(130);
    for (const p of CATALOG) {
      const ru = placeholders(p.text.ru).sort();
      for (const l of PHRASE_LANGS) {
        expect(p.text[l]?.trim(), `${p.id} ${l}`).toBeTruthy();
        expect(placeholders(p.text[l]).sort(), `${p.id} ${l}: плейсхолдеры`).toEqual(ru);
      }
      expect(p.note.trim(), p.id).toBeTruthy();
    }
  });

  it("id уникальны; короткий вариант (short) есть в каталоге и без подстановок", () => {
    expect(new Set(CATALOG.map((p) => p.id)).size).toBe(CATALOG.length);
    for (const p of CATALOG.filter((x) => x.short)) {
      expect(placeholders(p.text.ru).length, p.id).toBeGreaterThan(0);
      expect(placeholders(phraseDef(p.short!).text.ru), p.short).toEqual([]);
    }
  });

  it("reviewed: kk — только уже вычитанное носителем (KK_SKIP), остальное ждёт системы Н", () => {
    const reviewed = CATALOG.filter((p) => Object.values(p.reviewed).some(Boolean));
    expect(reviewed.map((p) => p.id).sort()).toEqual(["gentle:skip", "gentle:skipTalk"]);
    for (const p of reviewed) expect(p.text.kk).toBe("Айтқыңыз келмесе — өткізіп жіберуге болады.");
  });

  it("в тексте нет русских остатков на чужом языке и висящих подстановок", () => {
    const bare = (t: string) => t.replace(/\{\w+\}/g, "");
    for (const p of CATALOG) {
      for (const l of ["ko", "en"] as const) expect(bare(p.text[l]), `${p.id} ${l}`).not.toMatch(/[а-яё]/i);
      expect(bare(p.text.kk), `${p.id} kk`).not.toMatch(/[a-z]/i);
      expect(p.text.uk, `${p.id} uk: ы э ъ ё — русские буквы`).not.toMatch(/[ыэъё]/i);
      expect(p.text.kk, `${p.id} kk: на «Сіз», не на «сен»`).not.toMatch(/(?<![\p{L}])(сен|сенің|саған|сені)(?![\p{L}])/iu);
      expect(bare(p.text.tr), `${p.id} tr`).not.toMatch(/[а-яё]/i);
      expect(p.text.tr, `${p.id} tr: на «Siz», не на «sen»`).not.toMatch(/(?<![\p{L}])(sen|senin|sana|seni|sende|senden)(?![\p{L}])/iu);
    }
  });

  it("плейсхолдер имени / года не склеен с окончанием (kk: «{home} деп», ко: без частицы после подстановки)", () => {
    for (const p of CATALOG) for (const l of PHRASE_LANGS) expect(p.text[l], `${p.id} ${l}`).not.toMatch(/\{\w+\}[\p{L}]/u);
  });

  it("внутри группы (ожидания, отклики, мостики) фразы одного языка не совпадают — клипы не путаются", () => {
    for (const l of PHRASE_LANGS) {
      const all = [...group("filler"), ...group("wait"), ...group("ack"), ...group("neutral")].map((p) => textKey(p.text[l]));
      expect(new Set(all).size, l).toBe(all.length);
    }
  });
});

describe("Л1a: русский текст каталога = то, что движок говорит сейчас (без флага ничего не меняется)", () => {
  it("engine.ts → PHRASES", () => {
    for (const k of ["greeting", "welcomeBack", "refused", "skip", "later", "saved", "pause", "finished"] as const) expect(PHRASES[k]).toBe(phrase(`engine:${k}`, "ru"));
    expect(PHRASES.greeting).toBe("Здравствуйте! Мы будем просто разговаривать — отвечайте, как вам удобно. Любой вопрос можно пропустить.");
    expect(PHRASES.backTo("Q?")).toBe("Давайте ненадолго вернёмся к вопросу «Q?» — хочу кое-что уточнить.");
    expect(PHRASES.blockDone("Корни")).toBe("Глава «Корни» собрана. Можно собрать её сейчас или продолжить разговор.");
    expect(PHRASES.resumeFollowup("Q?")).toBe("Продолжим с того места, где остановились. Это уточнение к вопросу «Q?».");
  });

  it("policy.ts → переходы, возвраты, уточнения без ИИ", () => {
    expect(blockTransition("childhood")).toBe("Спасибо! Теперь давайте поговорим о вашем детстве.");
    expect(blockResume("legacy")).toBe("Спасибо! Продолжим разговор о том, что вы хотели бы сказать внукам.");
    const q = { minimum: ["когда это было"] } as unknown as Question;
    expect(fallbackFollowup(q, [])).toBe("А примерно в каком году это было?");
    expect(fallbackFollowupId({ minimum: ["живая деталь"] } as unknown as Question, [])).toBe("followup:detail");
    expect(fallbackFollowups({ minimum: [] } as unknown as Question, [])).toContain("А что вы тогда чувствовали?");
  });

  it("названия глав — как BLOCKS (content/questions/blocks.ts)", () => {
    for (const b of BLOCKS) expect(BLOCK_NAMES[b.id].ru).toBe(b.ru);
  });

  it("gaps.ts → GAP_PHRASES и YEAR_ASK", () => {
    expect(phrase("gap:more", "ru")).toBe(GAP_PHRASES.more);
    for (const b of LIFE_BLOCKS) {
      const title = BLOCK_NAMES[b].ru;
      expect(phrase(`gap:back:${b}`, "ru")).toBe(GAP_PHRASES.back(title));
      expect(phrase(`gap:detail:${b}`, "ru")).toBe(GAP_PHRASES.detail(title));
      expect(phrase("gap:back", "ru", { title })).toBe(GAP_PHRASES.back(title));
      expect(phrase(`blockDone:${b}`, "ru")).toBe(PHRASES.blockDone(title));
    }
    for (const [item, y] of Object.entries(YEAR_ASK)) expect(phrase(`year:${item}`, "ru"), item).toBe(y.text);
    expect(group("year").length).toBe(Object.keys(YEAR_ASK).length);
  });

  it("spine.ts → вопросы по полу, переспросы имени, рецепт, оплата; names.ts → CONFIRM_TAIL", () => {
    for (const [id, v] of Object.entries(GENDER_TEXTS)) for (const g of ["m", "f", "n"] as const) expect(phrase(`gender:${id}:${g}`, "ru")).toBe(v[g]);
    expect(phrase("name:R3", "ru")).toBe(nameAskText("R3", { gender: null }));
    expect(phrase("name:R4", "ru")).toBe(nameAskText("R4", { gender: null }));
    expect(phrase("name:L1:f", "ru")).toBe(nameAskText("L1", { gender: "f" }));
    expect(phrase("name:L1:m", "ru")).toBe(nameAskText("L1", { gender: "m" }));
    expect(phrase("name:L1", "ru")).toBe(nameAskText("L1", { gender: null }));
    expect(phrase("name:R3:home", "ru", { home: "апа" })).toBe(nameAskText("R3", { gender: null, slots: { "R3.home_name": { value: "апа", sure: true } } } as never));
    expect(phrase("name:confirmTail", "ru")).toBe(CONFIRM_TAIL);
    expect(phrase("followup:recipe", "ru")).toBe(RECIPE_FOLLOWUP);
    expect(phrase("paywall:offer", "ru")).toBe(PAYWALL.offer);
    expect(phrase("paywall:locked", "ru")).toBe(PAYWALL.locked);
  });

  it("бережные приписки костяка — все в каталоге (с точкой, как gentlePhrase)", () => {
    const gentle = new Set(group("gentle").map((p) => p.text.ru));
    for (const item of SPINE.filter((i) => i.gentle)) expect(gentle.has(`${item.gentle!.trim()}.`), item.id).toBe(true);
  });
});

describe("Л1a: localize — русская выдача движка на языке рассказа", () => {
  it("каждая фраза без подстановок узнаётся и переводится точно", () => {
    for (const p of CATALOG.filter((x) => placeholders(x.text.ru).length === 0 && !x.id.startsWith("gentle:skipTalk"))) {
      const hit = matchRu(p.text.ru);
      expect(hit?.def.text.ru, p.id).toBe(p.text.ru);
      for (const l of OTHER) expect(localize(p.text.ru, l), `${p.id} ${l}`).toBe(hit!.def.text[l]);
    }
  });

  it("склейка движка: мостик модели + переход раздела → нейтральный мостик + переход на языке", () => {
    const ru = `Спасибо, что рассказали о маме. ${blockTransition("work")}`;
    expect(localize(ru, "kk", { unknown: () => phrase("neutral:1", "kk") })).toBe(`${phrase("neutral:1", "kk")} ${phrase("transition:work", "kk")}`);
    expect(localize(ru, "en")).toBe(phrase("transition:work", "en")); // неизвестное по умолчанию — убрать
    expect(localize(ru, "ru")).toBe(ru);
  });

  it("подстановки: глава — своим названием, догадка — без русского предлога, вопрос — через resolve, иначе короткий вариант", () => {
    expect(localize(GAP_PHRASES.detail("Детство"), "kk")).toBe("«Балалық шақ» тарауына сәл оралайық — бір нәрсені нақтылағым келеді.");
    expect(localize(GAP_PHRASES.back("Своя глава"), "uk")).toBe(phrase("gap:backShort", "uk"));
    expect(localize("Правильно ли я поняла: из Уштобе? Если не так — поправьте меня.", "kk")).toBe("Дұрыс түсіндім бе: Уштобе? Олай болмаса, түзетіңізші.");
    expect(localize(PHRASES.backTo("Где вы родились?"), "kk", { resolve: () => "Сіз қайда тудыңыз?" })).toBe(
      "«Сіз қайда тудыңыз?» деген сұраққа сәл оралайық — бір нәрсені нақтылағым келеді.",
    );
    expect(localize(PHRASES.backTo("Где вы родились?"), "en")).toBe(phrase("engine:backToShort", "en"));
    expect(localize("Вы называли её апа, а как её звали по имени?", "kk")).toBe("Сіз оны апа деп атайтын едіңіз, ал шын есімі кім еді?");
  });
});

describe("Л1a: язык вопросов рассказчика", () => {
  it("есть ru среди языков рассказа — ru; целиком другой язык каталога — он; корё мар → ko; не разрешён флагом — ru", () => {
    expect(questionLangOf(["ru"])).toBe("ru");
    expect(questionLangOf(["ru", "kk"])).toBe("ru");
    expect(questionLangOf(["kk"])).toBe("kk");
    expect(questionLangOf(["kk"], (l) => l !== "kk")).toBe("ru");
    expect(questionLangOf(["koryo"])).toBe("ko");
    expect(questionLangOf(["ru", "koryo"])).toBe("ru");
    expect(questionLangOf(["xx"])).toBe("ru");
    expect(questionLangOf(null)).toBe("ru");
  });
});
