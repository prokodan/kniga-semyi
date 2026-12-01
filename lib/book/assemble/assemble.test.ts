// #447: сборка главы и проверки §3.5 без ИИ — на «Корнях» вымышленной Сәуле (fixtures/assemble/saule-roots.ts). Ключи не тратим.
import { describe, expect, it } from "vitest";
import { SAULE_ROOTS, SAULE_ROOTS_ASSEMBLED } from "@/fixtures/assemble/saule-roots";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import { inputSchemas, outputSchemas, type AiOutput } from "@/lib/ai/types";
import { assembleOnce, assembleWithRetry, coherenceInput, judgeChapter } from "./chapter";
import { CAPTION_MIN_WORDS, checkChapter, compose, readerText, VOICE_MIN } from "./checks";
import { assembleInput, chapterGaps, orderStories, peopleOf, sourceHash, type ChapterSource } from "./source";

const good = () => structuredClone(SAULE_ROOTS_ASSEMBLED);
const run = (out: AiOutput<"assemble">, src: ChapterSource = SAULE_ROOTS) => {
  const c = compose(src, outputSchemas.assemble.parse(out));
  return { c, k: checkChapter(src, c) };
};
const fails = (k: ReturnType<typeof run>["k"]) => k.issues.filter((i) => i.severity === "fail").map((i) => `${i.check}: ${i.detail}`);

describe("порядок историй и вход модели", () => {
  it("порядок главы — по костяку (spineOrder), а не как спрашивали", () => {
    expect(orderStories(SAULE_ROOTS.stories).map((s) => s.questionId)).toEqual(["roots-01", "roots-02", "roots-03", "roots-04", "roots-kz-01", "roots-kz-02", "roots-05"]);
  });

  it("вход проходит схему: истории s1…s7 с пунктом костяка, слова семьи, люди", () => {
    const input = inputSchemas.assemble.parse(assembleInput(SAULE_ROOTS));
    expect(input.stories.map((s) => s.id)).toEqual(["s1", "s2", "s3", "s4", "s5", "s6", "s7"]);
    expect(input.stories.map((s) => s.item)).toEqual(["Где я родилась", "Мама", "Папа", "Бабушки и дедушки", "Жеті ата", "Нағашы", "Что рассказывали старшие"]);
    expect(input.familyWords).toEqual(expect.arrayContaining(["көке", "апа", "әже", "бауырсақ"]));
    expect(input.people).toEqual(expect.arrayContaining(["Күләш", "Ахмет / Ахмет Жақсыбекұлы", "Байжан", "Бибігүл / әже", "Жақсыбек / ата", "Сәрсен / нағашы ата", "апа", "көке"]));
    expect(input.gender).toBe("f");
    expect(assembleInput(SAULE_ROOTS, "• потерян 1943").retry_note).toContain("1943");
  });

  it("люди главы: полное имя и первое слово — один человек; слова родства — не люди", () => {
    const people = peopleOf(SAULE_ROOTS);
    expect(people.find((a) => a.includes("Ахмет"))).toEqual(expect.arrayContaining(["Ахмет", "Ахмет Жақсыбекұлы"]));
    // роль рядом с именем — тот же человек («әже Бибігүл», «нағашы ата Сәрсен»); роль без имени — свой человек
    expect(people.find((a) => a.includes("Бибігүл"))).toContain("әже");
    expect(people.find((a) => a.includes("Сәрсен"))).toContain("нағашы ата");
    expect(people).toContainEqual(["апа"]);
    expect(people).toContainEqual(["көке"]);
    expect(people.filter((a) => a.includes("әже"))).toHaveLength(1);
  });

  it("хэш источников: тот же вход — тот же хэш; правка текста истории — другой", () => {
    const h = sourceHash(SAULE_ROOTS);
    expect(sourceHash(structuredClone(SAULE_ROOTS))).toBe(h);
    const edited = structuredClone(SAULE_ROOTS);
    edited.stories[0]!.text += " Семья правила историю.";
    expect(sourceHash(edited)).not.toBe(h);
  });

  it("пробелы: пустые must-пункты костяка семьи (kz: +R6)", () => {
    expect(chapterGaps(SAULE_ROOTS)).toEqual([]);
    const two = { ...SAULE_ROOTS, stories: SAULE_ROOTS.stories.filter((s) => ["roots-01", "roots-02"].includes(s.questionId!)) };
    expect(chapterGaps(two).map((g) => g.item)).toEqual(["R4", "R5", "R6"]);
    expect(chapterGaps({ ...two, packs: ["general"] }).map((g) => g.item)).toEqual(["R4", "R5"]);
  });
});

describe("compose + проверки: хорошая сборка", () => {
  it("проходит все проверки; лесенка жеті ата — отдельный абзац; порядок историй по костяку", () => {
    const { c, k } = run(good());
    expect(fails(k)).toEqual([]);
    expect(k.ok).toBe(true);
    expect(c.storyOrder).toEqual(["st-roots-01", "st-roots-02", "st-roots-03", "st-roots-04", "st-roots-kz-01", "st-roots-kz-02", "st-roots-05"]);
    const ladders = c.paragraphs.filter((p) => p.ladder);
    expect(ladders).toHaveLength(1);
    expect(ladders[0]!.text.split("\n")).toHaveLength(5);
    expect(k.scores.voice.share).toBeGreaterThanOrEqual(VOICE_MIN);
    expect(k.scores.lengthRatio).toBeGreaterThan(0.85);
    expect(k.scores.lengthRatio).toBeLessThan(1.2);
    expect(k.scores.names.flagged).toBe(0);
    expect(k.scores.facts.lost).toEqual([]);
    expect(c.epigraph).toBe("Пока растёт — я жив.");
    expect(c.subtitle).toBe("Тополь, который посадил ата");
  });

  it("модель переставила части — код возвращает порядок костяка", () => {
    const out = good();
    out.parts.push(out.parts.shift()!); // рождение — в конец
    const { c, k } = run(out);
    expect(c.paragraphs[0]!.text).toMatch(/^Родилась я в Үштөбе/);
    expect(k.issues.some((i) => i.severity === "fixed" && /костяк/.test(i.detail))).toBe(true);
    expect(k.ok).toBe(true);
  });

  it("эпиграф и подзаголовок не из слов рассказчика — берутся цитата и заголовок истории", () => {
    const out = good();
    out.epigraph = "Семья — это главное в жизни каждого человека.";
    out.subtitle = "Истоки великой судьбы";
    const { c } = run(out);
    expect(c.epigraph).toBe("Әже всегда повторяла: не забывай, чья ты.");
    expect(c.subtitle).toBe("В саман үй на краю города");
  });
});

describe("исправления без ИИ: повторы и написания", () => {
  it("дословный повтор фразы из другой истории выпадает; внутри своей истории — остаётся", () => {
    const out = good();
    // модель не убрала повтор рода: он и в ответе о рождении, и в жеті ата
    out.parts[0]!.text = out.parts[0]!.text.replace("Потом Ербол", "Жалайыр мы, Ұлы жүз. Потом Ербол");
    const { c, k } = run(out);
    expect(c.text.match(/Жалайыр мы, Ұлы жүз/g)).toHaveLength(1);
    expect(c.paragraphs.find((p) => p.text.includes("Жалайыр"))!.text).toMatch(/Потом Ербол|чья ты/);
    expect(k.issues.some((i) => i.severity === "fixed" && /повтор фразы/.test(i.detail))).toBe(true);
    expect(k.ok).toBe(true);
  });

  it("проза, попавшая в лесенку, выходит из неё абзацем — и повтор в ней тоже убирается", () => {
    const out = good();
    out.parts.splice(5, 2, {
      stories: ["s5"],
      ladder: true,
      text: "Ахмет — это мой көке\nЖақсыбек — его отец\nБайжан — от него наша фамилия\nЕсім — потом\nТөлеу — дальше\nДальше забыла, стыдно. Жалайыр мы, Ұлы жүз. Рассказала әже Бибігүл. Сажала нас с Ерболом вечером и заставляла повторять, как стих.",
    });
    out.parts[0]!.text = out.parts[0]!.text.replace("Потом Ербол", "Жалайыр мы, Ұлы жүз. Әже всегда повторяла: не забывай, чья ты. Потом Ербол");
    const { c, k } = run(out);
    const ladder = c.paragraphs.find((p) => p.ladder)!;
    expect(ladder.text.split("\n")).toEqual(["Ахмет — это мой көке", "Жақсыбек — его отец", "Байжан — от него наша фамилия", "Есім — потом", "Төлеу — дальше"]);
    const after = c.paragraphs[c.paragraphs.indexOf(ladder) + 1]!;
    expect(after).toMatchObject({ ladder: false, text: "Дальше забыла, стыдно. Рассказала әже Бибігүл. Сажала нас с Ерболом вечером и заставляла повторять, как стих." });
    expect(c.text.match(/Жалайыр мы, Ұлы жүз/g)).toHaveLength(1);
    expect(k.ok).toBe(true);
  });

  it("названия через дефис (Кзыл-Орда, Алма-Ата) — не «новые» и не «потерянные»", () => {
    const text = "Жили мы под Кзыл-Ордой, а потом уехали в Алма-Ату. Отец работал на Юго-Востоке.";
    const src: ChapterSource = { ...SAULE_ROOTS, stories: [{ ...SAULE_ROOTS.stories[0]!, text, answers: [text], facts: [{ type: "place", value: "Кзыл-Орда" }], quote: "", followups: [] }], entities: [] };
    const { k } = run({ parts: [{ stories: ["s1"], ladder: false, text }], epigraph: "", subtitle: "" }, src);
    expect(k.scores.facts).toMatchObject({ lost: [], extra: [] });
    expect(k.ok).toBe(true);
  });

  it("люди: «Мама» из facts и «мама» в тексте — один человек; «Ұлжан-ене» и «ене» — тоже", () => {
    const text = "Мама работала в колхозе. Свекровь моя, Ұлжан-ене, жила с нами. Ене меня всему научила. Қайрат был её сыном.";
    const src: ChapterSource = {
      ...SAULE_ROOTS,
      stories: [{ ...SAULE_ROOTS.stories[0]!, text, answers: [text], facts: [{ type: "person", value: "Мама" }, { type: "person", value: "Ұлжан-ене" }, { type: "person", value: "Қайрат" }], quote: "", followups: [] }],
      entities: [],
    };
    const people = peopleOf(src);
    expect(people.filter((a) => a.some((x) => x.toLowerCase() === "мама"))).toHaveLength(1);
    expect(people.find((a) => a.includes("Ұлжан"))).toContain("ене");
    expect(people).toHaveLength(3);
  });
});

describe("проверки: что не проходит", () => {
  const withFirst = (f: (t: string) => string) => {
    const out = good();
    out.parts[0]!.text = f(out.parts[0]!.text);
    return run(out);
  };

  it("новый год или число — «факты»", () => {
    const { k } = withFirst((t) => t.replace("в 1949 году", "в 1949 году, а в 1950-м переехали"));
    expect(fails(k).join("\n")).toMatch(/facts: .*1950/);
    expect(k.retryNote).toContain("1950");
  });

  it("новое имя или место — «факты»", () => {
    const { k } = withFirst((t) => `${t} Рядом жил сосед Марат из Каратала.`);
    expect(fails(k).join("\n")).toMatch(/имена или места.*Марат/);
  });

  it("связки с новым содержанием (чувства, выводы) — «факты»", () => {
    const { k } = withFirst((t) => `Детство моё было счастливым, безоблачным, наполненным заботой любящих родителей и удивительной атмосферой довоенного благополучия. ${t} Эти драгоценные воспоминания согревают душу, наполняют сердце благодарностью судьбе.`);
    expect(fails(k).join("\n")).toMatch(/новое содержание/);
  });

  it("потерянный год, имя или место — «потеряно при сборке»", () => {
    const out = good();
    out.parts[3]!.text = out.parts[3]!.text.replace("Әже с Балқаша приехала, в тридцатые ещё. ", "").replace("В 1943-м пришёл қара қағаз. ", "");
    const { k } = run(out);
    expect(k.scores.facts.lost).toEqual(expect.arrayContaining(["1943", "Балқаша"]));
    expect(k.ok).toBe(false);
  });

  it("история не вошла в главу — «структура»", () => {
    const out = good();
    out.parts = out.parts.filter((p) => !p.stories.includes("s6"));
    expect(fails(run(out).k).join("\n")).toMatch(/structure: истории не вошли в главу: s6/);
  });

  it("пересказ вместо слов рассказчика — «голос» и «длина»", () => {
    const out = good();
    out.parts = [
      { stories: ["s1", "s2", "s3", "s4", "s5", "s6", "s7"], ladder: false, text: "Рассказчица появилась на свет в Үштөбе в 1949 году, а в 1953-м у неё появился брат Ербол и сестра Гүлнар. Её мать Күләш трудилась дояркой, а отец Ахмет Жақсыбекұлы водил полуторку. Дед Жақсыбек не вернулся с фронта в 1943-м, бабушка Бибігүл приехала с Балқаша. Предки — Байжан, Есім, Төлеу, род Жалайыр, Ұлы жүз. Дед Сәрсен разводил пчёл под Талдықорғаном. Тополь деда до сих пор стоит." },
    ];
    const f = fails(run(out).k).join("\n");
    expect(f).toMatch(/voice: голос/);
    expect(f).toMatch(/length: глава короче/);
  });

  it("слово родства заменено на «папа» — «слова семьи» (в историях Сәуле «папа» не говорит)", () => {
    const out = good();
    out.parts[2]!.text = out.parts[2]!.text.replace("А көке на полуторке", "А папа на полуторке");
    const { k } = run(out);
    expect(fails(k).join("\n")).toMatch(/words: слова родства заменены русскими \(«папа»/);
  });

  it("слово семьи пропало из главы совсем — «слова семьи»", () => {
    const out = good();
    out.parts[1]!.text = out.parts[1]!.text.replace("бауырсақ жарила", "пончики жарила");
    expect(fails(run(out).k).join("\n")).toMatch(/words: слова семьи пропали или заменены: бауырсақ/);
  });

  it("«[неразборчиво]» и пояснения в скобках в главу не попадают", () => {
    const a = withFirst((t) => `${t} Там ещё [неразборчиво] стоял.`);
    expect(a.c.text).not.toContain("неразборчиво");
    const b = withFirst((t) => t.replace("саман үй", "саман үй (дом из глины)"));
    expect(fails(b.k).join("\n")).toMatch(/clean: .*скобках/);
  });

  it("перечень имён: жеті ата одним предложением — код раскладывает лесенкой словами рассказчика", () => {
    const out = good();
    out.parts.splice(4, 2, { stories: ["s5"], ladder: false, text: "Жеті ата я пятерых помню. Ахмет — это мой көке, его отец Жақсыбек, дальше Байжан, от него и фамилия наша, потом Есім и Төлеу." });
    const { c, k } = run(out);
    const ladder = c.paragraphs.find((p) => p.ladder)!;
    expect(ladder.text.split("\n")).toEqual(["Ахмет — это мой көке", "его отец Жақсыбек", "дальше Байжан, от него и фамилия наша", "потом Есім", "и Төлеу"]);
    expect(k.issues.some((i) => i.severity === "fixed" && /лесенкой/.test(i.detail))).toBe(true);
    expect(k.ok).toBe(true);
  });

  it("перечень имён: три новых человека в трёх предложениях — абзац делится; в одном предложении (не предки) — не проходит", () => {
    const text = "Жил у нас Марат. Заходила Роза. Приезжал Тимур.";
    const people = [{ type: "person" as const, value: "Марат" }, { type: "person" as const, value: "Роза" }, { type: "person" as const, value: "Тимур" }];
    const src = (t: string): ChapterSource => ({ ...SAULE_ROOTS, stories: [{ ...SAULE_ROOTS.stories[0]!, text: t, answers: [t], facts: people, quote: "", followups: [] }], entities: [] });
    const split = run({ parts: [{ stories: ["s1"], ladder: false, text }], epigraph: "", subtitle: "" }, src(text));
    expect(split.c.paragraphs.map((p) => p.text)).toEqual(["Жил у нас Марат. Заходила Роза.", "Приезжал Тимур."]);
    expect(split.k.scores.names.flagged).toBe(0);
    const list = "Жили у нас Марат, Роза и Тимур.";
    const one = run({ parts: [{ stories: ["s1"], ladder: false, text: list }], epigraph: "", subtitle: "" }, src(list));
    expect(fails(one.k).join("\n")).toMatch(/names: перечень имён/);
    expect(one.k.retryNote).toMatch(/раздели на две фразы/);
  });
});

describe("подзаголовки (главы длиннее ~600 слов)", () => {
  it("короткая глава — без подзаголовков; длинная — по пунктам костяка, «Апа» и «Көке» из слов рассказчика", () => {
    expect(run(good()).c.captions).toEqual([]);
    // у каждой истории — свои фразы (одинаковые в разных историях код убрал бы как дословный повтор)
    const WORDS = ["раз", "два", "три", "четыре", "пять", "шесть", "семь", "восемь"];
    const pad = (story: number) => WORDS.map((w, i) => `Ещё помню день ${WORDS[story % 8]} и час ${w}, ходили мы тогда вместе за водой к арыку и обратно шли медленно, круг ${WORDS[(i + story) % 8]}.`).join(" ");
    const long = structuredClone(SAULE_ROOTS);
    const order = orderStories(long.stories);
    for (const s of long.stories) {
      const extra = pad(order.findIndex((x) => x.id === s.id));
      s.text += `\n\n${extra}`;
      s.answers = [...s.answers, extra];
    }
    const out = good();
    for (const p of out.parts) if (!p.ladder && p.stories.length === 1) p.text += `\n\n${pad(Number(p.stories[0]!.slice(1)) - 1)}`;
    const { c, k } = run(out, long);
    expect(c.text.split(/\s+/).length).toBeGreaterThan(CAPTION_MIN_WORDS);
    expect(c.captions.map((x) => `${x.item} ${x.text}`)).toEqual(["R1 Где я родилась", "R3 Апа", "R4 Көке", "R5 Бабушки и дедушки", "R6 Жеті ата", "R7 Нағашы", "R8 Что рассказывали старшие"]);
    expect(c.captions[0]!.paragraph).toBe(0);
    expect(readerText(c)).toContain("## Апа\n\nАпам строгая была");
    expect(k.scores.voice.share).toBeGreaterThanOrEqual(VOICE_MIN);
  });
});

describe("шаг assemble через роутер (mock) и оценщик", () => {
  const router = createRouter({ store: new MemoryStore(), mode: () => "mock" });

  it("заглушка ставит истории подряд без связок: проверки кода проходят, жеті ата — лесенкой, ничего не потеряно", async () => {
    const a = await assembleWithRetry(router, SAULE_ROOTS);
    expect(a.attempts).toBe(1);
    expect(a.checks.issues.filter((i) => i.severity === "fail")).toEqual([]);
    expect(a.composed.paragraphs.filter((p) => p.ladder)).toHaveLength(1);
    expect(a.checks.scores.facts.lost).toEqual([]);
    expect(a.checks.scores.facts.extra).toEqual([]);
    expect(a.composed.storyOrder).toHaveLength(7);
  });

  it("замечание проверок уходит во вход повтора (свой ключ кэша)", async () => {
    const seen: unknown[] = [];
    let n = 0;
    const ai = {
      async run(step: string, input: unknown) {
        seen.push(input);
        n += 1;
        const out = good();
        if (n === 1) out.parts[0]!.text += " В 1950 году переехали.";
        return (step === "assemble" ? out : null) as never;
      },
    };
    const a = await assembleWithRetry(ai as never, SAULE_ROOTS);
    expect(a.attempts).toBe(2);
    expect(a.checks.ok).toBe(true);
    expect((seen[0] as { retry_note?: string }).retry_note).toBeUndefined();
    expect((seen[1] as { retry_note?: string }).retry_note).toContain("1950");
    const once = await assembleOnce(ai as never, SAULE_ROOTS, null);
    expect(once.checks.ok).toBe(true);
  });

  it("оценщик видит главу и пары «вопрос → ответ» (как судья в #463)", async () => {
    const { c } = run(good());
    const input = inputSchemas.judge.parse(coherenceInput(SAULE_ROOTS, readerText(c)));
    const ch = input.coherence!.chapters[0]!;
    expect(ch.title).toBe("Корни");
    expect(ch.stories[1]).toMatchObject({ question: "Расскажите о вашей маме. Какой она была?", followups: [{ question: "Как её звали?", answer: "Күләш. Но мы её только апа называли." }, { question: "Что вам особенно запомнилось?" }] });
    const score = await judgeChapter(router, SAULE_ROOTS, readerText(c));
    expect(score.avg).toBe(3); // заглушка: нейтральная оценка
  });
});
