// Ф2 (флаг accounts_v1): вёрстка историй в главе — выноска-цитата и карточки «лесенки»; рендер главы и разворота рассказа.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ChapterText } from "@/components/book/ChapterText";
import { Spread } from "@/components/chapter/Spread";
import type { ChapterPiece, ChapterText as Text } from "./chapters";
import { chapterCards, isShortText, pullQuote, repeatsFirstSentence, sentencesOf, wordCount } from "./layout";

const LONG =
  "В школу я ходил за пять километров. Тетрадь у нас с братом была одна на двоих: он писал с одной стороны, я — с другой. " +
  "Чернила делали из сажи. По-русски я сначала не говорил совсем, учительница оставалась со мной после уроков.";
const SHORT = "Мама пекла хлеб по субботам.";

describe("короткая история", () => {
  it("меньше двух предложений или меньше 25 слов — короткая", () => {
    expect(isShortText(SHORT)).toBe(true);
    expect(isShortText("Одно длинное предложение " + "слово ".repeat(40) + "конец.")).toBe(true);
    expect(isShortText("Раз. Два. Три.")).toBe(true);
    expect(isShortText(LONG)).toBe(false);
    expect(isShortText(null)).toBe(true);
  });

  it("предложения и слова считаются без знаков и пустого", () => {
    expect(sentencesOf("Первое. «Второе!» — сказала. Третье…")).toHaveLength(3);
    expect(wordCount("Слово — слово, «слово».")).toBe(3);
  });
});

describe("выноска-цитата", () => {
  it("у короткой истории выноски нет", () => {
    expect(pullQuote(SHORT, SHORT)).toBeNull();
    expect(pullQuote("Мама пекла хлеб", SHORT)).toBeNull();
  });

  it("никогда не повторяет первое предложение текста — целиком или его начало", () => {
    expect(pullQuote("В школу я ходил за пять километров.", LONG)).toBeNull();
    expect(pullQuote("«В школу я ходил за пять километров»", LONG)).toBeNull();
    expect(pullQuote("В школу я ходил", LONG)).toBeNull();
    expect(repeatsFirstSentence("в школу Я ходил за пять километров", LONG)).toBe(true);
  });

  it("цитата из середины длинной истории остаётся, кавычки по краям сняты", () => {
    expect(pullQuote("«Чернила делали из сажи.»", LONG)).toBe("Чернила делали из сажи.");
  });

  it("пустая цитата — null", () => {
    expect(pullQuote("  ", LONG)).toBeNull();
    expect(pullQuote(null, LONG)).toBeNull();
  });
});

const para = (text: string): ChapterPiece => ({ kind: "para", text });
const cap = (text: string): ChapterPiece => ({ kind: "caption", text });

describe("карточки «лесенки»", () => {
  it("каждый подзаголовок — своя карточка; вступление без подзаголовка — первой", () => {
    const cards = chapterCards([para("Связка с прошлой главой."), cap("Мама"), para(LONG), cap("Отец"), para(LONG)]);
    expect(cards.map((c) => c.caption)).toEqual([null, "Мама", "Отец"]);
    expect(cards.every((c) => c.merged === 1)).toBe(true);
  });

  it("подряд короткие истории одной темы — одна карточка, подзаголовок один раз", () => {
    const cards = chapterCards([cap("Мама"), para(SHORT), cap("мама"), para("Пела нам по-корейски."), cap("Мама!"), para("Звала всех к столу.")]);
    expect(cards).toHaveLength(1);
    expect(cards[0]!.caption).toBe("Мама");
    expect(cards[0]!.merged).toBe(3);
    expect(cards[0]!.pieces.map((p) => (p.kind === "para" ? p.text : ""))).toEqual([SHORT, "Пела нам по-корейски.", "Звала всех к столу."]);
  });

  it("длинная история, другая тема или пустая карточка не склеиваются", () => {
    expect(chapterCards([cap("Мама"), para(SHORT), cap("Мама"), para(LONG)])).toHaveLength(2);
    expect(chapterCards([cap("Мама"), para(SHORT), cap("Отец"), para(SHORT)])).toHaveLength(2);
    expect(chapterCards([cap("Мама"), cap("Отец"), para(SHORT)]).map((c) => c.caption)).toEqual(["Отец"]);
  });
});

const chapter = (over: Partial<Text> = {}): Text => ({ lang: "ru", title: null, epigraph: null, pieces: [para(LONG)], ...over });
const render = (texts: Text[], cards: boolean) => renderToStaticMarkup(createElement(ChapterText, { texts, cards }));

describe("рендер главы (ChapterText)", () => {
  it("с вёрсткой Ф2: выноска, повторяющая первое предложение, не рисуется", () => {
    const html = render([chapter({ epigraph: "В школу я ходил за пять километров." })], true);
    expect(html).not.toContain("<blockquote");
  });

  it("с вёрсткой Ф2: короткая глава — без выноски; длинная — с выноской из середины", () => {
    expect(render([chapter({ epigraph: SHORT, pieces: [para(SHORT)] })], true)).not.toContain("<blockquote");
    const html = render([chapter({ epigraph: "Чернила делали из сажи." })], true);
    expect(html).toContain("<blockquote");
    expect(html).toContain("Чернила делали из сажи.");
  });

  it("с вёрсткой Ф2: короткие истории одной темы — одна карточка", () => {
    const html = render([chapter({ pieces: [cap("Мама"), para(SHORT), cap("Мама"), para("Пела нам по-корейски."), cap("Отец"), para(LONG)] })], true);
    expect(html.match(/data-testid="chapter-card"/g)).toHaveLength(2);
    expect(html.match(/<h3/g)).toHaveLength(2);
    expect(html).toContain('data-merged="2"');
  });

  it("без флага — как было: выноска как есть, подзаголовки подряд, карточек нет", () => {
    const html = render([chapter({ epigraph: "В школу я ходил за пять километров.", pieces: [cap("Мама"), para(SHORT), cap("Мама"), para(SHORT)] })], false);
    expect(html).toContain("<blockquote");
    expect(html).not.toContain("chapter-card");
    expect(html.match(/<h3/g)).toHaveLength(2);
  });
});

describe("рендер разворота рассказа (Spread): выноску решает страница", () => {
  const empty = { block: null, title: null, quote: null, text: null };
  it("выноска null — блока цитаты нет; цитата есть — есть", () => {
    const without = renderToStaticMarkup(createElement(Spread, { ru: { block: null, title: "Хлеб", quote: pullQuote(SHORT, SHORT), text: SHORT }, ko: empty }));
    expect(without).not.toContain("<blockquote");
    const withQuote = renderToStaticMarkup(createElement(Spread, { ru: { block: null, title: "Школа", quote: pullQuote("Чернила делали из сажи.", LONG), text: LONG }, ko: empty }));
    expect(withQuote).toContain("<blockquote");
  });
});

describe("перевод: «короткая» — по русскому оригиналу", () => {
  it("короткий перевод длинной истории выноску сохраняет; короткий оригинал убирает её и в переводе", () => {
    expect(pullQuote("콩나물은 할머니가 길렀다.", "학교까지 오 킬로미터를 걸었다. 콩나물은 할머니가 길렀다.", LONG)).toBe("콩나물은 할머니가 길렀다.");
    expect(pullQuote("콩나물은 할머니가 길렀다.", "학교까지 오 킬로미터를 걸었다. 콩나물은 할머니가 길렀다.", SHORT)).toBeNull();
  });

  it("ChapterText: выноска перевода решается по русскому тексту главы", () => {
    const ko: Text = { lang: "ko", title: null, epigraph: "콩나물은 할머니가 길렀다.", pieces: [para("학교까지 걸었다. 콩나물은 할머니가 길렀다.")] };
    const html = render([chapter({ epigraph: "Чернила делали из сажи." }), ko], true);
    expect(html.match(/<blockquote/g)).toHaveLength(2);
  });
});
