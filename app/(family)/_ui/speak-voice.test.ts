// #572 (флаг question_voice): озвучка вопроса файлами хорошего голоса. Решение 02.12: голос браузера — только запасной.
// Вопрос из библиотеки — ждём файл (без запасного голоса, кроме поломки сети); живой синтез — до 4 с, потом браузер;
// пока готовится — status "preparing"; файлы играют из памяти (blob); замер — /api/voice/metric. Браузер — заглушки.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type Speak = typeof import("./speak");
type Silence = typeof import("@/components/recorder/silence");

const g = globalThis as unknown as Record<string, unknown>;

/** Audio как в iPhone Safari: без allow — NotAllowedError; «играет» 100 мс. */
class FakeAudio {
  static allow = false;
  static plays: string[] = [];
  static last: FakeAudio | null = null;
  src = "";
  paused = true;
  ended = false;
  preload = "";
  onplaying: (() => void) | null = null;
  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  onpause: (() => void) | null = null;
  private t: ReturnType<typeof setTimeout> | null = null;
  constructor() {
    FakeAudio.last = this;
  }
  setAttribute() {}
  play(): Promise<void> {
    if (!FakeAudio.allow) return Promise.reject(new DOMException("нет жеста", "NotAllowedError"));
    if (this.t) clearTimeout(this.t);
    this.paused = false;
    this.ended = false;
    if (!this.src.startsWith("data:")) FakeAudio.plays.push(this.src);
    setTimeout(() => !this.paused && this.onplaying?.(), 10);
    this.t = setTimeout(() => {
      if (this.paused) return;
      this.paused = true;
      this.ended = true;
      this.onended?.();
    }, 100);
    return Promise.resolve();
  }
  pause() {
    if (this.paused) return;
    this.paused = true;
    if (this.t) clearTimeout(this.t);
    this.onpause?.();
  }
}

function fakeSynth() {
  return {
    speaking: false,
    pending: false,
    paused: false,
    spoken: [] as string[],
    getVoices: () => [],
    cancel() {
      this.speaking = false;
    },
    resume() {},
    speak(u: { text: string; onstart?: () => void }) {
      this.spoken.push(u.text);
      this.speaking = true;
      setTimeout(() => u.onstart?.(), 10);
    },
  };
}

type Part = { kind: "library" | "live"; text: string; url: string | null; failed?: boolean };

let speak: Speak;
let silence: Silence;
let synth: ReturnType<typeof fakeSynth>;
let fetchMock: ReturnType<typeof vi.fn>;
/** Ответ /api/voice/speak на n-й запрос (с 0) */
let speakReply: (n: number) => Part[] | null;
let speakDelay = 20;
let fileOk = true;
let speakCalls = 0;
let metrics: Record<string, unknown>[] = [];
let upcoming: { text: string; url: string }[] = [];

const BRIDGE = "Спасибо, рассказ сохранён. Давайте дальше.";
const Q = "Где вы родились? Где тогда жила ваша семья?";
const TEXT = `${BRIDGE} ${Q}`;
const LIB = (t: string, n: string): Part => ({ kind: "library", text: t, url: `https://x.supabase.co/storage/v1/object/public/voice-public/clips/${n}.mp3` });

beforeEach(async () => {
  vi.useFakeTimers();
  vi.resetModules();
  FakeAudio.allow = false;
  FakeAudio.plays = [];
  speakCalls = 0;
  speakDelay = 20;
  fileOk = true;
  metrics = [];
  upcoming = [];
  speakReply = () => [LIB(BRIDGE, "a"), LIB(Q, "b")];
  synth = fakeSynth();
  g.window = { speechSynthesis: synth, Audio: FakeAudio };
  g.Audio = FakeAudio;
  g.document = { addEventListener() {}, removeEventListener() {} };
  g.SpeechSynthesisUtterance = class {
    lang = "";
    rate = 1;
    voice: unknown;
    onstart: unknown;
    onend: unknown;
    onerror: unknown;
    constructor(public text: string) {}
  };
  fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    const wait = (ms: number) =>
      new Promise<void>((res, rej) => {
        const t = setTimeout(res, ms);
        init?.signal?.addEventListener("abort", () => {
          clearTimeout(t);
          rej(new DOMException("aborted", "AbortError"));
        });
      });
    if (url === "/api/voice/speak") {
      const n = speakCalls++;
      await wait(speakDelay);
      const parts = speakReply(n);
      return new Response(JSON.stringify({ parts: parts ?? [], urls: null }), { status: 200 });
    }
    if (url.startsWith("/api/voice/upcoming")) return new Response(JSON.stringify({ items: upcoming }), { status: 200 });
    if (url === "/api/voice/metric") {
      metrics.push(JSON.parse(String(init?.body)));
      return new Response("{}", { status: 200 });
    }
    await wait(30); // скачивание файла
    return fileOk ? new Response(new Uint8Array([1, 2, 3]), { status: 200 }) : new Response("нет", { status: 500 });
  });
  vi.stubGlobal("fetch", fetchMock);
  speak = await import("./speak");
  silence = await import("@/components/recorder/silence");
  speak.setQuestionVoice("t".repeat(64));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  for (const k of ["window", "Audio", "document", "SpeechSynthesisUtterance"]) delete g[k];
});

const fileFetches = () => fetchMock.mock.calls.filter((c) => String(c[0]).startsWith("https://")).length;

describe("#572 хороший голос: библиотека", () => {
  it("мостик + вопрос из библиотеки: «голос готовится» → файлы из памяти по порядку, браузер молчит; замер synth", async () => {
    FakeAudio.allow = true;
    speak.speak(TEXT, { auto: true });
    expect(speak.getSpeechState()).toEqual({ status: "preparing", text: TEXT });
    await vi.advanceTimersByTimeAsync(100);
    expect(speak.getSpeechState().status).toBe("speaking");
    await vi.advanceTimersByTimeAsync(400);
    expect(FakeAudio.plays).toHaveLength(2);
    expect(FakeAudio.plays.every((s) => s.startsWith("blob:"))).toBe(true);
    expect(fileFetches()).toBe(2);
    expect(synth.spoken).toEqual([]);
    expect(speak.getSpeechState()).toEqual({ status: "idle", text: TEXT });
    expect(metrics).toEqual([expect.objectContaining({ outcome: "synth", kind: "library", token: "t".repeat(64) })]);
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect((init.headers as Record<string, string>)["x-family-token"]).toBe("t".repeat(64));
  });

  it("предзагрузка: весь вопрос из уже скачанных кусков — без запроса к серверу и без сети в момент вопроса", async () => {
    upcoming = [
      { text: BRIDGE, url: LIB(BRIDGE, "a").url! },
      { text: Q, url: LIB(Q, "b").url! },
    ];
    const pre = speak.preloadVoice("t".repeat(64), "11111111-1111-4111-8111-111111111111");
    await vi.advanceTimersByTimeAsync(200);
    expect(await pre).toBe(2);
    expect(fileFetches()).toBe(2);
    FakeAudio.allow = true;
    speak.speak(TEXT, { auto: true });
    await vi.advanceTimersByTimeAsync(400);
    expect(speakCalls).toBe(0);
    expect(fileFetches()).toBe(2); // из памяти
    expect(FakeAudio.plays).toHaveLength(2);
  });

  it("медленная сеть: библиотека — ждём файл дольше 4 с, голоса браузера нет", async () => {
    speakDelay = 6000;
    FakeAudio.allow = true;
    speak.speak(TEXT, { auto: true });
    await vi.advanceTimersByTimeAsync(5000);
    expect(speak.getSpeechState().status).toBe("preparing");
    expect(synth.spoken).toEqual([]);
    await vi.advanceTimersByTimeAsync(1500);
    expect(FakeAudio.plays).toHaveLength(2);
    expect(synth.spoken).toEqual([]);
  });

  it("файл не скачался (поломка) — голос браузера, замер browser / network", async () => {
    fileOk = false;
    speak.speak(TEXT, { auto: true });
    await vi.advanceTimersByTimeAsync(200);
    expect(synth.spoken).toEqual([TEXT]);
    expect(metrics).toEqual([expect.objectContaining({ outcome: "browser", reason: "network" })]);
  });

  it("iPhone без жеста: NotAllowedError → «▶ Прослушать вопрос»; нажатие — играет из памяти, без нового запроса", async () => {
    speak.speak(TEXT, { auto: true });
    await vi.advanceTimersByTimeAsync(200);
    expect(speak.getSpeechState().status).toBe("blocked");
    expect(FakeAudio.plays).toEqual([]);
    speak.speak(TEXT, { auto: true }); // эффект React дважды — без повторов
    await vi.advanceTimersByTimeAsync(100);
    expect(speakCalls).toBe(1);

    FakeAudio.allow = true; // нажатие = жест
    speak.speak(TEXT);
    await vi.advanceTimersByTimeAsync(400);
    expect(FakeAudio.plays).toHaveLength(2);
    expect(speakCalls).toBe(1);
    expect(synth.spoken).toEqual([]);
  });
});

describe("#572 хороший голос: живой синтез", () => {
  const LIVE = "Как интересно. А кто был рядом с вами тогда?";

  it("не готов — «голос готовится», запрос повторяем; готов на 2-й секунде — звучит синтез", async () => {
    FakeAudio.allow = true;
    speakReply = (n) => [{ kind: "live", text: LIVE, url: n >= 1 ? "https://x/voice/clips/c.mp3" : null }];
    speakDelay = 1500;
    speak.speak(LIVE, { auto: true });
    await vi.advanceTimersByTimeAsync(1600);
    expect(speak.getSpeechState().status).toBe("preparing");
    await vi.advanceTimersByTimeAsync(1700);
    expect(FakeAudio.plays).toHaveLength(1);
    expect(synth.spoken).toEqual([]);
    expect(metrics).toEqual([expect.objectContaining({ outcome: "synth", kind: "live" })]);
    // сервер ждал синтез: waitMs < 4 с, чтобы клиент успел повторить
    const waits = fetchMock.mock.calls.filter((c) => c[0] === "/api/voice/speak").map((c) => JSON.parse(String((c[1] as RequestInit).body)).waitMs);
    expect(waits.every((w: number) => w > 0 && w <= 3500)).toBe(true);
  });

  it("не готов за 4 с — голос браузера один раз; поздний файл не играет; замер browser / timeout", async () => {
    FakeAudio.allow = true;
    speakReply = () => [{ kind: "live", text: LIVE, url: null }];
    speakDelay = 1000;
    speak.speak(LIVE, { auto: true });
    await vi.advanceTimersByTimeAsync(3500);
    expect(synth.spoken).toEqual([]);
    expect(speak.getSpeechState().status).toBe("preparing");
    await vi.advanceTimersByTimeAsync(1600);
    expect(synth.spoken).toEqual([LIVE]);
    expect(metrics).toEqual([expect.objectContaining({ outcome: "browser", kind: "live", reason: "timeout" })]);
    speakReply = () => [{ kind: "live", text: LIVE, url: "https://x/voice/clips/c.mp3" }];
    await vi.advanceTimersByTimeAsync(5000);
    expect(FakeAudio.plays).toEqual([]);
  });

  it("синтез упал — голос браузера сразу, без ожидания 4 с", async () => {
    speakReply = () => [{ kind: "live", text: LIVE, url: null, failed: true }];
    speak.speak(LIVE, { auto: true });
    await vi.advanceTimersByTimeAsync(100);
    expect(synth.spoken).toEqual([LIVE]);
    expect(metrics).toEqual([expect.objectContaining({ outcome: "browser", reason: "failed" })]);
  });

  it("нажатие «Вопрос», пока голос готовится, не начинает заново (4 с не сбрасываются)", async () => {
    speakReply = () => [{ kind: "live", text: LIVE, url: null }];
    speakDelay = 500;
    speak.speak(LIVE, { auto: true });
    await vi.advanceTimersByTimeAsync(3000);
    speak.speak(LIVE);
    expect(speak.getSpeechState().status).toBe("preparing");
    await vi.advanceTimersByTimeAsync(1200);
    expect(synth.spoken).toEqual([LIVE]); // ровно 4 с с показа вопроса, а не 4 с с нажатия
  });
});

describe("#572 одна озвучка за раз и запись", () => {
  it("новый вопрос посреди старого: старый не доигрывает", async () => {
    FakeAudio.allow = true;
    speak.speak(TEXT, { auto: true });
    await vi.advanceTimersByTimeAsync(120);
    speakReply = () => [LIB("Расскажите о вашей маме.", "m")];
    speak.speak("Расскажите о вашей маме.", { auto: true });
    await vi.advanceTimersByTimeAsync(500);
    expect(FakeAudio.plays).toHaveLength(2); // первый кусок старого + новый
    expect(speak.getSpeechState()).toEqual({ status: "idle", text: "Расскажите о вашей маме." });
  });

  it("старт записи: звук на паузе; пока идёт запись — speak молчит", async () => {
    FakeAudio.allow = true;
    speak.speak(TEXT, { auto: true });
    await vi.advanceTimersByTimeAsync(110);
    expect(speak.getSpeechState().status).toBe("speaking");
    silence.setSpeechBlocked(true);
    expect(FakeAudio.last!.paused).toBe(true);
    expect(speak.getSpeechState().status).toBe("idle");
    await vi.advanceTimersByTimeAsync(400);
    expect(FakeAudio.plays).toHaveLength(1);
    const calls = speakCalls;
    speak.speak("Ещё вопрос", { auto: true });
    expect(speakCalls).toBe(calls);
    silence.setSpeechBlocked(false);
  });

  it("запись началась, пока голос готовился, — ничего не играет", async () => {
    FakeAudio.allow = true;
    speakDelay = 300;
    speak.speak(TEXT, { auto: true });
    await vi.advanceTimersByTimeAsync(50);
    silence.setSpeechBlocked(true);
    await vi.advanceTimersByTimeAsync(600);
    expect(FakeAudio.plays).toEqual([]);
    expect(synth.spoken).toEqual([]);
    silence.setSpeechBlocked(false);
  });

  it("выключили хороший голос — снова только голос браузера, без запросов", async () => {
    speak.setQuestionVoice(null);
    speak.speak(TEXT, { auto: true });
    await vi.advanceTimersByTimeAsync(60);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(synth.spoken).toEqual([TEXT]);
  });
});
