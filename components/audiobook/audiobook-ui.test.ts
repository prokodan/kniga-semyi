// А3 (#1552): чистая логика экранов аудиокниги — порядок дорожек, плитка на главной, место прослушивания, скорость, строка
// статуса «собирается N из M глав» (без вечного «загрузка»).
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh() {} }) }));

import { hubState, orderTracks, purchased } from "./order";
import { clock, lastListened, listenedAt, nextRate, packPosition, nextReady, parsePosition, parseRate, posKey, prevReady, startAt } from "./player-state";
import { createElement as h } from "react";
import { AudiobookPlayer } from "./AudiobookPlayer";
import { statusLine, type ProgressLabels } from "./AudiobookProgress";
import type { PlayerChapter, ProgressRow } from "./types";

const ch = (n: number, done = true, durationSec: number | null = 600): PlayerChapter => ({ n, title: `Глава ${n}`, durationSec, done, src: done ? `https://x/${n}.m4a` : null });

describe("порядок и плитка", () => {
  const rows = [
    { id: "a-en", track: "A" as const, lang: "en", status: "ready" as const },
    { id: "a-ru", track: "A" as const, lang: "ru", status: "awaiting_confirm" as const },
    { id: "b", track: "B" as const, lang: "ru", status: "building" as const },
    { id: "pay", track: "A" as const, lang: "kk", status: "awaiting_payment" as const },
  ];
  it("B первой, A — по порядку языков книги; не оплаченные экран не показывает", () => {
    expect(orderTracks(rows.filter(purchased), ["ru", "en", "kk"]).map((r) => r.id)).toEqual(["b", "a-ru", "a-en"]);
  });
  it("плитка: готово → проверка → собирается; без оплаты — нет плитки", () => {
    expect(hubState(rows)).toBe("ready");
    expect(hubState(rows.filter((r) => r.status !== "ready"))).toBe("confirm");
    expect(hubState([rows[2]!])).toBe("wait");
    expect(hubState([rows[3]!])).toBeNull();
    expect(hubState([])).toBeNull();
  });
});

describe("плеер", () => {
  it("место: мусор — null, корректное — как есть", () => {
    expect(parsePosition(null)).toBeNull();
    expect(parsePosition("{")).toBeNull();
    expect(parsePosition(JSON.stringify({ n: 0, t: 3 }))).toBeNull();
    expect(parsePosition(JSON.stringify({ n: 2, t: -1 }))).toBeNull();
    expect(parsePosition(JSON.stringify({ n: 2, t: 41.5 }))).toEqual({ n: 2, t: 41.5 });
    expect(posKey("id")).toBe("ab-pos:id");
  });
  it("продолжение с места; глава дослушана — следующая; не готова — первая готовая", () => {
    const list = [ch(1), ch(2), ch(3, false), ch(4)];
    expect(startAt(list, null)).toEqual({ n: 1, t: 0 });
    expect(startAt(list, { n: 2, t: 120 })).toEqual({ n: 2, t: 120 });
    expect(startAt(list, { n: 2, t: 598 })).toEqual({ n: 4, t: 0 });
    expect(startAt(list, { n: 4, t: 599 })).toEqual({ n: 4, t: 0 });
    expect(startAt(list, { n: 3, t: 10 })).toEqual({ n: 1, t: 0 });
    expect(startAt([ch(1, false)], null)).toBeNull();
  });
  it("следующая / предыдущая — через неготовые главы", () => {
    const list = [ch(1), ch(2, false), ch(3)];
    expect(nextReady(list, 1)?.n).toBe(3);
    expect(nextReady(list, 3)).toBeNull();
    expect(prevReady(list, 3)?.n).toBe(1);
    expect(prevReady(list, 1)).toBeNull();
  });
  it("скорость 1× ↔ 1,25×; мусор — 1×", () => {
    expect(parseRate("1.25")).toBe(1.25);
    expect(parseRate("2")).toBe(1);
    expect(parseRate(null)).toBe(1);
    expect(nextRate(1)).toBe(1.25);
    expect(nextRate(1.25)).toBe(1);
  });
  it("время", () => {
    expect(clock(42)).toBe("0:42");
    expect(clock(725)).toBe("12:05");
    expect(clock(3727)).toBe("1:02:07");
    expect(clock(null)).toBe("0:00");
  });
});

describe("строка статуса", () => {
  const l = {
    awaiting_payment: "ждёт оплаты",
    awaiting_confirm: "ждёт проверки",
    queued: "в очереди",
    building: "собирается: {done} из {total} глав",
    buildingStart: "начинаем собирать",
    ready: "готово",
    failed: "не получилось",
  } as unknown as ProgressLabels;
  const row = (status: ProgressRow["status"], done = 0, total = 0): ProgressRow => ({ id: "x", track: "B", lang: "ru", status, chaptersDone: done, chaptersTotal: total });
  it("N из M — когда глав известно сколько; иначе «начинаем»", () => {
    expect(statusLine(row("building", 3, 8), l)).toBe("собирается: 3 из 8 глав");
    expect(statusLine(row("building"), l)).toBe("начинаем собирать");
    expect(statusLine(row("building", 0, 8), l), "#1981: готовых глав ещё нет").toBe("начинаем собирать");
    expect(statusLine(row("queued"), l)).toBe("в очереди");
    expect(statusLine(row("ready", 8, 8), l)).toBe("готово");
  });
});

describe("#1971: плеер возвращает к дорожке, которую слушали последней", () => {
  const tracks = [{ id: "b" }, { id: "a-ru" }, { id: "a-ko" }];
  const phone = (m: Record<string, string>) => (key: string) => m[key] ?? null;

  it("место пишется со временем и читается как раньше", () => {
    const raw = packPosition({ n: 3, t: 41.7 }, 1000);
    expect(parsePosition(raw)).toEqual({ n: 3, t: 41 });
    expect(listenedAt(raw)).toBe(1000);
    expect(listenedAt('{"n":3,"t":41}')).toBe(0);
    expect(listenedAt("мусор")).toBeNull();
    expect(listenedAt(null)).toBeNull();
  });
  it("последняя по времени, а не первая в списке", () => {
    const get = phone({ [posKey("b")]: packPosition({ n: 1, t: 9 }, 100), [posKey("a-ko")]: packPosition({ n: 2, t: 9 }, 300), [posKey("a-ru")]: packPosition({ n: 1, t: 9 }, 200) });
    expect(lastListened(tracks, get)?.id).toBe("a-ko");
  });
  it("старое место без времени — тоже место, но свежее важнее; нигде не слушали — null", () => {
    expect(lastListened(tracks, phone({ [posKey("a-ru")]: '{"n":2,"t":30}' }))?.id).toBe("a-ru");
    expect(lastListened(tracks, phone({ [posKey("b")]: '{"n":2,"t":30}', [posKey("a-ko")]: packPosition({ n: 1, t: 0 }, 5) }))?.id).toBe("a-ko");
    expect(lastListened(tracks, phone({}))).toBeNull();
  });
  it("без памяти телефона (сервер) — первая дорожка, как раньше", () => {
    const labels = new Proxy({}, { get: (_t, k) => (typeof k === "string" ? k : undefined) }) as never;
    const track = (id: string, kind: "A" | "B", lang: string) => ({ id, track: kind, lang, langName: lang, chapters: [ch(1)] });
    const html = renderToStaticMarkup(h(AudiobookPlayer, { tracks: [track("b", "B", "ru"), track("a", "A", "ko")] as never, labels }));
    expect(html).toMatch(/aria-selected="true"[^>]*data-testid="ab-kind-B"/);
    expect(html).not.toContain("ab-resume");
  });
});
