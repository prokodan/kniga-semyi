// #468 (флаг book_assembler): годы и родство в корейском не искажаются — три флажка major из eval PR #463.
import { describe, expect, it } from "vitest";
import { loadPrompt, promptAddenda, promptVariant } from "@/lib/ai/prompts";
import { inputSchemas, translateInput } from "@/lib/ai/types";
import { sha256, stableStringify } from "@/lib/ai/util";
import { fixKo, fixKoOut, koGuardFlags, koRetryNote, yearsOfOriginal } from "./ko-guard";

const names = [{ ru: "Гешка", ko: "게슈카" }, { ru: "Кызылорда", ko: "크질오르다" }];

describe("годы", () => {
  const ru = "Родился я в 1952 году в Кызылорде. В 1970-м уехал учиться.";

  it("tsoi: «в 1952 году» → 1년에 — флажок и исправление без ИИ", () => {
    const ko = "나는 1년에 크질오르다에서 태어났다. 1970년에 공부하러 떠났다.";
    expect(koGuardFlags(ru, ko).map((f) => f.rule)).toEqual(["year"]);
    const fx = fixKo(ru, ko);
    expect(fx.text).toBe("나는 1952년에 크질오르다에서 태어났다. 1970년에 공부하러 떠났다.");
    expect(koGuardFlags(ru, fx.text)).toEqual([]);
  });

  it("две последние цифры («52년») — тоже исправляем; длительность («2년 동안») и настоящее число оригинала — не трогаем", () => {
    expect(fixKo(ru, "나는 52년에 태어났다. 1970년에 떠났다.").text).toContain("1952년에");
    const two = "В 1952 году родился. Служил 2 года.";
    expect(fixKo(two, "1952년에 태어났다. 2년 동안 복무했다.").text).toBe("1952년에 태어났다. 2년 동안 복무했다.");
    // год пропал, а «1년» в оригинале — настоящий «1 год»: не угадываем, остаётся флажок
    const one = "В 1952 году родился. Прожили там 1 год.";
    const ko = "태어났다. 거기서 1년 살았다.";
    expect(fixKo(one, ko).text).toBe(ko);
    expect(koGuardFlags(one, ko).map((f) => f.rule)).toEqual(["year"]);
  });

  it("#496: год сказан сокращением («в сорок третьем») — в корейском он всё равно цифрами: нет 1943년 — флажок; «43년에» — исправление без ИИ", () => {
    const said = "Ата на войне погиб. В сорок третьем пришёл қара қағаз.";
    expect(yearsOfOriginal(said)).toEqual([1943]);
    expect(koGuardFlags(said, "할아버지는 전쟁에서 돌아가셨다. 그해에 전사 통지서가 왔다.").map((f) => f.rule)).toEqual(["year"]);
    expect(koGuardFlags(said, "할아버지는 전쟁에서 돌아가셨다. 1943년에 전사 통지서가 왔다.")).toEqual([]);
    expect(fixKo(said, "할아버지는 전쟁에서 돌아가셨다. 43년에 전사 통지서가 왔다.").text).toContain("1943년에");
    // возраст и количества словами — не годы
    expect(yearsOfOriginal("Сорок лет на полях, тридцать два ребёнка в классе.")).toEqual([]);
  });

  it("все годы на месте — флажков нет; замечание для повтора детерминировано", () => {
    expect(koGuardFlags(ru, "1952년에 태어났다. 1970년에 떠났다.")).toEqual([]);
    const flags = koGuardFlags(ru, "나는 1년에 태어났다. 1970년에 떠났다.");
    expect(koRetryNote(flags)).toBe(koRetryNote(flags));
    expect(koRetryNote(flags)).toContain("1952");
    expect(koRetryNote([])).toBeNull();
  });
});

describe("старшинство братьев и сестёр", () => {
  it("pak: младший брат Гешка → 오빠 — флажок и «남동생 게슈카» с верной частицей", () => {
    const ru = "Мамочка моя Елена растила нас одна. Младший брат Гешка всё время болел.";
    const ko = "어머니 옐레나는 우리를 혼자 키우셨다. 게슈카 오빠는 늘 아팠다.";
    const flags = koGuardFlags(ru, ko, names);
    expect(flags.map((f) => f.rule)).toEqual(["sibling"]);
    expect(flags[0]!.detail).toContain("남동생");
    const fx = fixKo(ru, ko, names);
    expect(fx.text).toBe("어머니 옐레나는 우리를 혼자 키우셨다. 남동생 게슈카는 늘 아팠다.");
    expect(koGuardFlags(ru, fx.text, names)).toEqual([]);
    expect(fixKo(ru, "오빠 게슈카가 아팠다.", names).text).toBe("남동생 게슈카가 아팠다.");
  });

  it("сестрёнка → 언니 — 여동생; старший брат остаётся 오빠 / 형", () => {
    const sis = [{ ru: "Нина", ko: "니나" }];
    expect(fixKo("Сестрёнка Нина пела.", "니나 언니가 노래했다.", sis).text).toBe("여동생 니나가 노래했다.");
    const older = "Старший брат Валера работал в колхозе.";
    expect(koGuardFlags(older, "발레라 오빠는 콜호스에서 일했다.", [{ ru: "Валера", ko: "발레라" }])).toEqual([]);
    expect(koGuardFlags(older, "남동생 발레라는 콜호스에서 일했다.", [{ ru: "Валера", ko: "발레라" }]).map((f) => f.rule)).toEqual(["sibling"]);
  });

  it("без имени в словаре: в оригинале только младший, в переводе 오빠 и нет 동생 — флажок (исправит повтор)", () => {
    const flags = koGuardFlags("Братишка мой всё время болел.", "우리 오빠는 늘 아팠다.");
    expect(flags.map((f) => f.rule)).toEqual(["sibling"]);
    expect(koGuardFlags("Братишка мой всё время болел.", "내 남동생은 늘 아팠다.")).toEqual([]);
  });
});

describe("опечатка в слове родства", () => {
  it("kim: аппади → 아버들 — флажок и 아버지; 아버지 / 아버님 / 어머나 не трогаем", () => {
    const ko = "아버들은 콜호스에서 일하셨다. 아버지는 말이 없으셨다.";
    expect(koGuardFlags("Аппади работал в колхозе.", ko).map((f) => f.rule)).toEqual(["kin-typo"]);
    expect(fixKo("Аппади работал в колхозе.", ko).text).toBe("아버지는 콜호스에서 일하셨다. 아버지는 말이 없으셨다.");
    expect(fixKo("", "어머들이 오셨다.").text).toBe("어머니가 오셨다.");
    // #318 (pak, eval 28.11): «에버지가»
    expect(koGuardFlags("", "에버지가 오셨다.").map((f) => f.rule)).toEqual(["kin-typo"]);
    expect(fixKo("", "에버지가 오셨다.").text).toBe("아버지가 오셨다.");
    expect(koGuardFlags("", "아버님과 어머님, 어머나!")).toEqual([]);
  });
});

describe("все поля перевода и промпт повтора", () => {
  it("fixKoOut: год заголовка сверяется с заголовком, а не со всем текстом", () => {
    const out = { text_ko: "나는 1년에 태어났다.", title_ko: "1년의 기다림", quote_ko: "" };
    const fx = fixKoOut({ text: "Родился я в 1952 году.", title: "Год ожидания", quote: "" }, out);
    expect(fx.out.text_ko).toBe("나는 1952년에 태어났다.");
    expect(fx.out.title_ko).toBe("1년의 기다림");
  });

  it("без retry_note и chapter дополнений нет: промпт и ключ кэша ru → ko прежние", async () => {
    const plain = translateInput("ru", "ko", { text_ru: "т", title: "", quote: "" });
    expect(promptAddenda("translate", plain)).toEqual([]);
    const base = await loadPrompt("translate", promptVariant("translate", plain));
    const same = await loadPrompt("translate", promptVariant("translate", plain), promptAddenda("translate", plain));
    expect(same.version).toBe(base.version);
    const parsed = inputSchemas.translate.parse(plain);
    expect(parsed).not.toHaveProperty("chapter");
    expect(sha256(`translate|${base.version}|${stableStringify(parsed)}`)).toBe(sha256(`translate|${same.version}|${stableStringify(inputSchemas.translate.parse({ text_ru: "т", title: "", quote: "" }))}`));
  });

  it("retry_note (ko) → + translate.retry.md; chapter → + translate.chapter.md; у kk retry_note дополнения не даёт", async () => {
    const retry = translateInput("ru", "ko", { text_ru: "т", title: "", quote: "", retry_note: "год 1952" });
    expect(promptAddenda("translate", retry)).toEqual(["retry"]);
    const chapter = translateInput("ru", "kk", { text_ru: "т", title: "", quote: "", chapter: true as const, retry_note: "x" });
    expect(promptAddenda("translate", chapter)).toEqual(["chapter"]);
    expect(promptAddenda("translate", translateInput("ru", "ko", { text_ru: "т", title: "", quote: "", chapter: true as const, retry_note: "x" }))).toEqual(["chapter", "retry"]);
    const base = await loadPrompt("translate", "ko");
    const withRetry = await loadPrompt("translate", "ko", ["retry"]);
    expect(withRetry.version).not.toBe(base.version);
    expect(withRetry.text.startsWith(base.text)).toBe(true);
    expect(withRetry.text).toContain("1952년에");
    expect((await loadPrompt("translate", "kk", ["chapter"])).text).toContain("лесенка");
    expect(promptAddenda("edit", { chapter: true })).toEqual([]);
  });
});

describe("шаг translate конвейера (#468): повтор только с флагом book_assembler", () => {
  const story = { id: "s1", family_id: "f1", text_ru: "Родился я в 1952 году. Младший брат Гешка всё время болел.", title: "Рождение", quote: "Родился я в 1952 году." } as never;
  const bad = { text_ko: "나는 1년에 태어났다. 게슈카 오빠는 늘 아팠다.", title_ko: "탄생", quote_ko: "나는 1년에 태어났다.", names: [{ ru: "Гешка", ko: "게슈카" }] };
  const good = { text_ko: "나는 1952년에 태어났다. 남동생 게슈카는 늘 아팠다.", title_ko: "탄생", quote_ko: "나는 1952년에 태어났다.", names: [{ ru: "Гешка", ko: "게슈카" }] };
  const ctx = (flagOn: boolean, answers: unknown[]) => {
    const inputs: Record<string, unknown>[] = [];
    return {
      inputs,
      ctx: {
        story,
        bank: new Map(),
        ai: { run: async (_s: string, i: Record<string, unknown>) => (inputs.push(i), answers[Math.min(inputs.length - 1, answers.length - 1)]) },
        repo: { bookAssembler: async () => flagOn },
      } as never,
    };
  };

  it("флаг выключен: один вызов, вход без retry_note, перевод как вернула модель (RU+KR прода не меняется)", async () => {
    const { translate } = await import("./steps/translate");
    const c = ctx(false, [bad, good]);
    const patch = await translate(c.ctx);
    expect(c.inputs).toHaveLength(1);
    expect(c.inputs[0]).toEqual({ text_ru: (story as { text_ru: string }).text_ru, title: "Рождение", quote: "Родился я в 1952 году." });
    expect(patch.text_ko).toBe(bad.text_ko);
  });

  it("флаг включён: год и старшинство искажены → один повтор с замечанием; повтор не помог — исправление без ИИ", async () => {
    const { translate } = await import("./steps/translate");
    const c = ctx(true, [bad, good]);
    const patch = await translate(c.ctx);
    expect(c.inputs).toHaveLength(2);
    expect(c.inputs[0]).not.toHaveProperty("retry_note");
    expect(String(c.inputs[1]!.retry_note)).toMatch(/1952.*Гешка/s);
    expect(patch.text_ko).toBe(good.text_ko);
    const stubborn = ctx(true, [bad, bad]);
    const fixed = await translate(stubborn.ctx);
    expect(fixed.text_ko).toBe("나는 1952년에 태어났다. 남동생 게슈카는 늘 아팠다.");
    expect(fixed.quote_ko).toBe("나는 1952년에 태어났다.");
    // чистый перевод с флагом — без повтора (тот же вход и ключ кэша, что без флага)
    const clean = ctx(true, [good]);
    await translate(clean.ctx);
    expect(clean.inputs).toHaveLength(1);
  });
});
