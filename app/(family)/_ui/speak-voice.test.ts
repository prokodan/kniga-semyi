// #572 (флаг question_voice): озвучка вопроса файлом хорошего голоса — одна за раз, блокировка автозапуска → кнопка,
// запасной голос браузера, запись глушит. Браузер — заглушки (Audio как в iPhone Safari, speechSynthesis, fetch).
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

let speak: Speak;
let silence: Silence;
let synth: ReturnType<typeof fakeSynth>;
let fetchMock: ReturnType<typeof vi.fn>;
const TEXT = "Где вы родились? Где тогда жила ваша семья?";
const URLS = ["https://x.supabase.co/storage/v1/object/sign/voice/clips/aa/a.wav", "https://x.supabase.co/storage/v1/object/sign/voice/clips/bb/b.wav"];

function respond(urls: string[] | null, delayMs = 20) {
  fetchMock.mockImplementation(
    (_u: string, init: RequestInit) =>
      new Promise((resolve, reject) => {
        const t = setTimeout(() => resolve(new Response(JSON.stringify({ urls }), { status: 200 })), delayMs);
        init.signal?.addEventListener("abort", () => {
          clearTimeout(t);
          reject(new DOMException("aborted", "AbortError"));
        });
      }),
  );
}

beforeEach(async () => {
  vi.useFakeTimers();
  vi.resetModules();
  FakeAudio.allow = false;
  FakeAudio.plays = [];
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
  fetchMock = vi.fn();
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

describe("#572 хороший голос", () => {
  it("автоозвучка: ссылки пришли, играют по порядку файлом, голос браузера молчит; запрос — с токеном семьи", async () => {
    FakeAudio.allow = true;
    respond(URLS);
    speak.speak(TEXT, { auto: true });
    expect(speak.getSpeechState().status).toBe("starting");
    await vi.advanceTimersByTimeAsync(60);
    expect(speak.getSpeechState().status).toBe("speaking");
    await vi.advanceTimersByTimeAsync(300);
    expect(FakeAudio.plays).toEqual(URLS);
    expect(speak.getSpeechState()).toEqual({ status: "idle", text: TEXT });
    expect(synth.spoken).toEqual([]);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("/api/voice/speak");
    expect((init.headers as Record<string, string>)["x-family-token"]).toBe("t".repeat(64));
    expect(JSON.parse(String(init.body))).toEqual({ text: TEXT });
  });

  it("iPhone без жеста: play() → NotAllowedError → «▶ Прослушать вопрос»; нажатие — играет (ссылки из памяти, без запроса)", async () => {
    respond(URLS);
    speak.speak(TEXT, { auto: true });
    await vi.advanceTimersByTimeAsync(60);
    expect(speak.getSpeechState().status).toBe("blocked");
    expect(FakeAudio.plays).toEqual([]);
    // повтор автоозвучки того же текста (эффект React дважды) — без повторов
    speak.speak(TEXT, { auto: true });
    await vi.advanceTimersByTimeAsync(60);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    FakeAudio.allow = true; // нажатие = жест
    speak.speak(TEXT);
    await vi.advanceTimersByTimeAsync(400);
    expect(FakeAudio.plays).toEqual(URLS);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(synth.spoken).toEqual([]);
  });

  it("ссылки не пришли за 1,5 с — голос браузера, один раз; поздний ответ ничего не играет", async () => {
    FakeAudio.allow = true;
    respond(URLS, 5_000);
    speak.speak(TEXT, { auto: true });
    await vi.advanceTimersByTimeAsync(speak.VOICE_WAIT_MS + 50);
    expect(synth.spoken).toEqual([TEXT]);
    await vi.advanceTimersByTimeAsync(6_000);
    expect(FakeAudio.plays).toEqual([]);
    expect(synth.spoken).toHaveLength(1);
  });

  it("сервер ответил urls: null (не успел / флаг выключен) — голос браузера", async () => {
    respond(null);
    speak.speak(TEXT, { auto: true });
    await vi.advanceTimersByTimeAsync(60);
    expect(synth.spoken).toEqual([TEXT]);
  });

  it("новый вопрос посреди старого: старый файл не доигрывает, новые ссылки — свои", async () => {
    FakeAudio.allow = true;
    respond(URLS);
    speak.speak(TEXT, { auto: true });
    await vi.advanceTimersByTimeAsync(40);
    respond(["https://x/voice/clips/cc/c.wav"]);
    speak.speak("Расскажите о вашей маме.", { auto: true });
    await vi.advanceTimersByTimeAsync(400);
    expect(FakeAudio.plays).toEqual([URLS[0], "https://x/voice/clips/cc/c.wav"]);
    expect(speak.getSpeechState()).toEqual({ status: "idle", text: "Расскажите о вашей маме." });
  });

  it("старт записи: звук на паузе, «звучит» снимается; пока идёт запись — speak молчит, поздние ссылки не играют", async () => {
    FakeAudio.allow = true;
    respond(URLS);
    speak.speak(TEXT, { auto: true });
    await vi.advanceTimersByTimeAsync(40);
    expect(speak.getSpeechState().status).toBe("speaking");
    silence.setSpeechBlocked(true);
    expect(FakeAudio.last!.paused).toBe(true);
    expect(speak.getSpeechState().status).toBe("idle");
    await vi.advanceTimersByTimeAsync(400);
    expect(FakeAudio.plays).toEqual([URLS[0]]);

    speak.speak("Ещё вопрос", { auto: true });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    silence.setSpeechBlocked(false);
  });

  it("запись началась, пока ждали ссылки, — ничего не играет", async () => {
    FakeAudio.allow = true;
    respond(URLS, 200);
    speak.speak(TEXT, { auto: true });
    await vi.advanceTimersByTimeAsync(50);
    silence.setSpeechBlocked(true);
    await vi.advanceTimersByTimeAsync(400);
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
