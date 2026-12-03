// #677 C.5 (флаг multi_topic, вторая очередь): секунды перенесённого куска в исходном аудио — без базы и ИИ.
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { partLength } from "@/components/chapter/VoicePlayer";
import { pieceParts } from "@/lib/book/chapters-db";
import { audioMimeOf, pieceSeconds, type TimedWord } from "./align";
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
