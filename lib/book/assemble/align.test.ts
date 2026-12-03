// #677 C.5 (флаг multi_topic, вторая очередь): секунды перенесённого куска в исходном аудио — без базы и ИИ.
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { partLength } from "@/components/chapter/VoicePlayer";
import { pieceParts } from "@/lib/book/chapters-db";
import { audioMimeOf, partSeconds, partStarts, pieceSeconds, spanParts, type TimedWord } from "./align";
import { KIM_YOUTH } from "./multi-topic.fixture";

/** Слова «другой расшифровки» того же аудио: по 0,5 с на слово, с паузой 2 с перед словом №k (если задано). */
function timed(text: string, o: { drop?: RegExp; pauseBefore?: number } = {}): TimedWord[] {
  const words = (text.match(/[\p{L}\p{N}]+/gu) ?? []).filter((w) => !o.drop?.test(w));
  let t = 0.2;
  return words.map((word, k) => {
    if (k === o.pauseBefore) t += 2;
    const w = { word: k % 7 === 3 ? word.toLowerCase() : word, start: t, end: t + 0.42 };
    t += 0.5;
    return w;
  });
}

const A = KIM_YOUTH.transcript;
const span = { from: A.indexOf("В шестьдесят втором"), to: A.indexOf(" А в шестьдесят третьем") };

describe("секунды куска по словам с метками", () => {
  it("кусок о работе агрономом: начало и конец — по своим словам, с запасом по краям", () => {
    const words = timed(A);
    const first = words.findIndex((w) => w.word === "В" && words[words.indexOf(w) + 1]?.word === "шестьдесят");
    const last = words.findIndex((w) => w.word === "утонул");
    expect(pieceSeconds(A, span, words)).toEqual({ startSec: Math.round((words[first]!.start - 0.15) * 100) / 100, endSec: Math.round((words[last]!.end + 0.35) * 100) / 100 });
  });

  it("слова меток не совпадают дословно (нет «А», регистр, пауза) — кусок всё равно находится", () => {
    const words = timed(A, { drop: /^(Ну|значит)$/, pauseBefore: 30 });
    const s = pieceSeconds(A, span, words)!;
    expect(s.endSec - s.startSec).toBeGreaterThan(5);
    expect(s.startSec).toBeGreaterThan(0);
  });

  it("не нашли — секунд нет (плеер играет весь рассказ)", () => {
    expect(pieceSeconds(A, span, [])).toBeNull();
    expect(pieceSeconds(A, span, timed("Совсем другая запись про огород и картошку, ничего общего."))).toBeNull();
    expect(pieceSeconds(A, { from: 0, to: 0 }, timed(A))).toBeNull();
  });

  it("тип аудио — из ответа хранилища или по расширению", () => {
    expect(audioMimeOf("audio/webm;codecs=opus", "f/s/a.webm")).toBe("audio/webm");
    expect(audioMimeOf("", "f/s/a.m4a")).toBe("audio/mp4");
    expect(audioMimeOf(null, "f/s/a.bin")).toBe("audio/webm");
  });
});

describe("плеер главы: кусок записи", () => {
  it("длина части: у куска — от startSec до endSec, у записи — как была", () => {
    expect(partLength({ src: "a", durationSec: 120, startSec: 30.5, endSec: 41 })).toBe(10.5);
    expect(partLength({ src: "a", durationSec: 120 })).toBe(120);
    expect(partLength({ src: "a", durationSec: null })).toBe(0);
  });

  it("части куска: все секунды есть — куски записей; хоть одной нет — null (весь рассказ)", () => {
    const sec = [
      { index: 0, audio: "f/s/a.webm", startSec: 30.5, endSec: 41 },
      { index: 1, audio: "f/s/b.webm", startSec: 0, endSec: 12.2 },
    ];
    expect(pieceParts(sec, ["https://x/a", "https://x/b"])).toEqual([
      { src: "https://x/a", durationSec: 10.5, startSec: 30.5, endSec: 41 },
      { src: "https://x/b", durationSec: 12.2, startSec: 0, endSec: 12.2 },
    ]);
    expect(pieceParts([sec[0]!, null], ["https://x/a", null])).toBeNull();
    expect(pieceParts(sec, ["https://x/a", null])).toBeNull();
    expect(pieceParts(undefined, [])).toBeNull();
  });
});

// #691 (флаг long_record): запись длиннее 5:00 — несколько файлов; секунды куска — с учётом номера части.
describe("#691: секунды куска в записи частями", () => {
  // расшифровки частей — «как услышано»: без сверки со словарём (Тэн вместо Тен), стык — посреди рассказа
  const P0 = "Школа в Уштобе, по-русски, корейский только дома. Физрук Иван Семёнович — волейбол. Отец сказал: «Рис — наш хлеб», — и я в сельхозинститут в Алма-Ату, в пятьдесят восьмом.";
  const P1 = "В шестьдесят втором агрономом в совхоз, первый день в сапогах на чеке утонул. А в шестьдесят третьем на танцах в клубе увидел Галю Тэн, учительницу…";
  const at = (part: string) => timed(part);
  const dur = [300, 21.5];

  it("начала частей в ответе — по первым словам расшифровки части; не нашлись — по доле длины", () => {
    expect(partStarts(A, [P0, P1])).toEqual([0, A.indexOf("В шестьдесят втором")]);
    expect(partStarts(A, [A])).toEqual([0]);
    const guess = partStarts(A, [P0, "совсем другие слова"])[1]!;
    expect(guess).toBeGreaterThan(A.indexOf("сельхозинститут"));
    expect(guess).toBeLessThanOrEqual(A.length);
  });

  it("кусок во второй части — секунды от начала ЕЁ файла, а не всей записи", () => {
    const slices = spanParts(A, span, [P0, P1]);
    expect(slices.map((x) => [x.part, x.head, x.tail])).toEqual([[1, true, true]]);
    const words = at(P1);
    const last = words.findIndex((w) => w.word === "утонул");
    expect(partSeconds(slices, (i) => (i === 1 ? words : []), (i) => dur[i]!)).toEqual([{ part: 1, startSec: Math.round((words[0]!.start - 0.15) * 100) / 100, endSec: Math.round((words[last]!.end + 0.35) * 100) / 100 }]);
  });

  it("кусок через стык частей — конец первой части и начало второй, подряд", () => {
    const wide = { from: A.indexOf("Отец сказал"), to: A.indexOf(" А в шестьдесят третьем") };
    const slices = spanParts(A, wide, [P0, P1]);
    expect(slices.map((x) => [x.part, x.head, x.tail])).toEqual([[0, true, false], [1, false, true]]);
    const w0 = at(P0);
    const w1 = at(P1);
    const got = partSeconds(slices, (i) => (i === 0 ? w0 : w1), (i) => dur[i]!)!;
    expect(got).toHaveLength(2);
    expect(got[0]).toEqual({ part: 0, startSec: Math.round((w0.find((w) => w.word === "Отец")!.start - 0.15) * 100) / 100, endSec: 300 });
    expect(got[1]).toMatchObject({ part: 1, startSec: 0 });
    expect(got[1]!.endSec).toBeCloseTo(w1.find((w) => w.word === "утонул")!.end + 0.35, 2);
    // длительность части неизвестна — до последнего слова её меток
    expect(partSeconds(slices, (i) => (i === 0 ? w0 : w1), () => null)![0]!.endSec).toBeCloseTo(w0[w0.length - 1]!.end + 0.35, 2);
  });

  it("край не нашёлся в своей части — секунд нет (плеер играет весь рассказ)", () => {
    const slices = spanParts(A, span, [P0, P1]);
    expect(partSeconds(slices, () => [], (i) => dur[i]!)).toBeNull();
    expect(partSeconds(slices, () => at("Совсем другая запись про огород и картошку."), (i) => dur[i]!)).toBeNull();
    expect(partSeconds([], () => [], () => null)).toBeNull();
  });
});
