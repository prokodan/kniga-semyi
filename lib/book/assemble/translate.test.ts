// #447 §3.6 + #468: перевод главы целиком — структура абзацев и подзаголовков, годы, старшинство, один повтор. Без ключей.
import { describe, expect, it } from "vitest";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import type { AiInput, AiOutput } from "@/lib/ai/types";
import { mergeExtraParagraph, splitCaptions, structureRetryNote, translateChapter, type TranslateChapterInput } from "./translate";

const chapter: TranslateChapterInput["chapter"] = {
  paragraphs: [
    { text: "Родился я в 1952 году в Кызылорде.", ladder: false, stories: [] },
    { text: "Младший брат Гешка всё время болел.", ladder: false, stories: [] },
    { text: "Ахмет — мой отец\nЖаксыбек — его отец\nБайжан — дальше", ladder: true, stories: [] },
  ],
  captions: [{ paragraph: 1, text: "Наша семья", item: "R2" }],
  epigraph: "Родился я в 1952 году в Кызылорде.",
  subtitle: "В Кызылорде",
};
const names = [{ ru: "Гешка", ko: "게슈카" }, { ru: "Кызылорда", ko: "크질오르다" }];
const input: TranslateChapterInput = { lang: "ko", block: "roots", chapter, names, required: [] };

const fakeAi = (answers: AiOutput<"translate">[]) => {
  const inputs: AiInput<"translate">[] = [];
  return {
    inputs,
    ai: {
      async run(_step: string, i: unknown) {
        inputs.push(i as AiInput<"translate">);
        return answers[Math.min(inputs.length - 1, answers.length - 1)] as never;
      },
    } as never,
  };
};

const good: AiOutput<"translate"> = {
  text_ko: "나는 1952년에 크질오르다에서 태어났다.\n\n## 우리 가족\n\n남동생 게슈카는 늘 아팠다.\n\n아흐메트는 나의 아버지다\n자크시베크는 그의 아버지다\n바이잔은 그 위다",
  title_ko: "크질오르다에서",
  quote_ko: "나는 1952년에 크질오르다에서 태어났다.",
  names,
};

describe("splitCaptions", () => {
  it("строки «## » → подзаголовки по номерам абзацев; лесенка остаётся одним абзацем", () => {
    const s = splitCaptions(good.text_ko, chapter.captions);
    expect(s.paragraphs).toBe(3);
    expect(s.captions).toEqual([{ paragraph: 1, text: "우리 가족", item: "R2" }]);
    expect(s.text.split("\n\n")[2]!.split("\n")).toHaveLength(3);
    expect(s.text).not.toContain("##");
  });

  it("подзаголовок, приклеенный к абзацу одиночным переводом строки, тоже находится", () => {
    const s = splitCaptions("가.\n\n## 우리 가족\n나.\n\n다.", chapter.captions);
    expect(s.paragraphs).toBe(3);
    expect(s.captions[0]).toMatchObject({ paragraph: 1, text: "우리 가족" });
  });
});

describe("translateChapter", () => {
  it("вход: глава целиком с подзаголовками, chapter: true, глоссарий семьи; хороший перевод — один вызов", async () => {
    const f = fakeAi([good]);
    const t = await translateChapter(f.ai, input);
    expect(f.inputs).toHaveLength(1);
    expect(f.inputs[0]).toMatchObject({ chapter: true, names, title: "В Кызылорде" });
    expect(f.inputs[0]!.text_ru).toContain("## Наша семья\n\nМладший брат Гешка");
    expect(f.inputs[0]).not.toHaveProperty("retry_note");
    expect(t.attempts).toBe(1);
    expect(t.flags.filter((x) => x.rule.startsWith("guard") || x.rule === "structure")).toEqual([]);
    expect(t.captions).toEqual([{ paragraph: 1, text: "우리 가족", item: "R2" }]);
    expect(t.text.split("\n\n")).toHaveLength(3);
  });

  it("#468: «1년에» и «게슈카 오빠» исправляются без ИИ — повтор не нужен", async () => {
    const bad = { ...good, text_ko: good.text_ko.replace("1952년에", "1년에").replace("남동생 게슈카는", "게슈카 오빠는"), quote_ko: "나는 1년에 크질오르다에서 태어났다." };
    const f = fakeAi([bad]);
    const t = await translateChapter(f.ai, input);
    expect(t.text).toContain("1952년에");
    expect(t.text).toContain("남동생 게슈카는");
    expect(t.epigraph).toContain("1952년에");
    expect(t.fixed.join(" ")).toMatch(/year: 1년.*sibling/);
    expect(t.flags.filter((x) => x.rule.startsWith("guard"))).toEqual([]);
    expect(f.inputs).toHaveLength(1);
  });

  it("сломана структура абзацев — один повтор с замечанием; лучше не стало — перевод не проходит (ok: false)", async () => {
    const merged = { ...good, text_ko: good.text_ko.replace("\n\n## 우리 가족\n\n", " ") };
    const f = fakeAi([merged, good]);
    const t = await translateChapter(f.ai, input);
    expect(f.inputs).toHaveLength(2);
    expect(f.inputs[1]!.retry_note).toMatch(/абзацев в переводе 2, в оригинале 3/);
    expect(t.attempts).toBe(2);
    expect(t.flags.filter((x) => x.rule === "structure")).toEqual([]);
    const still = await translateChapter(fakeAi([merged]).ai, input);
    expect(still.ok).toBe(false);
    expect(still.flags.some((x) => x.rule === "structure" && x.severity === "major")).toBe(true);
  });

  it("заглушка роутера держит структуру главы (ko и kk): абзацы, подзаголовки, лесенка, годы", async () => {
    const router = createRouter({ store: new MemoryStore(), mode: () => "mock" });
    for (const lang of ["ko", "kk"] as const) {
      const t = await translateChapter(router, { ...input, lang });
      expect(t.text.split("\n\n"), lang).toHaveLength(3);
      expect(t.captions, lang).toHaveLength(1);
      expect(t.text, lang).toContain("1952");
      expect(t.flags.filter((x) => x.rule === "structure" || x.rule === "guard:year"), lang).toEqual([]);
    }
  });
});

// #852, флаг kr_structure_retry: «Корни» KR на staging — модель делит длинный первый абзац на два (9 вместо 8, 5 вместо 4)
describe("kr_structure_retry: лишний абзац в корейской главе", () => {
  const para = (text: string) => ({ text, ladder: false, stories: [] });
  const long = "Жили мы у самой реки, дом стоял на краю села, и весной вода подходила к огороду. Отец сам сложил печь, мать белила стены, а мы, дети, носили глину от берега и месили её ногами. Зимой в доме было тепло, и соседи приходили к нам греться и разговаривать.";
  const longKo = ["우리는 강가 바로 옆에 살았고, 집은 마을 끝에 있었으며 봄이면 물이 텃밭까지 올라왔다.", "아버지가 직접 화덕을 쌓았고 어머니는 벽을 희게 칠했으며, 우리 아이들은 강가에서 진흙을 날라 발로 이겼다. 겨울이면 집이 따뜻해서 이웃들이 몸을 녹이고 이야기하러 왔다."];
  const short = [
    ["Бабушка пекла хлеб каждую субботу.", "할머니는 토요일마다 빵을 구우셨다."],
    ["Дед держал пчёл и никого к ним не подпускал.", "할아버지는 벌을 치셨고 아무도 가까이 못 오게 하셨다."],
    ["Мать шила на всю улицу.", "어머니는 온 동네 옷을 지으셨다."],
    ["Отец работал в поле с утра до ночи.", "아버지는 아침부터 밤까지 밭에서 일하셨다."],
    ["Нас было четверо, я — вторая.", "우리는 넷이었고 나는 둘째였다."],
    ["Сестра водила меня в школу за руку.", "언니가 내 손을 잡고 학교에 데려다주었다."],
    ["И все мы тогда жили вместе.", "그때 우리는 모두 함께 살았다."],
  ] as const;
  const make = (n: number) => {
    const rest = short.slice(0, n - 1);
    const chapter: TranslateChapterInput["chapter"] = { paragraphs: [para(long), ...rest.map(([ru]) => para(ru))], captions: [], epigraph: "", subtitle: "У реки" };
    const split: AiOutput<"translate"> = { text_ko: [...longKo, ...rest.map(([, ko]) => ko)].join("\n\n"), title_ko: "강가에서", quote_ko: "", names: [] };
    const whole: AiOutput<"translate"> = { ...split, text_ko: [longKo.join(" "), ...rest.map(([, ko]) => ko)].join("\n\n") };
    const input: TranslateChapterInput = { lang: "ko", block: "roots", chapter, names: [], required: [] };
    return { chapter, split, whole, input };
  };

  for (const n of [8, 4]) {
    it(`${n + 1} → ${n}: повтор с числом абзацев не помог — половины длинного абзаца склеены без ИИ, проверки пройдены заново`, async () => {
      const { split, whole, input } = make(n);
      const f = fakeAi([split, split]);
      const t = await translateChapter(f.ai, { ...input, structureRetry: true });
      expect(f.inputs).toHaveLength(2);
      expect(f.inputs[1]!.retry_note).toMatch(new RegExp(`^В оригинале ровно ${n} абз\\. — в переводе должно быть ровно ${n} абз\\., в прошлой попытке получилось ${n + 1}\\.`));
      expect(t.attempts).toBe(2);
      expect(t.text.split("\n\n")).toHaveLength(n);
      // склеена именно разорванная пара (1 и 2), а не самая короткая в конце главы: абзацы стоят напротив своих
      expect(t.text).toBe(whole.text_ko);
      expect(t.fixed).toContain(`структура: абзацы 1 и 2 перевода склеены без ИИ (было ${n + 1}, в оригинале ${n})`);
      expect(t.flags.filter((x) => x.severity === "major")).toEqual([]);
      expect(t.ok).toBe(true);
    });

    it(`${n + 1} → ${n}: без флага — как сейчас: общее замечание, перевод отклонён`, async () => {
      const { split, input } = make(n);
      const f = fakeAi([split, split]);
      const t = await translateChapter(f.ai, input);
      expect(f.inputs).toHaveLength(2);
      expect(f.inputs[1]!.retry_note).toBe(`абзацев в переводе ${n + 1}, в оригинале ${n} — абзацы должны совпадать`);
      expect(t.ok).toBe(false);
      expect(t.text.split("\n\n")).toHaveLength(n + 1);
      expect(t.fixed).toEqual([]);
      expect(t.flags.filter((x) => x.rule === "structure")).toEqual([{ rule: "structure", severity: "major", detail: `абзацев в переводе ${n + 1}, в оригинале ${n} — абзацы должны совпадать` }]);
    });
  }

  it("повтор с числом абзацев помог — берём его, без склейки", async () => {
    const { split, whole, input } = make(8);
    const t = await translateChapter(fakeAi([split, whole]).ai, { ...input, structureRetry: true });
    expect(t.ok).toBe(true);
    expect(t.attempts).toBe(2);
    expect(t.fixed.join(" ")).not.toContain("склеены");
  });

  it("хороший перевод с флагом — тот же один вызов и тот же вход, что без флага", async () => {
    const { whole, input } = make(4);
    const a = fakeAi([whole]);
    const b = fakeAi([whole]);
    const on = await translateChapter(a.ai, { ...input, structureRetry: true });
    const off = await translateChapter(b.ai, input);
    expect(a.inputs).toEqual(b.inputs);
    expect(on).toEqual(off);
  });

  it("после склейки остальные проверки идут заново: другой major остался — перевод не проходит", async () => {
    const { split, input, chapter } = make(4);
    const withYear = { ...chapter, paragraphs: [...chapter.paragraphs.slice(0, 3), para("Я родилась в 1941 году.")] };
    const noYear = { ...split, text_ko: [...split.text_ko.split("\n\n").slice(0, 4), "나는 봄에 태어났다."].join("\n\n") };
    const t = await translateChapter(fakeAi([noYear]).ai, { ...input, chapter: withYear, structureRetry: true });
    expect(t.text.split("\n\n")).toHaveLength(4);
    expect(t.flags.some((x) => x.rule === "structure")).toBe(false);
    expect(t.flags.some((x) => x.severity === "major")).toBe(true);
    expect(t.ok).toBe(false);
  });

  it("не один лишний абзац (два лишних или абзаца не хватает) — не клеим, перевод отклонён", async () => {
    const { split, whole, input } = make(4);
    const two = { ...split, text_ko: split.text_ko.replace("으며, 우리", "으며,\n\n우리") };
    const fewer = { ...whole, text_ko: whole.text_ko.replace(/\n\n(?=[^\n]*$)/, " ") };
    for (const bad of [two, fewer]) {
      const t = await translateChapter(fakeAi([bad]).ai, { ...input, structureRetry: true });
      expect(t.ok).toBe(false);
      expect(t.fixed.join(" ")).not.toContain("склеены");
    }
  });

  it("mergeExtraParagraph: через подзаголовок и лесенку не клеит; подзаголовки остаются на местах оригинала", () => {
    const src = { paragraphs: [para("а".repeat(100)), para("б".repeat(100)), { text: "А — отец\nБ — дед", ladder: true }], captions: [{ paragraph: 1, text: "Семья", item: "R2" }] };
    // разорван второй абзац: подзаголовок стоит перед его первой половиной
    const m = mergeExtraParagraph(["가".repeat(60), "나".repeat(30), "다".repeat(30), "라\n마"], [{ paragraph: 1, text: "가족", item: "R2" }], src);
    expect(m).toMatchObject({ at: 1, captions: [{ paragraph: 1, text: "가족", item: "R2" }] });
    expect(m!.paras).toHaveLength(3);
    // лишний абзац — только кусок лесенки: клеить нечего
    expect(mergeExtraParagraph(["가", "라", "마"], [], { paragraphs: [para("а"), { text: "А\nБ", ladder: true }], captions: [] })?.at).toBe(0);
    expect(mergeExtraParagraph(["가\n나", "라\n마"], [], { paragraphs: [{ text: "А\nБ\nВ\nГ", ladder: true }], captions: [] })).toBeNull();
    // доли равны — самая короткая пара
    expect(mergeExtraParagraph(["가가", "나나", "다", "라"], [], { paragraphs: [para("аа"), para("бб"), para("вв")], captions: [] })?.at).toBe(2);
    expect(mergeExtraParagraph(["가", "나"], [], { paragraphs: [para("а"), para("б")], captions: [] })).toBeNull();
  });

  it("structureRetryNote: число абзацев — первым; подзаголовки — прежней строкой", () => {
    expect(structureRetryNote({ paragraphs: 8, headings: 1 }, { paragraphs: 9, headings: 1 })).toMatch(/^В оригинале ровно 8 абз\./);
    expect(structureRetryNote({ paragraphs: 8, headings: 1 }, { paragraphs: 8, headings: 0 })).toBe("подзаголовков «## » в переводе 0, в оригинале 1");
  });
});

describe("Л6b (#1382): глава новой пары на ko / kk — правила языка назначения", () => {
  const kkChapter: TranslateChapterInput["chapter"] = {
    paragraphs: [
      { text: "Мен 1952 жылы Қызылордада тудым.", ladder: false, stories: [] },
      { text: "Інім Ербол үнемі ауыратын.", ladder: false, stories: [] },
    ],
    captions: [],
    epigraph: "",
    subtitle: "Қызылордада",
  };
  const dict = [{ ru: "Ербол", ko: "예르볼" }];

  it("kk → ko: год без цифр и 오빠 у младшего брата — исправления #468 без ИИ (как у ru → ko: повтор не нужен)", async () => {
    const bad = { text_ko: "나는 52년에 크질오르다에서 태어났다.\n\n예르볼 오빠는 늘 아팠다.", title_ko: "크질오르다에서", quote_ko: "", names: dict };
    const f = fakeAi([bad, bad]);
    const t = await translateChapter(f.ai, { lang: "ko", from: "kk", block: "roots", chapter: kkChapter, names: dict, required: dict });
    expect(f.inputs).toHaveLength(1);
    expect(f.inputs[0]).toMatchObject({ from: "kk", to: "ko", chapter: true });
    expect(t.fixed).toEqual(expect.arrayContaining(["year: 52년 → 1952년", "sibling: 예르볼 오빠는 → 남동생 예르볼은"]));
    expect(t.text).toBe("나는 1952년에 크질오르다에서 태어났다.\n\n남동생 예르볼은 늘 아팠다.");
    expect(t.ok).toBe(true);
  });

  it("en → kk: «ағам» у младшего брата — флажок major (глава не показывается без повтора, который это исправит)", async () => {
    const enChapter: TranslateChapterInput["chapter"] = {
      paragraphs: [{ text: "My little brother Tom was always ill.", ladder: false, stories: [] }],
      captions: [],
      epigraph: "",
      subtitle: "",
    };
    const tom = [{ ru: "Tom", ko: "Том" }];
    const bad = { text_ko: "Том ағам үнемі ауыратын.", title_ko: "", quote_ko: "", names: tom };
    const good2 = { text_ko: "Інім Том үнемі ауыратын.", title_ko: "", quote_ko: "", names: tom };
    const f = fakeAi([bad, good2]);
    const t = await translateChapter(f.ai, { lang: "kk", from: "en", block: "roots", chapter: enChapter, names: tom, required: [] });
    expect(f.inputs[1]!.retry_note).toMatch(/іні/);
    expect(t.text).toBe("Інім Том үнемі ауыратын.");
    expect(t.ok).toBe(true);
    const only = await translateChapter(fakeAi([bad]).ai, { lang: "kk", from: "en", block: "roots2", chapter: enChapter, names: tom, required: [] });
    expect(only.flags.some((x) => x.severity === "major" && /старшинство/.test(x.detail))).toBe(true);
    expect(only.ok).toBe(false);
  });
});
