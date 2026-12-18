// Л1e (#1273, флаг review_v2): ядро проверки носителями v2 — каталог (только каталог и вымышленное), подбор карточек,
// ответы, контрольные и надёжность, хранилище в памяти, разбор в находки.
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MemoryCheckStore } from "@/app/admin/quality/checks/_lib/repo";
import { digestV2, v2Drafts } from "@/app/admin/quality/findings/_lib/v2";
import { hashReviewToken, newReviewToken } from "@/app/admin/reviews/_lib/core";
import { MemoryDigestRepo } from "@/lib/quality/digest-repo";
import { REVIEW_TASK_LANGS, REVIEW_TASK_SIZES } from "@/lib/types";
import {
  ANSWER_KEY,
  AnswerError,
  bookFixControls,
  CONTROLS,
  controlOf,
  isV2Kind,
  langOfPair,
  languageHint,
  pairOf,
  parseAnswer,
  personaOf,
  pickCards,
  readAnswer,
  refOfPersona,
  reliability,
  sessionSummary,
  type CatalogCard,
  type Checked,
  type ControlCard,
} from "./core";
import { SEED_CONTROL_PREFIX, seedControlLangs, seedControls } from "./controls";
import { phraseCards, uiCards, UI_SECTIONS, type PhraseSource } from "./materials";
import { V2_STRINGS } from "./strings";

const DIR = path.join(process.cwd(), "app/review/_lib/v2");
const card = (i: number, text = `фраза ${i}`): CatalogCard => ({
  ref: `phrase:test:${i}`,
  kind: "phrase",
  group: "question",
  source: text,
  text,
});
const ID = "11111111-1111-4111-8111-111111111111";

describe("приватность: только каталог и вымышленные тексты", () => {
  it("модули v2 не читают stories и story_texts и не ходят в базу семей", () => {
    for (const f of readdirSync(DIR).filter((x) => x.endsWith(".ts") && !x.endsWith(".test.ts"))) {
      const src = readFileSync(path.join(DIR, f), "utf8");
      expect(src, f).not.toMatch(/["'`]stories["'`]|story_texts|getDb\(|lib\/db\/(family|stories)/);
    }
    const mat = readFileSync(path.join(DIR, "materials.ts"), "utf8");
    expect(mat).not.toMatch(/@\/lib\/db|supabase/);
  });

  it("карточки — адрес правки в каталоге (phrase:/ui:), а не семья", () => {
    for (const lang of REVIEW_TASK_LANGS)
      for (const c of [...phraseCards(lang), ...uiCards(lang)]) expect(c.ref, c.ref).toMatch(/^(phrase:(catalog|library|bank):|ui:)/);
  });
});

describe("каталог", () => {
  it("фразы: каталог движка (Л1a) на всех шести языках (ТР4: + tr), плюс банк (ko) и библиотека (все языки, Л4c); одинаковый текст — одна карточка", () => {
    const ru = phraseCards("ru");
    expect(ru.length).toBeGreaterThan(50);
    expect(ru.every((c) => c.source === c.text)).toBe(true);
    expect(ru.some((c) => c.ref.startsWith("phrase:catalog:")) && ru.some((c) => c.ref.startsWith("phrase:library:"))).toBe(true);
    expect(new Set(ru.map((c) => c.text.toLowerCase())).size).toBe(ru.length);
    const kk = phraseCards("kk");
    expect(kk.length).toBeGreaterThan(10);
    expect(kk.some((c) => c.source && c.source !== c.text)).toBe(true);
    const ko = phraseCards("ko");
    expect(ko.some((c) => c.ref.startsWith("phrase:bank:") && /[가-힣]/.test(c.text))).toBe(true);
    // Л4c (#1352): ko / en / uk — и библиотека (вопросы банка); у фраз каталога, озвученных библиотекой, — ▶; ТР4 — и tr
    for (const lang of ["en", "uk", "ko", "tr"] as const) {
      const cards = phraseCards(lang);
      expect(cards.length, lang).toBeGreaterThan(10);
      expect(cards.every((c) => c.ref.startsWith("phrase:") && c.source), lang).toBe(true);
      expect(cards.some((c) => c.ref.startsWith(`phrase:library:${lang}:`) && c.group === "question"), lang).toBe(true);
      expect(cards.some((c) => c.ref.startsWith("phrase:catalog:ack:") && c.audio), lang).toBe(true);
    }
  });

  it("PhraseSource — подключаемый источник (адаптер каталога lib/interview/phrases — так же)", () => {
    const own: PhraseSource = {
      id: "test",
      phrases: (l) =>
        l === "en"
          ? [
              {
                ref: "phrase:test:hi",
                group: "bridge",
                ru: "Привет",
                text: "Hello",
                audio: false,
              },
            ]
          : [],
    };
    expect(phraseCards("en", [own])).toEqual([
      {
        ref: "phrase:test:hi",
        kind: "phrase",
        group: "bridge",
        source: "Привет",
        text: "Hello",
        audio: false,
      },
    ]);
  });

  it("интерфейс: строки словаря по экранам, у ключа — русский исходник; en, kk, ko, uk — полные словари (Л1b)", () => {
    const en = uiCards("en");
    expect(en.length).toBeGreaterThan(300);
    expect(en.every((c) => c.group.startsWith("ui:") && typeof c.source === "string")).toBe(true);
    expect(en.filter((c) => c.source).length).toBeGreaterThan(300);
    for (const l of ["kk", "ko", "uk", "tr"] as const) expect(uiCards(l).length, l).toBeGreaterThan(300);
    const ru = uiCards("ru");
    expect(ru.every((c) => c.source === c.text)).toBe(true);
    for (const s of UI_SECTIONS)
      if (s.screen) expect(readdirSync(path.dirname(path.join(process.cwd(), s.screen)))).toContain(path.basename(s.screen));
  });
});

describe("подбор: не проверенные → изменённые → контрольные", () => {
  const catalog = Array.from({ length: 30 }, (_, i) => card(i));
  it("размер S / M / L = 10 / 20 / 40 (или сколько есть)", () => {
    expect(pickCards(catalog, new Map(), [], "S")).toHaveLength(REVIEW_TASK_SIZES.S);
    expect(pickCards(catalog, new Map(), [], "M")).toHaveLength(20);
    expect(pickCards(catalog, new Map(), [], "L")).toHaveLength(30);
  });

  it("проверенные без изменений — в конце; изменённые после проверки — сразу за непроверенными", () => {
    const checked = new Map<string, Checked>();
    for (let i = 0; i < 25; i++)
      checked.set(card(i).ref, {
        text: card(i).text,
        at: `2026-12-${String(10 + (i % 5)).padStart(2, "0")}T00:00:00Z`,
      });
    checked.set(card(3).ref, {
      text: "старый текст",
      at: "2026-12-10T00:00:00Z",
    });
    const picked = pickCards(catalog, checked, [], "S").map((p) => p.card.ref);
    expect(picked.slice(0, 5).sort()).toEqual([25, 26, 27, 28, 29].map((i) => card(i).ref).sort());
    expect(picked[5]).toBe(card(3).ref);
  });

  it("контрольные — равномерно внутри сессии, не больше CONTROLS[size]", () => {
    const controls: ControlCard[] = [0, 1, 2, 3, 4].map((i) => ({
      ...card(100 + i),
      expect: i % 2 ? "ok" : "fix",
    }));
    const s = pickCards(catalog, new Map(), controls, "M");
    const pos = s.map((p, i) => (p.control ? i : -1)).filter((i) => i >= 0);
    expect(s).toHaveLength(20);
    expect(pos).toHaveLength(CONTROLS.M);
    expect(pos.every((p) => p > 0 && p < 19)).toBe(true);
  });

  it("у разных ссылок — разный порядок непроверенных (зерно)", () => {
    expect(pickCards(catalog, new Map(), [], "S", 0)[0]!.card.ref).not.toBe(pickCards(catalog, new Map(), [], "S", 7)[0]!.card.ref);
  });
});

describe("ответ на карточку", () => {
  it("👍 / ❓ / пропуск / ✏️ с правкой или только с отметками голоса", () => {
    expect(parseAnswer({ item_id: ID, v: "ok" })).toEqual({
      itemId: ID,
      skipped: false,
      answer: { v: "ok" },
    });
    expect(parseAnswer({ item_id: ID, skipped: true }).skipped).toBe(true);
    expect(
      parseAnswer({
        item_id: ID,
        v: "fix",
        fix: "  Как  правильно ",
        dictated: true,
      }).answer,
    ).toEqual({ v: "fix", fix: "Как правильно", dictated: true });
    expect(
      parseAnswer({
        item_id: ID,
        v: "fix",
        fix: "",
        voice: ["tempo", "stress"],
      }).answer,
    ).toEqual({ v: "fix", voice: ["stress", "tempo"] });
    expect(() => parseAnswer({ item_id: ID, v: "fix", fix: "" })).toThrow(AnswerError);
    expect(() => parseAnswer({ item_id: ID, v: "maybe" })).toThrow(AnswerError);
    expect(() => parseAnswer({ item_id: "x", v: "ok" })).toThrow(AnswerError);
    expect(() => parseAnswer({ item_id: ID, v: "fix", voice: ["volume"] })).toThrow(AnswerError);
    expect(
      readAnswer({
        [ANSWER_KEY]: { v: "fix", fix: "a", voice: ["stress", "x"] },
      }),
    ).toEqual({ v: "fix", fix: "a", voice: ["stress"] });
    expect(readAnswer({ "0": { ok: true } })).toBeNull();
  });

  it("итог — счёт по ответам; надёжность по контрольным: без них 0,5, ошибки на двух — низкая", () => {
    expect(
      sessionSummary([
        { id: "a", control: null, answer: { v: "ok" }, skipped: false },
        {
          id: "b",
          control: null,
          answer: { v: "fix", voice: ["stress"] },
          skipped: false,
        },
        { id: "c", control: null, answer: null, skipped: true },
      ]),
    ).toMatchObject({ ok: 1, fix: 1, skipped: 1, voice: 1, answered: 3 });
    expect(reliability([]).weight).toBe(0.5);
    expect(
      reliability([
        { expect: "ok", answer: { v: "ok" }, skipped: false },
        { expect: "fix", answer: { v: "unclear" }, skipped: false },
      ]),
    ).toMatchObject({ hits: 2, controls: 2, weight: 0.75, low: false });
    expect(
      reliability([
        { expect: "ok", answer: { v: "fix" }, skipped: false },
        { expect: "fix", answer: { v: "ok" }, skipped: false },
      ]),
    ).toMatchObject({ hits: 0, low: true });
    expect(reliability([{ expect: "ok", answer: null, skipped: true }]).controls).toBe(0);
  });

  it("адреса и пары: ru-<язык>, persona v2:<ref>, control:ok|fix", () => {
    expect(pairOf("uk")).toBe("ru-uk");
    expect(pairOf("tr")).toBe("ru-tr");
    expect(langOfPair("ru-tr")).toBe("tr");
    expect(langOfPair("ru-ru")).toBe("ru");
    expect(langOfPair("ru-de")).toBeNull();
    expect(refOfPersona(personaOf("ui:record.continue"))).toBe("ui:record.continue");
    expect(refOfPersona("kim")).toBeNull();
    expect(controlOf("control:fix")).toBe("fix");
    expect(controlOf("review_v2")).toBeNull();
    expect(isV2Kind("phrases") && !isV2Kind("text") && !isV2Kind(null)).toBe(true);
  });

  it("подписи страницы — на всех шести языках (ТР4: + tr), с теми же плейсхолдерами", () => {
    const ph = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
    for (const lang of REVIEW_TASK_LANGS) {
      const s = V2_STRINGS[lang];
      expect(Object.keys(s).sort()).toEqual(Object.keys(V2_STRINGS.ru).sort());
      for (const k of ["size", "progress", "finishOk", "finishFix"] as const) expect(ph(s[k]), `${lang}.${k}`).toBe(ph(V2_STRINGS.ru[k]));
    }
  });
});

describe("хранилище и разбор: задание → ответы → находки", () => {
  it("память: ссылка v2, ответы, почта только шифртекстом; разбор — находки phrase_text / voice / ui_string, контрольные — нет", async () => {
    const store = new MemoryCheckStore();
    const token = newReviewToken();
    const link = await store.createLink(
      {
        token_hash: hashReviewToken(token),
        pair: "ru-kk",
        kind: "phrases",
        criteria: [],
        ui_lang: "kk",
        reviewer_label: "Н.",
        items_set: "v2:S:3",
        expires_at: new Date(Date.now() + 86_400_000).toISOString(),
      },
      [
        {
          position: 0,
          kind: "phrase",
          source_lang: "ru",
          target_lang: "kk",
          title: "question",
          source_text: "Где вы родились?",
          model_text: "Сіз қай жерде тудыңыз?",
          prompt_version: "review_v2",
          persona: personaOf("phrase:library:kk:A1"),
          focus_terms: null,
          item_ref: null,
        },
        {
          position: 1,
          kind: "phrase",
          source_lang: "ru",
          target_lang: "kk",
          title: "bridge",
          source_text: "Спасибо",
          model_text: "Рахмет",
          prompt_version: "control:fix",
          persona: personaOf("phrase:library:kk:thanks"),
          focus_terms: null,
          item_ref: null,
        },
        {
          position: 2,
          kind: "ui_string",
          source_lang: "ru",
          target_lang: "kk",
          title: "ui:common",
          source_text: "Язык интерфейса",
          model_text: "Интерфейс тілі",
          prompt_version: "review_v2",
          persona: personaOf("ui:locale.label"),
          focus_terms: null,
          item_ref: null,
        },
      ],
    );
    expect(isV2Kind(link.kind)).toBe(true);
    const b = await store.bundle(link);
    const [q, ctrl, ui] = b.items;
    const put = (item_id: string, terms: Record<string, unknown>, skipped = false) =>
      store.saveFeedback(link.id, {
        item_id,
        paragraph: -1,
        edited_text: null,
        ratings: {},
        comment: null,
        skipped,
        terms: terms as never,
      });
    await put(q!.id, {
      [ANSWER_KEY]: { v: "fix", fix: "Сіз қайда тудыңыз?", voice: ["stress"] },
    });
    await put(ctrl!.id, { [ANSWER_KEY]: { v: "fix", fix: "Рақмет" } });
    await put(ui!.id, { [ANSWER_KEY]: { v: "unclear" } });
    await store.saveContact(link.id, "v1.1.nonce.body", "a".repeat(64));
    expect(JSON.stringify([...store.contacts.values()])).not.toContain("@");

    const after = await store.bundle(link);
    const repo = new MemoryDigestRepo();
    for (const item of after.items)
      repo.addUnit({
        link: {
          id: link.id,
          pair: link.pair,
          reviewer_label: link.reviewer_label,
        },
        item: { ...item, focus_terms: null },
        feedback: after.feedback
          .filter((f) => f.item_id === item.id)
          .map((f, i) => ({
            ...f,
            id: `00000000-0000-4000-8000-00000000000${i}`,
            ratings: {},
          })),
      });
    const drafts = v2Drafts(repo.units, "d");
    expect(drafts.map((d) => d.component).sort()).toEqual(["phrase_text", "ui_string", "voice"]);
    const text = drafts.find((d) => d.component === "phrase_text")!;
    expect(text.fix).toMatchObject({
      src: "phrase:library:kk:A1",
      wrong: "Сіз қай жерде тудыңыз?",
      right: "Сіз қайда тудыңыз?",
    });
    expect(text.evidence[0]!.note).toMatch(/надёжность 0\.67/);

    const r = await digestV2(repo, { trigger: "link" });
    expect(r).toMatchObject({ status: "ok", seen: 3, created: 3 });
    expect((await repo.findings({ pair: "ru-kk" })).map((f) => f.component).sort()).toEqual(["phrase_text", "ui_string", "voice"]);
    expect(await digestV2(repo)).toMatchObject({ status: "idle" });
  });
});

describe("Л4c (#1287): контрольные «Книги» — абзац с известной принятой правкой", () => {
  const card = (id: string, text: string): CatalogCard => ({ ref: `book:${id}`, kind: "chapter", group: "Детство", source: "Вымышленный абзац.", text });
  const cards = [
    card("a", "Әжем бізге еңбек армиясы туралы айтатын."),
    card("b", "Атам еңбек әскері кезінде Қарағандыда болды."),
    card("c", "Ауылда жайлау болатын."),
  ];

  it("неверное слово уже в переводе — абзац как есть; иначе принятое слово меняем обратно на неверное; ждём ✏️", () => {
    const out = bookFixControls(cards, [{ wrong: "еңбек армиясы", right: "еңбек әскері" }]);
    expect(out).toEqual([{ ...cards[0], expect: "fix" }]);
    const swapped = bookFixControls(cards.slice(1), [{ wrong: "еңбек армиясы", right: "еңбек әскері" }]);
    expect(swapped).toHaveLength(1);
    expect(swapped[0]!.text).toBe("Атам еңбек армиясы кезінде Қарағандыда болды.");
    expect(swapped[0]!.expect).toBe("fix");
  });

  it("слово целиком (не часть другого), короткие и пустые правки пропускаем; одной карточке — одна правка", () => {
    expect(bookFixControls(cards, [{ wrong: "армия", right: "әскер" }])).toEqual([]); // только части «армиясы» / «әскері»
    expect(bookFixControls(cards, [{ wrong: "ab", right: "abc" }])).toEqual([]);
    expect(bookFixControls(cards, [{ wrong: "жайлау", right: "жайлау" }])).toEqual([]);
    const two = bookFixControls(cards, [
      { wrong: "еңбек армиясы", right: "еңбек әскері" },
      { wrong: "еңбек армиясы", right: "еңбек әскері" },
    ]);
    expect(new Set(two.map((c) => c.ref)).size).toBe(two.length);
  });
});

describe("Л4c (#1343): «Нас понимают?» и надиктованная правка — подсказка языка", () => {
  it("en / uk / tr — сам язык (не mixed), ru / ko / kk — как было", () => {
    expect(languageHint("en")).toBe("en");
    expect(languageHint("uk")).toBe("uk");
    expect(languageHint("tr")).toBe("tr");
    for (const l of ["ru", "ko", "kk"] as const) expect(languageHint(l)).toBe(l);
  });
});

describe("ТР4: турецкий (tr) — шестой язык проверки носителями", () => {
  it("каталог tr: фразы движка и библиотеки с русским исходником, словарь интерфейса на «Siz», без кириллицы", () => {
    const phrases = phraseCards("tr");
    expect(phrases.length).toBeGreaterThan(50);
    expect(phrases.some((c) => c.ref.startsWith("phrase:catalog:"))).toBe(true);
    const ui = uiCards("tr");
    expect(ui.filter((c) => c.source).length).toBeGreaterThan(300);
    for (const c of [...phrases, ...ui]) expect(c.text, c.ref).not.toMatch(/[\u0400-\u04FF]/);
  });

  it("подписи страницы tr — турецкие, на «Siz», без кириллицы", () => {
    const flat = Object.values(V2_STRINGS.tr).flatMap((v) => (typeof v === "string" ? [v] : Object.values(v)));
    for (const t of flat) expect(t).not.toMatch(/[\u0400-\u04FF]/);
    expect(V2_STRINGS.tr.title).toBe("Dil kontrolü");
    expect(flat.join(" ")).not.toMatch(/(?<![\p{L}])(sen|senin|sana)(?![\p{L}])/iu);
  });

  it("стартовые контрольные tr: «Фраза» и «Интерфейс», вымышленные, с намеренной ошибкой (ждём ✏️), без кириллицы в тексте", () => {
    expect(seedControlLangs().map((x) => `${x.lang}:${x.type}`).sort()).toEqual(["tr:phrases", "tr:ui"]);
    for (const type of ["phrases", "ui"] as const) {
      const list = seedControls("tr", type);
      expect(list.length, type).toBeGreaterThanOrEqual(CONTROLS.L);
      for (const c of list) {
        expect(c.expect).toBe("fix");
        expect(c.ref.startsWith(`${SEED_CONTROL_PREFIX}tr:`)).toBe(true);
        expect(c.kind).toBe(type === "phrases" ? "phrase" : "ui_string");
        expect(c.text).not.toMatch(/[\u0400-\u04FF]/);
        expect(c.source).toMatch(/[\u0400-\u04FF]/);
      }
      // контрольная не повторяет текст каталога (иначе ✏️ по ней — ложная правка верного текста)
      const real = new Set((type === "phrases" ? phraseCards("tr") : uiCards("tr")).map((c) => c.text.trim().toLowerCase()));
      for (const c of list) expect(real.has(c.text.trim().toLowerCase()), c.text).toBe(false);
    }
    expect(seedControls("tr", "book")).toEqual([]);
    for (const l of ["ru", "kk", "ko", "en", "uk"] as const) expect(seedControls(l, "phrases")).toEqual([]);
    // у второго носителя первой идёт другая карточка
    expect(seedControls("tr", "phrases", 1)[0]!.ref).not.toBe(seedControls("tr", "phrases", 0)[0]!.ref);
  });

  it("подбор: стартовые контрольные встают в сессию tr и считаются в надёжность; находок по ним нет", () => {
    const picked = pickCards(phraseCards("tr"), new Map(), seedControls("tr", "phrases"), "M");
    expect(picked).toHaveLength(REVIEW_TASK_SIZES.M);
    expect(picked.filter((p) => p.control === "fix")).toHaveLength(CONTROLS.M);
    expect(reliability([{ expect: "fix", answer: { v: "fix", fix: "Lütfen bana nerede doğduğunuzu anlatın." }, skipped: false }]).hits).toBe(1);
    expect(reliability([{ expect: "fix", answer: { v: "ok" }, skipped: false }]).hits).toBe(0);
  });

  it("разбор: ✏️ в задании ru-tr — находка phrase_text пары ru-tr", async () => {
    const store = new MemoryCheckStore();
    const ctrl = seedControls("tr", "phrases")[0]!;
    const link = await store.createLink(
      {
        token_hash: hashReviewToken(newReviewToken()),
        pair: pairOf("tr") as never,
        kind: "phrases",
        criteria: [],
        ui_lang: "tr",
        reviewer_label: "Н.",
        items_set: "v2:S:2",
        expires_at: new Date(Date.now() + 86_400_000).toISOString(),
      },
      [
        {
          position: 0,
          kind: "phrase",
          source_lang: "ru",
          target_lang: "tr" as never,
          title: "question",
          source_text: "Где вы родились?",
          model_text: "Nerede doğdunuz?",
          prompt_version: "review_v2",
          persona: personaOf("phrase:catalog:test:born"),
          focus_terms: null,
          item_ref: null,
        },
        {
          position: 1,
          kind: "phrase",
          source_lang: "ru",
          target_lang: "tr" as never,
          title: ctrl.group,
          source_text: ctrl.source,
          model_text: ctrl.text,
          prompt_version: "control:fix",
          persona: personaOf(ctrl.ref),
          focus_terms: null,
          item_ref: null,
        },
      ],
    );
    const b = await store.bundle(link);
    for (const [i, fix] of [[0, "Nerede doğdunuz acaba?"], [1, "Lütfen bana nerede doğduğunuzu anlatın."]] as const)
      await store.saveFeedback(link.id, { item_id: b.items[i]!.id, paragraph: -1, edited_text: null, ratings: {}, comment: null, skipped: false, terms: { [ANSWER_KEY]: { v: "fix", fix } } as never });
    const after = await store.bundle(link);
    const repo = new MemoryDigestRepo();
    for (const item of after.items)
      repo.addUnit({
        link: { id: link.id, pair: link.pair, reviewer_label: link.reviewer_label },
        item: { ...item, focus_terms: null },
        feedback: after.feedback.filter((f) => f.item_id === item.id).map((f, i) => ({ ...f, id: `00000000-0000-4000-8000-0000000000${i}${item.position}`, ratings: {} })),
      });
    const drafts = v2Drafts(repo.units, "d");
    expect(drafts).toHaveLength(1);
    expect(drafts[0]).toMatchObject({ component: "phrase_text", pair: "ru-tr", fix: { src: "phrase:catalog:test:born", right: "Nerede doğdunuz acaba?" } });
    expect(drafts[0]!.evidence[0]!.note).toMatch(/контрольных 1\/1/);
  });
});
