// Заглушка ИИ: бесплатно, мгновенно, предсказуемо. Режим по умолчанию без ключей (AI_MODE=mock).
// Готовые ответы — fixtures/ai/*.json. Логика простая, чтобы экраны и тесты видели все ветки.
import transcribeFixture from "@/fixtures/ai/transcribe.json";
import editFixture from "@/fixtures/ai/edit.json";
import translateFixture from "@/fixtures/ai/translate.json";
import translateKkFixture from "@/fixtures/ai/translate.kk.json";
import translateRuFixture from "@/fixtures/ai/translate.ru.json";
import taleFixture from "@/fixtures/ai/tale.json";
import taleV2Fixture from "@/fixtures/ai/tale_v2.json";
import recipeFixture from "@/fixtures/ai/recipe_extract.json";
import voiceJudgeFixture from "@/fixtures/ai/voice_judge.json";
import { recipeOf, recipeOutsideWords } from "@/lib/book/level/recipe";
import { portraitArt, TALE_COVER_PORTRAIT } from "@/fixtures/tale/art-portrait";
import { speechIssues } from "@/lib/quality/bank-check";
import type { AiOutput, AiProvider, AiStep, ProviderCall } from "../types";
import { sha256 } from "../util";
import { silentWav } from "./wav";

const PALETTE = ["#f2eadc", "#e8d5b5", "#d9c4a0", "#cfe0d6", "#f4d6cc"];

function placeholderSvg(prompt: string): string {
  const h = sha256(prompt);
  const bg = PALETTE[parseInt(h.slice(0, 2), 16) % PALETTE.length];
  const label = prompt.slice(0, 40).replace(/[<&>"]/g, "");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><rect width="100%" height="100%" fill="${bg}"/><circle cx="512" cy="430" r="180" fill="#b8402f" opacity="0.15"/><text x="512" y="780" font-family="serif" font-size="36" text-anchor="middle" fill="#4a403a">${label}</text></svg>`;
}

/** Запись не длиннее — заглушка «слышит» короткий ответ. */
export const SHORT_ANSWER_SEC = 3;
export const SHORT_ANSWER = "Да, помню. Это было в Уштобе.";

const MOCK_FOLLOWUPS = [
  "А сколько вам тогда было лет и где это было?",
  "А кто был рядом с вами в тот день?",
  "А что вы тогда почувствовали?",
];

function wordCount(s: string): number {
  return s.trim().split(/\s+/).filter(Boolean).length;
}

export function mockOutput<S extends AiStep>(step: S, input: ProviderCall<S>["input"]): unknown {
  switch (step) {
    case "transcribe": {
      // Короткая запись (≤ 3 с) — короткий ответ: интервью-агент задаст уточнение (ветку видят e2e-тесты I13).
      const i = input as ProviderCall<"transcribe">["input"];
      return i.durationSec <= SHORT_ANSWER_SEC ? { text: SHORT_ANSWER, language: "ru" } : transcribeFixture;
    }
    case "transcribe_book": {
      // asr_v2: книжная расшифровка заглушки — то же, что живая, сомнений нет (предсказуемо для тестов и e2e)
      const i = input as ProviderCall<"transcribe_book">["input"];
      return { ...(i.durationSec <= SHORT_ANSWER_SEC ? { text: SHORT_ANSWER, language: "ru" } : transcribeFixture), unsure: [] };
    }
    case "edit":
      return editFixture;
    case "translate": {
      // #231: перевод на казахский / с казахского — нейтральные ключи text / title / quote (как у translate.kk.md)
      const ti = input as ProviderCall<"translate">["input"];
      const to = ti.to;
      // #447: глава сборщика целиком — заглушка держит структуру (абзацы, «## » подзаголовки, лесенку, годы), текст условный
      if (ti.chapter) return mockChapterTranslation(ti.text_ru, to ?? "ko");
      // #553: строка под вопросом интервью (lib/interview/question-line.ts) — один короткий вопрос без заголовка и цитаты.
      // Заглушка отвечает коротким вопросом с пометкой «пробный перевод», чтобы экран и e2e видели замену строки «≈».
      if (to !== "ru" && !ti.title && !ti.quote && ti.text_ru.length <= 400 && !ti.text_ru.includes("\n") && ti.text_ru.includes("?")) {
        return to === "kk"
          ? { text: "(сынақ аударма) Сол кез туралы тағы да айтып бересіз бе?", title: "", quote: "" }
          : { text_ko: "(모의 번역) 그때 이야기를 조금 더 들려주시겠어요?", title_ko: "", quote_ko: "" };
      }
      // Л2b-1: en / uk — условный перевод с пометкой (годы оригинала сохраняются)
      // ТР3: tr — так же, с турецкой пометкой
      if (to === "en" || to === "uk" || to === "tr") {
        const mark = to === "en" ? "(mock translation)" : to === "uk" ? "(пробний переклад)" : "(deneme çeviri)";
        return { text: `${mark} ${ti.text_ru}`, title: ti.title ? `${mark} ${ti.title}` : "", quote: ti.quote };
      }
      return to === "kk" ? translateKkFixture : to === "ru" ? translateRuFixture : translateFixture;
    }
    case "completeness": {
      const i = input as ProviderCall<"completeness">["input"];
      // #105 п. 1: следующий вопрос в том же ответе — как next_question заглушки
      const next = i.next ? { next: mockOutput("next_question", { ...i.next, sameBlock: true } as never) } : {};
      // #677 A (флаг multi_topic): заглушка ничего вне вопроса не размечает — touched пустой (только при spineAll во входе)
      if (i.spineAll) Object.assign(next, { touched: [] });
      const short = wordCount(i.answer) < 25;
      const canAsk = i.followupsAsked < i.maxFollowups;
      if (i.answer.trim() === "" || (short && canAsk)) {
        const [first, ...rest] = i.minimum;
        const covered = i.answer.trim() === "" ? [] : [first ?? ""].filter(Boolean);
        const missing = i.answer.trim() === "" ? i.minimum : rest;
        return {
          covered,
          missing,
          // Разные уточнения по номеру (#99: повторов нет); первое — то, что ждут e2e.
          followup: MOCK_FOLLOWUPS[Math.min(i.followupsAsked, MOCK_FOLLOWUPS.length - 1)]!,
          done: false,
          offTopicBlock: null,
          ...next,
        };
      }
      return { covered: i.minimum, missing: [], followup: null, done: true, offTopicBlock: null, ...next };
    }
    case "next_question": {
      const i = input as ProviderCall<"next_question">["input"];
      const next = i.candidateQuestions.find((q) => !i.coveredBlocks.includes(q.block)) ?? i.candidateQuestions[0]!;
      return { questionId: next.id, bridge: "Спасибо, это очень ценно.", alreadyAnswered: [] };
    }
    case "tale":
      return taleFixture;
    case "tale_v2": {
      // «Сказка 2.0»: готовая аллегория на 10 страниц; просили меньше страниц — первые N и последняя (финал)
      const i = input as ProviderCall<"tale_v2">["input"];
      const all = taleV2Fixture.pages;
      const pages = i.pages >= all.length ? all : [...all.slice(0, i.pages - 1), all.at(-1)!];
      return { ...taleV2Fixture, pages };
    }
    case "tale_plan":
      return mockTalePlan(input as ProviderCall<"tale_plan">["input"]);
    case "illustrate": {
      const i = input as ProviderCall<"illustrate">["input"];
      // #475: портрет на всю страницу — картинка из набора (по промпту — всегда одна и та же), обложка — своя
      if (i.size === "portrait") {
        // карточка «Сказки 2.0» начинается с «draw each of them» (castCard), у «самых маленьких» — люди (appearanceCard)
        const little = !/draw each of them|crane|marmot/i.test(i.prompt);
        const svg = /portrait cover/i.test(i.prompt) ? TALE_COVER_PORTRAIT : portraitArt(parseInt(sha256(i.prompt).slice(0, 6), 16), little);
        return { imageBase64: Buffer.from(svg).toString("base64"), mimeType: "image/svg+xml" };
      }
      return { imageBase64: Buffer.from(placeholderSvg(i.prompt)).toString("base64"), mimeType: "image/svg+xml" };
    }
    case "persona_reply": {
      const i = input as ProviderCall<"persona_reply">["input"];
      if (i.behavior === "one-word") return { answer: "Да, было." };
      if (i.behavior === "refuses") return { answer: "Об этом не хочу говорить, давайте дальше." };
      const lines = i.persona
        .split("\n")
        .map((l) => l.replace(/^[-*]\s*/, "").trim())
        .filter((l) => l.length > 40 && !l.startsWith("#"));
      const pick = lines[parseInt(sha256(i.question).slice(0, 4), 16) % Math.max(lines.length, 1)];
      return { answer: pick ?? "Ну, это было давно… Дайте вспомнить." };
    }
    case "judge_pairwise": // ОТК #609: та же форма, что у judge (поле pairwise)
    case "judge": {
      // Заглушка не умеет судить: ставит нейтральную 3, чтобы отчёт честно не дотягивал до цели ≥ 4.
      const i = input as ProviderCall<"judge">["input"];
      // #256: сверка с правкой носителя — оба перевода «как было» (3 / 3), без потерянных фактов
      const golden = (i.golden?.items ?? []).map((g) => ({ id: g.id, x: 3, y: 3, lost_x: [], lost_y: [], comment: "mock: оценка не показательна" }));
      // #425: связность — тоже нейтральная 3 по всем осям
      const coherence = (i.coherence?.chapters ?? []).map((c) => ({ id: c.id, seams: 3, flow: 3, order: 3, consistency: 3, repeats: 3, comment: "mock: оценка не показательна" }));
      // #541: сюжет сказки — нейтральная 3 («не показательна»), страниц-биографий и ложных опор заглушка не называет
      const tale = i.tale ? { id: i.tale.id, plot: 3, goal: i.tale.plan?.goal ?? "", biography_pages: [], false_sources: [], comment: "mock: оценка не показательна" } : undefined;
      // ОТК: попарное — «равно» (заглушка не умеет судить: при чистых проверках кодом глава показывается); книга — 3
      const tie = "tie" as const;
      const pairwise = i.pairwise ? { winner: tie, axes: { coherence: tie, order: tie, voice: tie, repeats: tie }, reason: "mock: оценка не показательна" } : undefined;
      const book = i.book ? { thread: 3, transitions: 3, repeats: 3, voice: 3, comment: "mock: оценка не показательна" } : undefined;
      // чат D: судья фактов литературной записи — расхождений не видит (заглушка не умеет судить; проверки кодом — настоящие)
      const polish = i.polish ? { issues: [], restored: [], comment: "mock: оценка не показательна" } : undefined;
      return { scores: i.chapters.map((c) => ({ id: c.id, voice: 3, comment: "mock: оценка не показательна" })), golden, ...(i.coherence ? { coherence } : {}), ...(tale ? { tale } : {}), ...(pairwise ? { pairwise } : {}), ...(book ? { book } : {}), ...(polish ? { polish } : {}) };
    }
    case "back_translate": {
      // Заглушка «переводит обратно» оригиналом; флажок только если корейского текста нет вовсе.
      const i = input as ProviderCall<"back_translate">["input"];
      // #494: казахская глава (lang kk) — то же, но признак «перевод есть» — казахские буквы, а не хангыль
      const kk = i.lang === "kk";
      // #567: второй взгляд на major — заглушка соглашается с первым проверяющим (major остаётся major)
      if (i.confirm)
        return { chapters: i.chapters.map((c) => ({ id: c.id, back_ru: c.text_ru, meaning: 3, flags: [{ ko: c.text_ko.slice(0, 60), back_ru: "", ru: c.text_ru.slice(0, 60), issue: `mock: согласна — ${c.claim ?? ""}`.slice(0, 200), severity: "major" }] })) };
      return {
        chapters: i.chapters.map((c) => {
          const hasHangul = kk ? /[әғқңөұүһіӘҒҚҢӨҰҮҺІ]/.test(c.text_ko) : /[\uac00-\ud7a3]/.test(c.text_ko);
          return {
            id: c.id,
            back_ru: c.text_ru,
            meaning: hasHangul ? 5 : 1,
            flags: hasHangul
              ? []
              : [{ ko: c.text_ko.slice(0, 60), back_ru: "", ru: c.text_ru.slice(0, 60), issue: kk ? "в казахской версии нет казахских букв" : "в корейской версии нет хангыля", severity: "major" }],
          };
        }),
      };
    }
    case "quality_generate": {
      // #352: заглушка банка проверок — предсказуемые вымышленные личность / текст (номер — по variant)
      const i = input as ProviderCall<"quality_generate">["input"];
      const n = i.variant + 1;
      const tags = i.nuance_tags.length ? i.nuance_tags : ["kinship"];
      if (i.kind === "persona") {
        const personas = Array.from({ length: i.count }, (_, k) => ({
          name: `Заглушкина Анна ${n}.${k + 1}`,
          bio: "Вымышленная рассказчица для проверки. Родилась в 1948 году в посёлке у реки, работала учительницей, вырастила троих детей, сейчас живёт с дочерью.",
          speech_style: "Говорит неторопливо, повторяет «ну вот», зовёт внуков «мои хорошие».",
          tags,
        }));
        return { personas, texts: [] };
      }
      const who = i.persona?.name ?? "рассказчица";
      const texts = Array.from({ length: i.count }, (_, k) => ({
        event: `Заглушка ${n}.${k + 1}: зима ${1950 + n}`,
        text:
          `Это говорит ${who}. Зимой ${1950 + n} года мой младший брат Коля и старшая сестра Валя ходили со мной в школу за четыре километра. ` +
          "Мама давала нам по куску хлеба, а папа говорил: «Учитесь, дети мои, чтобы жить лучше нас». Внуки мои, запомните это. " +
          "В колхозе тогда работали все, от мала до велика, и мы тоже помогали на току после уроков.",
        nuance_tags: tags,
        focus_terms: ["младший брат", "старшая сестра", "Внуки мои"],
      }));
      return { personas: [], texts };
    }
    case "touch":
      // #711: заглушка ничего не размечает (как completeness со spineAll) — тесты подменяют ответ шага своей разметкой
      return { touched: [] };
    case "quality_bank_check": {
      // #478: заглушка оценщика «живая речь» — без ИИ: канцелярит или длинные книжные фразы (speechIssues) → 2, иначе 5
      const i = input as ProviderCall<"quality_bank_check">["input"];
      const issues = speechIssues(i.text);
      const bureau = i.text.match(/[^.!?…]*(?:осуществля|являл(?:ся|ась)|в рамках|вышеуказанн|в целях)[^.!?…]*[.!?…]?/iu)?.[0]?.trim();
      return issues.length
        ? { score: 2, reason: `Заглушка: ${issues.map((x) => x.ru).join("; ")}.`, phrases: bureau ? [bureau.slice(0, 300)] : [] }
        : { score: 5, reason: "Заглушка: короткие разговорные фразы от первого лица, канцелярита нет.", phrases: [] };
    }
    case "quality_analyze": {
      // #354: заглушка разбора — одна находка на каждую правку абзаца (промпт: «пишите X, не Y» по первому отличию),
      // на каждое фокус-слово «неверно → как правильно» (глоссарий) и на комментарий при оценке ≤ 2 без правок.
      // Та же находка, что в known (по описанию), — duplicate_of.
      const i = input as ProviderCall<"quality_analyze">["input"];
      const known = new Map(i.known.map((k) => [k.summary, k.id]));
      const findings: AiOutput<"quality_analyze">["findings"] = [];
      const push = (f: Omit<AiOutput<"quality_analyze">["findings"][number], "duplicate_of">) =>
        findings.push({ ...f, duplicate_of: known.get(f.summary) ?? null });
      for (const it of i.items) {
        for (const e of it.edits) {
          const [wrong, right] = firstWordDiff(e.before, e.after);
          push({
            item: it.ref,
            component: "prompt",
            severity: "minor",
            summary: `Носитель исправил «${wrong}» на «${right}»`,
            evidence: [{ before: e.before.slice(0, 600), after: e.after.slice(0, 600), note: "" }],
            fix: { kind: "prompt_rule", rule: `Пишите «${right}», а не «${wrong}» (правка носителя).`, src: "", wrong, right },
          });
        }
        for (const t of it.terms) {
          if (!t.fix.trim()) continue;
          push({
            item: it.ref,
            component: "glossary",
            severity: "major",
            summary: `«${t.term}» → «${t.fix}»${t.hint ? ` (${t.hint})` : ""}`,
            evidence: [{ before: t.term, after: t.fix, note: t.hint }],
            fix: { kind: "glossary", rule: "", src: t.hint.toLowerCase(), wrong: t.term, right: t.fix },
          });
        }
        const low = Object.values(it.ratings).some((v) => v <= 2);
        if (!it.edits.length && low && it.comment.trim())
          push({ item: it.ref, component: "prompt", severity: "major", summary: it.comment.trim().slice(0, 200), evidence: [], fix: { kind: "none", rule: "", src: "", wrong: "", right: "" } });
      }
      return { findings };
    }
    case "assemble": {
      // #447: заглушка «собирает» главу без связок — истории по порядку входа, слово в слово (проверки кодом проходят,
      // оценщик-заглушка ставит 3: mock честно не дотягивает до порога связности, как и остальные оценки заглушки).
      const i = input as ProviderCall<"assemble">["input"];
      // волна 3a: связка между главами — одна фраза из служебных слов от первого лица (проверки кодом проходят)
      if (i.link) return { parts: [{ stories: [i.stories[0]?.id ?? "s1"], text: "А дальше в моей жизни было так.", ladder: false }], epigraph: "", subtitle: "" };
      return {
        parts: i.stories.map((s) => ({ stories: [s.id], text: s.text, ladder: false })),
        epigraph: i.stories.find((s) => s.quote.trim())?.quote ?? "",
        subtitle: i.stories[0]?.title ?? "",
      };
    }
    case "recipe_extract": {
      // Д8b (флаг family_recipe_v2): заглушка раскладывает рецепт кодом (recipeOf — шаги дословно, продукты словами
      // рассказчика); не вышло — готовая карточка fixtures/ai/recipe_extract.json, если все её слова есть в ответах
      // (расшифровка-заглушка e2e); иначе — пустая карточка с низкой уверенностью (карточки не будет).
      const i = input as ProviderCall<"recipe_extract">["input"];
      const text = i.answers.map((a) => a.text).join("\n\n");
      const r = recipeOf({ id: "mock", block: "traditions", questionId: "traditions-02", title: null, text });
      if (r) return { dish: r.dish, cook: r.cook, ingredients: r.ingredients, steps: r.steps, confidence: 0.9 };
      if (!recipeOutsideWords(recipeFixture, text).length) return recipeFixture;
      return { dish: null, cook: null, ingredients: [], steps: [], confidence: 0.2 };
    }
    case "polish": {
      // чат D (флаг chapter_polish): заглушка «редактирует» без ИИ — убирает «А» / «Ну» / «Значит» в начале фраз; факты,
      // подзаголовки и лесенка на месте (проверки кодом проходят), длина — 70–105 % исходной
      const i = input as ProviderCall<"polish">["input"];
      const text = i.text
        .split(/\n{2,}/)
        .map((b) => (b.startsWith("## ") || b.includes("\n") ? b : b.replace(/(^|[.!?…]\s+)(?:А|Ну|Значит),?\s+(\p{L})/gu, (_m, pre: string, c: string) => `${pre}${c.toLocaleUpperCase("ru")}`)))
        .join("\n\n");
      return { text };
    }
    case "tts":
    case "pronounce":
      return mockVoice(step, input); // #572 — заглушки озвучки в конце файла
    case "align": {
      // #677 C.5: слова расшифровки-заглушки по 0,4 с (сколько уместится в запись) — предсказуемо, без сети
      const i = input as ProviderCall<"align">["input"];
      const words = (transcribeFixture.text.match(/[\p{L}\p{N}]+/gu) ?? []).slice(0, Math.max(1, Math.floor(i.durationSec / 0.4)));
      return { text: words.join(" "), words: words.map((word, k) => ({ word, start: k * 0.4, end: k * 0.4 + 0.35 })) };
    }
    case "voice_judge": {
      // Г4 (#1634): тихий файл заглушки оценивать нечего — «как носитель» на языке фразы (fixtures/ai/voice_judge.json):
      // e2e и локальный прогон не плодят ложных «худших» дублей; тесты подменяют оценку своей функцией
      const i = input as ProviderCall<"voice_judge">["input"];
      return { ...voiceJudgeFixture, spokenLang: i.lang };
    }
    default:
      throw new Error(`mock: неизвестный шаг ${String(step)}`);
  }
}

/** #447: условный «перевод» главы — те же абзацы и подзаголовки, годы оригинала на месте. */
function mockChapterTranslation(text: string, to: string) {
  // Л2b-1: en / uk — своя условная строка на языке перевода (структура и годы те же)
  if (to === "en" || to === "uk" || to === "tr") return mockChapterLatinCyr(text, to);
  const ko = to === "ko";
  let n = 0;
  const blocks = text.split(/\n{2,}/).map((b) => {
    if (/^## /.test(b)) return ko ? "## 소제목" : "## Тақырыпша";
    n += 1;
    const years = [...new Set(b.match(/(?<!\d)(1[89]\d\d|20[0-4]\d)(?!\d)/g) ?? [])];
    const line = (k: number) => (ko ? `${n}번째 문단 ${k}번째 줄이다.` : `Бұл ${n}-ші абзацтың ${k}-ші жолы.`);
    const body = b.split("\n").map((_, k) => line(k + 1)).join("\n");
    const tail = years.map((y) => (ko ? ` ${y}년이었다.` : ` ${y} жыл еді.`)).join("");
    return body + tail;
  });
  const quote = ko ? "1번째 문단 1번째 줄이다." : "Бұл 1-ші абзацтың 1-ші жолы.";
  return ko
    ? { text_ko: blocks.join("\n\n"), title_ko: "모은 장", quote_ko: quote, names: [] }
    : { text: blocks.join("\n\n"), title: "Жиналған тарау", quote };
}

// ТР3: tr — турецкая строка-заглушка (те же абзацы, годы цифрами с апострофом)
const LATIN_CYR = {
  en: { sub: "## Subtitle", line: (k: number, n: number) => `This is line ${k} of paragraph ${n}.`, year: (y: string) => ` It was ${y}.`, title: "The gathered chapter" },
  uk: { sub: "## Підзаголовок", line: (k: number, n: number) => `Це рядок ${k} абзацу ${n}.`, year: (y: string) => ` Це був ${y} рік.`, title: "Зібраний розділ" },
  tr: { sub: "## Ara başlık", line: (k: number, n: number) => `Bu, ${n}. paragrafın ${k}. satırı.`, year: (y: string) => ` Yıl ${y}'di.`, title: "Toplanan bölüm" },
} as const;

function mockChapterLatinCyr(text: string, to: "en" | "uk" | "tr") {
  const t = LATIN_CYR[to];
  let n = 0;
  const blocks = text.split(/\n{2,}/).map((b) => {
    if (/^## /.test(b)) return t.sub;
    n += 1;
    const years = [...new Set(b.match(/(?<!\d)(1[89]\d\d|20[0-4]\d)(?!\d)/g) ?? [])];
    const body = b.split("\n").map((_, k) => t.line(k + 1, n)).join("\n");
    return body + years.map(t.year).join("");
  });
  return { text: blocks.join("\n\n"), title: t.title, quote: t.line(1, 1) };
}

export const mockProvider: AiProvider = {
  name: "mock",
  isConfigured: () => true,
  supports: () => true,
  async call<S extends AiStep>(req: ProviderCall<S>) {
    return { output: mockOutput(req.step, req.input), usage: {} };
  },
};

/** #354: первое различие двух абзацев по словам — «было» и «стало» (для заглушки разбора). */
function firstWordDiff(before: string, after: string): [string, string] {
  const a = before.split(/\s+/).filter(Boolean);
  const b = after.split(/\s+/).filter(Boolean);
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  let j = 0;
  while (j < a.length - i && j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
  const strip = (w: string) => w.replace(/^[«"(]+|[».,!?;:)"]+$/g, "");
  const wrong = strip(a.slice(i, a.length - j).join(" ")).slice(0, 120) || "—";
  const right = strip(b.slice(i, b.length - j).join(" ")).slice(0, 120) || "—";
  return [wrong, right];
}

// ---------------- #572: озвучка вопросов ----------------

/** Длина тихого файла заглушки tts: коротко, но настоящий WAV, который играет HTMLAudioElement (e2e). */
export const MOCK_TTS_SEC = 0.4;

/** #614: что происходит на шаге плана и какую черту рассказчика он показывает — под готовую сказку заглушки (fixtures/ai/tale_v2.json) */
const MOCK_PLAN_STEPS: { what: string; obstacle: number | null; trait: string }[] = [
  { what: "Журавлёнок живёт у тихой реки и мечтает о тёплом месте, где поместится вся стая", obstacle: null, trait: "умеет ждать и слушать" },
  { what: "сильный ветер уносит старое гнездо — стая собирается в дорогу", obstacle: 1, trait: "дом — там, где мы вместе" },
  { what: "в долгом пути крылья устают — старший брат Журавлик подставляет своё крыло", obstacle: 2, trait: "терпение и помощь младшим" },
  { what: "в широкой степи стаю встречают сурки и делятся лепёшками", obstacle: 2, trait: "благодарность добрым соседям" },
  { what: "на новом месте нет гнезда — Журавлёнок носит веточки, брат укладывает их одну к одной", obstacle: 3, trait: "труд без спешки" },
  { what: "зимой мама Журавлиха варит похлёбку, и Журавлёнок ждёт, пока она поспеет для всех", obstacle: 3, trait: "делиться и ждать своей очереди" },
  { what: "у братьев одно пёрышко на двоих — пишут по очереди и не спорят", obstacle: 3, trait: "уступать и стараться" },
  { what: "долгими вечерами Журавлёнок смотрит на звёзды и верит в весну", obstacle: 3, trait: "надежда" },
  { what: "приходит весна: гнездо выстояло, вся стая собирается за большим столом — цель достигнута", obstacle: null, trait: "кто умеет ждать и делиться, не останется один" },
  { what: "сегодняшний день: мудрый журавль рассказывает эту сказку малышам своего рода", obstacle: null, trait: "" },
];

/**
 * #614: заглушка плана «Сказки 2.0». Герои и цель — из готовой сказки заглушки; опоры шагов — истории входа «зигзагом»
 * (последняя, первая, предпоследняя, вторая…), а не по порядку жизни: такой план проходит проверку кода (lib/tale/plan.ts,
 * тест). Просили меньше страниц — первые N − 1 шагов и последний.
 */
function mockTalePlan(i: ProviderCall<"tale_plan">["input"]): AiOutput<"tale_plan"> {
  const ids = i.stories.map((s) => s.id);
  const zigzag: string[] = [];
  for (let lo = 0, hi = ids.length - 1; lo <= hi; lo++, hi--) {
    zigzag.push(ids[hi]!);
    if (lo !== hi) zigzag.push(ids[lo]!);
  }
  const all = MOCK_PLAN_STEPS;
  const steps = i.pages >= all.length ? all : [...all.slice(0, i.pages - 1), all.at(-1)!];
  return {
    world: "широкая степь у тихой реки",
    heroes: taleV2Fixture.heroes.map((h) => ({ ...h, kind: /сурк/i.test(h.name) ? "сурки" : "журавль" })),
    goal: taleV2Fixture.plan.goal,
    obstacles: ["холодный ветер унёс старое гнездо", "долгая дорога через степь, крылья устают", "на новом месте нет гнезда, а впереди зима"],
    steps: steps.map((s, n) => ({ ...s, story: n === steps.length - 1 ? null : zigzag[n % zigzag.length]! })),
    moral: taleV2Fixture.plan.moral,
  };
}

/**
 * Заглушки шагов озвучки. tts — короткий тихий WAV (8 кГц), без сети и денег; pronounce — ударение на первую гласную
 * формы hint (код сверяет форму: модель может только поставить ударение).
 */
function mockVoice(step: "tts" | "pronounce", input: unknown): unknown {
  if (step === "tts") return { audioBase64: silentWav(MOCK_TTS_SEC).toString("base64"), mimeType: "audio/wav", durationSec: MOCK_TTS_SEC };
  const i = input as ProviderCall<"pronounce">["input"];
  return { words: i.words.map((w) => ({ word: w.word, say: w.hint.replace(/([аеёиоуыэюяАЕЁИОУЫЭЮЯ])/u, "$1\u0301") })) };
}
