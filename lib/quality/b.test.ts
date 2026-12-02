// #465 (контур качества B): правка слова с причиной, «непонятен оригинал» = банк, решения человека вместо автопорога,
// проверка текстов банка, тексты из тестовых личностей eval (#425), подсказки семьи, риски для режима «слова»,
// «Что сделать сейчас» (пресет, WhatsApp, реалии), баги quality-propose (uuid-префиксы, meaning глоссария).
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseCheckFeedback } from "@/app/admin/quality/checks/_lib/feedback";
import { itemState } from "@/app/admin/quality/checks/_lib/core";
import { birthYearOf, checkBankText } from "./bank-check";
import { buildUnit, decide, decisionOf, mergeInto, needsDecision, type QualityFinding, type RawUnit } from "./findings";
import { familyDictionary, riskTerms, withFamilyHints } from "./hints";
import { MARKS_KEY, applyEdits, parseMarks, phraseOf, readMarks, tapTokens } from "./marks";
import { bankCards, findingCard, pickPreset, realiaWarning, whatsappInvite, whatsappReminder } from "./now";
import { KZ_GLOSSARY_MARKER, addKzTerm, glossaryMeaning, selectForProposal } from "./propose";
import { evalSeedFiles, evalTextsOf, seedRows } from "./seed";

const uuid = (n: number) => `${String(n).padStart(8, "0")}-0000-4000-8000-000000000000`;

function finding(o: Partial<QualityFinding> & { id: string }): QualityFinding {
  return {
    feedback_id: null,
    feedback_ids: [],
    item_ids: [],
    link_ids: [],
    pair: "ru-kk",
    component: "prompt",
    severity: "minor",
    summary: "s",
    evidence: [],
    fix: { kind: "prompt_rule", rule: "", src: "", wrong: "", right: "" },
    fingerprint: o.id,
    count: 1,
    status: "new",
    proposal_id: null,
    digest_id: null,
    created_at: "2026-12-01T00:00:00Z",
    updated_at: "2026-12-01T00:00:00Z",
    ...o,
  };
}

describe("#465 правка слова с причиной", () => {
  const para = "Біз совхозда тұрдық, қарағыстарым.";

  it("тап по словам → фраза; правки применяются по месту тапа", () => {
    const t = tapTokens(para);
    const words = t.filter((x) => x.word).map((x) => x.text);
    expect(words).toEqual(["Біз", "совхозда", "тұрдық", "қарағыстарым"]);
    const k = t.findIndex((x) => x.text === "қарағыстарым");
    expect(phraseOf(para, t, k, k)).toEqual({ from: "қарағыстарым", at: para.indexOf("қарағыстарым") });
    const a = t.findIndex((x) => x.text === "Біз");
    expect(phraseOf(para, t, k - 4, a).from).toBe("Біз совхозда");
    expect(applyEdits(para, [{ from: "қарағыстарым", to: "балаларым", reason: "natural", at: para.indexOf("қарағыстарым") }])).toBe("Біз совхозда тұрдық, балаларым.");
    // позиция устарела — ищем первое вхождение; чего нет — пропускаем
    expect(applyEdits(para, [{ from: "тұрдық", to: "тұратынбыз", reason: "natural", at: 0 }, { from: "жоқ", to: "бар", reason: "meaning", at: 3 }])).toBe("Біз совхозда тұратынбыз, қарағыстарым.");
  });

  it("отметки в terms['$']: правки с причиной, «верно / ошибка», «непонятен оригинал», причина пропуска; мусор — 400", () => {
    const fb = parseCheckFeedback({
      item_id: uuid(1),
      paragraph: 0,
      terms: { [MARKS_KEY]: { verdict: "error", edits: [{ from: "совхозда", to: "ауылда", reason: "realia", at: 4 }], orig: true } },
    });
    expect(readMarks(fb.terms, 0)).toEqual({ verdict: "error", edits: [{ from: "совхозда", to: "ауылда", reason: "realia", at: 4 }], orig: true });
    const whole = parseCheckFeedback({ item_id: uuid(1), paragraph: -1, skipped: true, terms: { [MARKS_KEY]: { skip: "orig_unclear" }, "0": { ok: true } } });
    expect(readMarks(whole.terms, -1)).toEqual({ skip: "orig_unclear" });
    expect(whole.terms?.["0"]).toEqual({ ok: true, fix: null });
    expect(() => parseCheckFeedback({ item_id: uuid(1), paragraph: 0, terms: { [MARKS_KEY]: { edits: [{ from: "а", to: "б", reason: "бред" }] } } })).toThrow();
    expect(() => parseCheckFeedback({ item_id: uuid(1), paragraph: 0, terms: { "0": { ok: true } } })).toThrow(/только на весь текст/);
    // kept ставит только админка — с /review не принимаем
    expect(parseMarks({ kept: true, orig: true }, 0)).toEqual({ orig: true });
  });

  it("разбор: правка слова — ещё и «словом» с причиной носителя; «непонятен оригинал» без правок — не про перевод", () => {
    const at = "2026-12-01T09:00:00Z";
    const raw = (terms: Record<string, unknown>, edited: string | null): RawUnit => ({
      link: { id: uuid(2), pair: "ru-kk", reviewer_label: "Д." },
      item: { id: uuid(3), title: "Совхоз", source_text: "Мы жили в совхозе, сорванцы мои.", model_text: para, persona: "quality:saule", prompt_version: null, focus_terms: [] },
      feedback: [{ id: uuid(4), paragraph: 0, edited_text: edited, ratings: {}, comment: null, skipped: false, terms: terms as RawUnit["feedback"][0]["terms"], updated_at: at }],
    });
    const u = buildUnit(raw({ [MARKS_KEY]: { verdict: "error", edits: [{ from: "қарағыстарым", to: "балаларым", reason: "natural", at: 20 }] } }, "Біз совхозда тұрдық, балаларым."))!;
    expect(u.edits).toHaveLength(1);
    expect(u.terms).toEqual([expect.objectContaining({ term: "қарағыстарым", fix: "балаларым", hint: expect.stringContaining("неестественно") })]);
    expect(buildUnit(raw({ [MARKS_KEY]: { orig: true } }, null))).toBeNull();
  });

  it("готово = три обязательные оценки (смысл, естественность, обращение); имена и грамматика — по желанию", () => {
    const item = { id: uuid(5), targets: ["a"], termCount: 0 };
    const fb = (ratings: Record<string, number>) => [{ item_id: uuid(5), paragraph: -1, edited_text: null, ratings, comment: null, skipped: false }];
    expect(itemState("text", item, fb({ meaning: 4, natural: 4, respect: 5 }))).toBe("done");
    expect(itemState("text", item, fb({ meaning: 4, natural: 4 }))).toBe("partial");
    const marked = [{ item_id: uuid(5), paragraph: 0, edited_text: null, ratings: {}, comment: null, skipped: false, terms: { [MARKS_KEY]: { verdict: "ok" } } as never }];
    expect(itemState("text", item, marked)).toBe("partial");
  });
});

describe("#465 решения человека вместо автопорога", () => {
  it("Принять / Спросить второго / Отклонить — решение у находки (#477: колонка decision); слияние дублей его не теряет", () => {
    const f = finding({ id: uuid(10), fix: { kind: "none", rule: "", src: "", wrong: "", right: "" } });
    expect(needsDecision(f)).toBe(true);
    const acc = { ...f, ...decide(f, "accepted", "2026-12-01T10:00:00Z") };
    expect(decisionOf(acc)?.verdict).toBe("accepted");
    expect(needsDecision(acc)).toBe(false);
    expect(decide(f, "rejected", "t").status).toBe("dismissed");
    expect(decide(f, "second", "t").status).toBe("new");
    const merged = mergeInto(acc, { ...acc, fix: { kind: "prompt_rule", rule: "r", src: "", wrong: "a", right: "b" }, digest_id: null });
    expect(merged.fix.kind).toBe("prompt_rule");
    expect(decisionOf(merged)?.verdict).toBe("accepted");
  });

  it("в предложение — только принятые; ids — полные uuid или начало (без invalid uuid); selftest — без глоссария", () => {
    const a = finding({ id: "02b77515-aaaa-4000-8000-000000000001", fix: { kind: "glossary", rule: "", src: "трудармия", wrong: "еңбек армиясы", right: "еңбек әскері", decision: { verdict: "accepted", at: "t" } }, component: "glossary" });
    const b = finding({ id: "7c0ffee0-bbbb-4000-8000-000000000002" });
    const c = finding({ id: "7c0ffee1-cccc-4000-8000-000000000003", fix: { kind: "none", rule: "", src: "", wrong: "", right: "", decision: { verdict: "second", at: "t" } } });
    const all = [a, b, c];
    expect(selectForProposal(all).findings.map((f) => f.id)).toEqual([a.id]);
    expect(selectForProposal(all).notes.join(" ")).toMatch(/без решения «Принять».*: 2/);
    expect(selectForProposal(all, { ids: ["02B77515", "deadbeef"] }).findings.map((f) => f.id)).toEqual([a.id]);
    expect(selectForProposal(all, { ids: ["deadbeef"] }).notes.join(" ")).toMatch(/не нашли находки: deadbeef/);
    const st = selectForProposal(all, { selftest: true });
    expect(st.findings.map((f) => f.id)).toEqual([b.id, c.id]);
  });

  it("#424: meaning термина глоссария — значение слова, а не текст находки", () => {
    const fix = { kind: "glossary" as const, rule: "", src: "трудармия", wrong: "еңбек армиясы", right: "еңбек әскері" };
    expect(glossaryMeaning(fix)).toBe("трудармия");
    const ts = `export const KZ_GLOSSARY = [\n${KZ_GLOSSARY_MARKER}\n];`;
    const r = addKzTerm(ts, { id: uuid(11), fix, summary: "«Трудармия» переведена калькой «еңбек армиясы» — нужно «еңбек әскері»." });
    expect(r.added).toBe(true);
    expect(r.text).toContain('meaning: "трудармия"');
    expect(r.text).toContain('section: "soviet"');
    expect(r.text).not.toContain("калькой");
  });

  it("реалии: «совхоз → ауыл» — карточка с предупреждением (совхоз ≠ аул), глоссарий — только решением человека", () => {
    const f = finding({
      id: uuid(12),
      fix: { kind: "prompt_rule", rule: "", src: "совхоз", wrong: "совхозда", right: "ауылда" },
      evidence: [{ kind: "term", before: "совхозда", after: "ауылда", note: "причина носителя: реалия · абзац 1", item_id: uuid(1), link_id: uuid(2), feedback_id: null, reviewer: "Д.", reviewed_at: "t" }],
    });
    expect(realiaWarning(f)).toMatch(/совхоз/);
    const card = findingCard(f);
    expect(card).toMatchObject({ before: "совхозда", after: "ауылда", reason: "реалия", human: true });
    expect(realiaWarning(finding({ id: uuid(13), fix: { kind: "prompt_rule", rule: "", src: "", wrong: "қарағыстарым", right: "балаларым" } }))).toBeNull();
  });
});

describe("#465 банк: проверка до показа носителю", () => {
  const live = (n: number) => Array.from({ length: n }, (_, i) => (i % 9 === 8 ? "мы." : "слово")).join(" ");

  it("длина 100–250 слов, служебные слова («меня в данных не записали»), противоречия дат и возраста, канцелярит", () => {
    expect(checkBankText(live(120))).toEqual([]);
    expect(checkBankText(live(60)).map((x) => x.code)).toContain("length");
    expect(checkBankText(live(300)).map((x) => x.code)).toContain("length");
    expect(checkBankText(`${live(110)} А меня в данных не записали.`).map((x) => x.code)).toContain("service");
    expect(checkBankText(`${live(110)} Я родилась в 1949 году. Потом, в 1960 году, мне было пять лет.`).map((x) => x.code)).toContain("age");
    expect(checkBankText(`${live(110)} Я родился в 1938 году. Мама говорила, что я родился в 1941.`).map((x) => x.code)).toContain("dates");
    expect(checkBankText(`${live(110)} Отец осуществлял трудовую деятельность в совхозе.`).map((x) => x.code)).toContain("speech");
    // годы предков — норма
    expect(checkBankText(`${live(110)} Ата погиб в 1943 году, я его не видела.`, { birthYear: 1949 }).map((x) => x.code)).not.toContain("dates");
    expect(birthYearOf("- Родилась: 1949, Үштөбе")).toBe(1949);
  });

  it("тексты из ответов тестовых личностей #425: 100–250 слов, без брака, по парам; сид без повторов", () => {
    const md = readFileSync(path.join(process.cwd(), "eval", "personas", "saule.md"), "utf8");
    const texts = evalTextsOf("saule", md);
    expect(texts.length).toBeGreaterThan(3);
    for (const t of texts) {
      const n = t.text.split(/\s+/).length;
      expect(n).toBeGreaterThanOrEqual(100);
      expect(n).toBeLessThanOrEqual(250);
      expect(checkBankText(t.text, { birthYear: 1949 })).toEqual([]);
    }
    expect(texts[0]!.focus_terms).toEqual(expect.arrayContaining(["апа"]));
    const files = evalSeedFiles();
    expect(files.map((f) => f.pair).sort()).toEqual(["ru-kk", "ru-ko"]);
    const rows = seedRows([...files, ...files]);
    expect(new Set(rows.texts.map((t) => t.id)).size).toBe(rows.texts.length);
  });
});

describe("#465 подсказки семьи и риски", () => {
  it("«Семья и словарь» → апа = мама в этой семье (не общее «бабушка»), інім = младший брат", () => {
    const md = readFileSync(path.join(process.cwd(), "eval", "personas", "saule.md"), "utf8");
    const dict = new Map(familyDictionary(md));
    expect(dict.get("апа")).toBe("мама — в этой семье");
    expect(dict.get("көке")).toBe("отец — в этой семье");
    expect(dict.get("әже")).toBe("бабушка по папе — в этой семье");
    expect(dict.get("інім")).toBe("младший брат — в этой семье");
    const t = withFamilyHints([{ term: "Апам", hint: "мама / старшая (по региону)" }, { term: "колхоз", hint: "колхоз" }], [...dict]);
    expect(t[0]!.hint).toBe("мама — в этой семье");
    expect(t[1]!.hint).toBe("колхоз");
  });

  it("риски пары: как перевела модель в открытых находках + правила проверки", () => {
    const r = new Map(riskTerms([{ fix: { wrong: "қарағыстарым", right: "балаларым" } }, { fix: { wrong: "очень длинная фраза из пяти слов тут" } }], [{ wrong: "әжеміз", right: "апам" }]));
    expect(r.get("қарағыстарым")).toMatch(/балаларым/);
    expect(r.get("әжеміз")).toMatch(/апам/);
    expect(r.size).toBe(2);
  });
});

describe("#465 «Что сделать сейчас»", () => {
  it("пресет: без брака, разные личности, реже выдававшиеся — первыми", () => {
    const m = (id: string, persona: string, o: Partial<{ defect: string; shown: number; words: number }> = {}) => ({ id, origin: "quality", persona, words: 120, ...o });
    const out = pickPreset([m("a", "saule", { shown: 2 }), m("b", "saule"), m("c", "nikolai"), m("d", "oksana", { defect: "даты" }), m("e", "lyudmila")], 3);
    expect(out.map((x) => x.id)).toEqual(["b", "c", "e"]);
  });

  it("WhatsApp: приглашение со ссылкой, напоминание без неё", () => {
    const inv = whatsappInvite({ url: "https://x/review/abc", lang: "kk", minutes: 10, texts: 5 });
    expect(inv).toContain("https://x/review/abc");
    expect(inv).toContain("казахский");
    expect(whatsappReminder({ done: 2, total: 5, minutesLeft: 6 })).toMatch(/2 из 5 — осталось 3/);
    expect(whatsappReminder({ done: 5, total: 5, minutesLeft: 0 })).toMatch(/Спасибо/);
  });

  it("«Непонятен оригинал» → карточка банка; решённые (kept) — нет", () => {
    const base = { link: { id: uuid(20), reviewer_label: "Д.", pair: "ru-kk" }, item: { id: uuid(21), title: "Т", source_text: "Первый.\n\nВторой абзац.", item_ref: uuid(22), persona: "quality:saule" } };
    const cards = bankCards([{ ...base, feedback: [{ id: "x", paragraph: 1, terms: { $: { orig: true } }, comment: "даты", updated_at: "t" }] }]);
    expect(cards).toHaveLength(1);
    expect(cards[0]).toMatchObject({ paragraphs: [2], excerpt: "Второй абзац.", persona: "saule", comment: "даты" });
    expect(bankCards([{ ...base, feedback: [{ id: "x", paragraph: -1, terms: { $: { skip: "orig_unclear", kept: true } }, comment: null, updated_at: "t" }] }])).toEqual([]);
  });
});
