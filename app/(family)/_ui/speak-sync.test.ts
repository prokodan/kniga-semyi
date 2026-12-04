// U2 (флаг voice_sync): «экран появляется под голос, без наложений» — одна очередь звука на ход после «Отправить».
// Переходы: мостик готов раньше фразы-ожидания / во время неё / опоздал (страховка 3 с) / синтез упал; не больше двух
// фраз-ожиданий с паузой 1,5–2 с и «Слушаю…»; соседние ожидания — разные фразы; без флага — байт в байт как раньше.
// Обвязка (FakeAudio как iPhone Safari, заглушки fetch) — та же, что в speak-voice.test.ts.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type Speak = typeof import("./speak");

const g = globalThis as unknown as Record<string, unknown>;

/** Audio как в iPhone Safari: без allow (жеста) — NotAllowedError; сыгравший в жесте элемент играет и дальше; «играет» 100 мс. */
class FakeAudio {
  static allow = false;
  static plays: string[] = [];
  /** Когда началось каждое проигрывание из plays (часы теста) */
  static at: number[] = [];
  static last: FakeAudio | null = null;
  src = "";
  paused = true;
  ended = false;
  preload = "";
  onplaying: (() => void) | null = null;
  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  onpause: (() => void) | null = null;
  /** play() уже вызывали в жесте — WebKit снимает запрет с этого элемента */
  blessed = false;
  private t: ReturnType<typeof setTimeout> | null = null;
  constructor() {
    FakeAudio.last = this;
  }
  setAttribute() {}
  play(): Promise<void> {
    if (FakeAudio.allow) this.blessed = true;
    if (!this.blessed) return Promise.reject(new DOMException("нет жеста", "NotAllowedError"));
    if (this.t) clearTimeout(this.t);
    this.paused = false;
    this.ended = false;
    if (!this.src.startsWith("data:")) {
      FakeAudio.plays.push(this.src);
      FakeAudio.at.push(Date.now());
    }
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
let synth: ReturnType<typeof fakeSynth>;
let fetchMock: ReturnType<typeof vi.fn>;
/** Ответ /api/voice/speak на n-й запрос (с 0); text — что просили озвучить */
let speakReply: (n: number, text: string) => Part[] | null;
let speakDelay = 20;
let fileOk = true;
let speakCalls = 0;
let metrics: Record<string, unknown>[] = [];
let upcoming: { text: string; url: string; role?: string }[] = [];

const BRIDGE = "Спасибо, рассказ сохранён. Давайте дальше.";
const Q = "Где вы родились? Где тогда жила ваша семья?";
const LIB = (t: string, n: string): Part => ({ kind: "library", text: t, url: `https://x.supabase.co/storage/v1/object/public/voice-public/clips/${n}.mp3` });

beforeEach(async () => {
  vi.useFakeTimers();
  vi.resetModules();
  FakeAudio.allow = false;
  FakeAudio.plays = [];
  FakeAudio.at = [];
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
      const parts = speakReply(n, (JSON.parse(String(init?.body)) as { text: string }).text);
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
  speak.setQuestionVoice("t".repeat(64));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  for (const k of ["window", "Audio", "document", "SpeechSynthesisUtterance"]) delete g[k];
});


const MB = "Спасибо, что поделились рассказом о вашей маме, Күләш.";
const BQ = "Где вы родились?";
const FULL = `${MB} ${BQ}`;
const LIVE = (t: string, n: string | null): Part => ({ kind: "live", text: t, url: n ? `https://x/voice/clips/${n}.mp3` : null });
const R = (role: string, n: number) => ({ text: `${role} ${n}.`, url: `https://x/voice-public/clips/${role}${n}.mp3`, role });
const WAITS = Array.from({ length: 6 }, (_, i) => R("wait", i + 1));
const POOLS = [R("ack", 1), R("ack", 2), R("filler", 1), R("filler", 2), ...WAITS, R("neutral", 1)];

async function preload(items = POOLS) {
  upcoming = items;
  const pre = speak.preloadVoice("t".repeat(64), null);
  await vi.advanceTimersByTimeAsync(50 * items.length + 100);
  await pre;
  FakeAudio.allow = true;
}

/**
 * Какой файл звучал: файлы в этих тестах содержат свою ссылку (см. beforeEach ниже), а каждое проигрывание — blob-URL
 * из URL.createObjectURL; одиночный кусок — тот же Blob, поэтому его текст = ссылка файла.
 */
function spyBlobs(): { made: Blob[]; sources: () => Promise<string[]>; restore: () => void } {
  const made: Blob[] = [];
  const orig = URL.createObjectURL;
  URL.createObjectURL = ((b: Blob) => (made.push(b), orig(b))) as typeof URL.createObjectURL;
  return { made, sources: () => Promise.all(made.map((b) => b.text())), restore: () => (URL.createObjectURL = orig) };
}

beforeEach(() => {
  const base = fetchMock.getMockImplementation()!;
  fetchMock.mockImplementation(async (url: string, init?: RequestInit) => {
    if (!String(url).startsWith("https://")) return base(url, init);
    await new Promise((r) => setTimeout(r, 30));
    return new Response(String(url), { status: 200 }); // содержимое файла — его ссылка
  });
});

/** Как экран RecordFlow с флагом: пришёл текст → ждём ворота → меняем экран → effect озвучивает вопрос. */
function screenGets(text: string, bridge: string | null, opts: { speaks?: boolean } = {}) {
  const out: { shownAt: number | null; outcome: string | null } = { shownAt: null, outcome: null };
  speak.voiceStage("text");
  void speak.voiceSyncGate(text, bridge).then((o) => {
    out.shownAt = Date.now();
    out.outcome = o;
    if (opts.speaks !== false) speak.speak(text, { auto: true, bridge });
  });
  return out;
}

/** Ответ /api/voice/speak: мостик — живой, готов с момента `bridgeAt` (null — никогда; "failed" — упал); вопрос — библиотека. */
function serverWith(bridgeAt: () => number | null | "failed") {
  speakReply = (_n, t) => {
    if (t === MB) {
      const at = bridgeAt();
      if (at === "failed") return [{ ...LIVE(MB, null), failed: true }];
      return [LIVE(MB, at !== null && Date.now() >= at ? "mb" : null)];
    }
    return [LIB(t, "q")];
  };
  speakDelay = 50;
}

const syncMetric = () => metrics[0] as { outcome: string; filler: boolean; stages: Record<string, number> };

describe("U2 voice_sync: экран меняется под голос", () => {
  beforeEach(() => speak.setVoiceSync(true));

  it("мостик готов раньше фразы-ожидания: фраз нет, экран — как готов звук, через 0,4 с мостик + вопрос одним MP3", async () => {
    await preload();
    const t0 = Date.now();
    serverWith(() => t0 + 1800);
    speak.speakAck();
    await vi.advanceTimersByTimeAsync(1500);
    const scr = screenGets(FULL, MB);
    await vi.advanceTimersByTimeAsync(200);
    expect(scr.shownAt).toBeNull(); // текст пришёл, звука мостика ещё нет — экран ожидания на месте
    await vi.advanceTimersByTimeAsync(2000);
    expect(scr.outcome).toBe("ready");
    expect(scr.shownAt! - t0).toBeGreaterThanOrEqual(1800);
    expect(scr.shownAt! - t0).toBeLessThan(2000);
    expect(FakeAudio.plays).toHaveLength(2); // отклик, мостик + вопрос
    const at = FakeAudio.at.map((x) => x - t0);
    expect(at[1]! - (scr.shownAt! - t0)).toBeGreaterThanOrEqual(400); // экран раньше голоса на ≈ 0,4 с
    expect(at[1]! - (scr.shownAt! - t0)).toBeLessThan(700);
    await vi.advanceTimersByTimeAsync(500);
    expect(synth.spoken).toEqual([]);
    const m = syncMetric();
    expect(m).toMatchObject({ outcome: "synth", filler: false });
    expect(m.stages).toMatchObject({ text: 1500, fallback: 0, fillers: 0 });
    expect(m.stages.textBridge).toBeGreaterThanOrEqual(300);
    expect(m.stages.voice).toBe(m.stages.bridge);
    expect(m.stages.voice).toBeGreaterThanOrEqual(m.stages.text! + 300 + 400);
  });

  it("мостик готов во время фразы-ожидания: дослушать её → сменить экран → через 0,4 с мостик; второй фразы нет", async () => {
    await preload();
    const t0 = Date.now();
    serverWith(() => t0 + 3040);
    speak.speakAck();
    await vi.advanceTimersByTimeAsync(2900);
    const scr = screenGets(FULL, MB);
    await vi.advanceTimersByTimeAsync(140); // 3,04 с: фраза-ожидание звучит (3,0–3,1 с), мостик готов
    expect(FakeAudio.plays).toHaveLength(2);
    expect(scr.shownAt).toBeNull();
    await vi.advanceTimersByTimeAsync(3000);
    const fillerEnd = FakeAudio.at[1]! + 100;
    expect(scr.outcome).toBe("ready");
    expect(scr.shownAt!).toBeGreaterThanOrEqual(fillerEnd); // экран — только когда фраза стихла
    expect(FakeAudio.plays).toHaveLength(3); // отклик, одна фраза-ожидание, мостик + вопрос
    expect(FakeAudio.at[2]! - scr.shownAt!).toBeGreaterThanOrEqual(400);
    expect(FakeAudio.at[2]!).toBeGreaterThanOrEqual(fillerEnd + 400); // без наложений
    const m = syncMetric();
    expect(m.stages).toMatchObject({ fallback: 0, fillers: 1 });
    expect(m.filler).toBe(true);
  });

  it("мостик опоздал: через 3 с после текста — экран без мостика, звучит вопрос (библиотека); страховка в журнале", async () => {
    await preload();
    const t0 = Date.now();
    serverWith(() => null); // синтез мостика так и не успел (5 с+)
    speak.speakAck();
    await vi.advanceTimersByTimeAsync(1000);
    const scr = screenGets(FULL, MB);
    await vi.advanceTimersByTimeAsync(2900);
    expect(scr.shownAt).toBeNull();
    await vi.advanceTimersByTimeAsync(2000);
    expect(scr.outcome).toBe("fallback");
    expect(scr.shownAt! - t0).toBeGreaterThanOrEqual(4000);
    expect(scr.shownAt! - t0).toBeLessThan(4200); // никогда не ждём дольше страховки
    const plays = FakeAudio.plays.length;
    expect(plays).toBe(3); // отклик, фраза-ожидание (3 с), вопрос
    expect(FakeAudio.at[2]! - scr.shownAt!).toBeGreaterThanOrEqual(400);
    expect(synth.spoken).toEqual([]);
    const m = syncMetric();
    expect(m.stages).toMatchObject({ fallback: 1, fillers: 1 });
    expect(m.stages.bridge).toBeUndefined(); // мостик пропущен
    expect(m.stages.textBridge).toBeUndefined();
    expect(m.stages.voice).toBe(m.stages.question);
  });

  it("синтез мостика упал: экран сразу, мостик пропущен, звучит вопрос", async () => {
    await preload();
    const t0 = Date.now();
    serverWith(() => "failed");
    speak.speakAck();
    await vi.advanceTimersByTimeAsync(1000);
    const scr = screenGets(FULL, MB);
    await vi.advanceTimersByTimeAsync(1500);
    expect(scr.outcome).toBe("failed");
    expect(scr.shownAt! - t0).toBeLessThan(1300);
    expect(FakeAudio.plays).toHaveLength(2); // отклик, вопрос
    expect(synth.spoken).toEqual([]);
    expect(syncMetric().stages).toMatchObject({ fallback: 1, fillers: 0 });
  });

  it("синтез вопроса упал после мостика — голос браузера читает только вопрос", async () => {
    await preload();
    speakReply = (_n, t) => (t === MB ? [LIVE(MB, "mb")] : [{ ...LIVE(BQ, null), failed: true }]);
    speakDelay = 50;
    speak.speakAck();
    await vi.advanceTimersByTimeAsync(1000);
    const scr = screenGets(FULL, MB);
    await vi.advanceTimersByTimeAsync(1500);
    expect(scr.outcome).toBe("ready");
    expect(synth.spoken).toEqual([BQ]);
    expect(metrics[0]).toMatchObject({ outcome: "browser", reason: "failed" });
  });

  it("уточнение без мостика: экран — когда готов звук самого вопроса", async () => {
    await preload();
    const FU = "А кто был рядом с вами тогда?";
    const t0 = Date.now();
    speakReply = (_n, t) => [LIVE(t, Date.now() - t0 >= 2200 ? "fu" : null)];
    speakDelay = 50;
    speak.speakAck();
    await vi.advanceTimersByTimeAsync(1000);
    const scr = screenGets(FU, null);
    await vi.advanceTimersByTimeAsync(3000);
    expect(scr.outcome).toBe("ready");
    expect(scr.shownAt! - t0).toBeGreaterThanOrEqual(2200);
    expect(FakeAudio.plays).toHaveLength(2);
    expect(FakeAudio.at[1]! - scr.shownAt!).toBeGreaterThanOrEqual(400);
  });

  it("текста долго нет: две фразы-ожидания, пауза 1,5–2 с, потом тишина и «Слушаю…»; третьей нет", async () => {
    await preload();
    const spy = spyBlobs();
    const t0 = Date.now();
    serverWith(() => 0);
    try {
      speak.speakAck();
      await vi.advanceTimersByTimeAsync(3050);
      expect(FakeAudio.plays).toHaveLength(2);
      expect(speak.isVoiceListening()).toBe(false);
      await vi.advanceTimersByTimeAsync(3000);
      expect(FakeAudio.plays).toHaveLength(3);
      expect(speak.isVoiceListening()).toBe(true); // после второй — тихий индикатор
      await vi.advanceTimersByTimeAsync(10_000);
      expect(FakeAudio.plays).toHaveLength(3); // третьей нет
      const at = FakeAudio.at.map((x) => x - t0);
      expect(at[1]!).toBeGreaterThanOrEqual(3000);
      const gap = at[2]! - (at[1]! + 100);
      expect(gap).toBeGreaterThanOrEqual(1500);
      expect(gap).toBeLessThanOrEqual(2050);
      expect(spy.made[1]).not.toBe(spy.made[2]); // две одинаковые подряд — нельзя
      // пришёл текст, звук готов — экран, индикатор гаснет
      const scr = screenGets(FULL, MB);
      await vi.advanceTimersByTimeAsync(1000);
      expect(scr.outcome).toBe("ready");
      expect(speak.isVoiceListening()).toBe(false);
      expect(syncMetric().stages.fillers).toBe(2);
    } finally {
      spy.restore();
    }
  });

  it("фразы-ожидания — из пула очереди (роль wait); в ожидании разные, соседние ожидания — без общих фраз", async () => {
    await preload();
    serverWith(() => 0);
    const spy = spyBlobs();
    const turns: string[][] = [];
    try {
      for (let k = 0; k < 4; k++) {
        const from = spy.made.length;
        speak.speakAck();
        await vi.advanceTimersByTimeAsync(7000); // отклик + две фразы-ожидания
        const scr = screenGets(FULL, MB);
        await vi.advanceTimersByTimeAsync(2000);
        expect(scr.outcome).toBe("ready");
        const src = (await spy.sources()).slice(from);
        turns.push(src.filter((u) => u.includes("/clips/wait")));
        expect(src.some((u) => u.includes("/clips/filler"))).toBe(false); // прежние фразы — только запасной путь
      }
    } finally {
      spy.restore();
    }
    for (const t of turns) {
      expect(t).toHaveLength(2);
      expect(t[0]).not.toBe(t[1]);
    }
    for (let k = 1; k < turns.length; k++) for (const u of turns[k]!) expect(turns[k - 1]).not.toContain(u);
  });

  it("одна и та же фраза в соседних ожиданиях не звучит (pickFiller), и не берётся из прежних фраз-ожиданий, если есть пул wait", async () => {
    const { pickFiller } = await import("@/components/recorder/voice-sync");
    const pool = WAITS.map((w) => w.url);
    let prev = new Set<string>();
    for (let k = 0; k < 50; k++) {
      const thisWait = new Set<string>();
      for (let i = 0; i < 2; i++) {
        const u = pickFiller(pool, thisWait, prev)!;
        expect(thisWait.has(u)).toBe(false);
        expect(prev.has(u)).toBe(false);
        thisWait.add(u);
      }
      prev = thisWait;
    }
    expect(pickFiller(["a"], new Set(["a"]), new Set())).toBeNull();
    expect(pickFiller(["a", "b"], new Set(), new Set(["a", "b"]))).not.toBeNull(); // пул мал — лишь бы не подряд
  });

  it("ход закончился не вопросом (стоп, глава): ворота отпускают сразу, фразы молчат", async () => {
    await preload();
    serverWith(() => null);
    speak.speakAck();
    await vi.advanceTimersByTimeAsync(1000);
    const scr = screenGets(FULL, MB, { speaks: false });
    speak.stopSpeaking();
    await vi.advanceTimersByTimeAsync(200);
    expect(scr.outcome).toBeNull();
    await vi.advanceTimersByTimeAsync(5000);
    expect(FakeAudio.plays).toHaveLength(1); // только отклик
  });

  it("текст пришёл, а вопроса нет (интервью кончилось): фразы-ожидания и «Слушаю…» гаснут", async () => {
    await preload();
    serverWith(() => 0);
    speak.speakAck();
    await vi.advanceTimersByTimeAsync(6200); // отклик + две фразы-ожидания
    expect(speak.isVoiceListening()).toBe(true);
    speak.voiceStage("text"); // экран показывает «Спасибо, все вопросы позади» — ворота не зовёт
    await vi.advanceTimersByTimeAsync(10);
    expect(speak.isVoiceListening()).toBe(false);
    const n = FakeAudio.plays.length;
    await vi.advanceTimersByTimeAsync(8000);
    expect(FakeAudio.plays).toHaveLength(n);
  });

  it("текст пришёл до первой фразы, вопроса нет — фраза-ожидание не начинается", async () => {
    await preload();
    serverWith(() => 0);
    speak.speakAck();
    await vi.advanceTimersByTimeAsync(1000);
    speak.voiceStage("text");
    await vi.advanceTimersByTimeAsync(8000);
    expect(FakeAudio.plays).toHaveLength(1); // только отклик
  });

  it("без нажатия «Отправить» (первый вопрос, «Пропустить») — ворота не держат экран", async () => {
    await preload();
    await expect(speak.voiceSyncGate(FULL, MB)).resolves.toBeNull();
  });
});

describe("U2 voice_sync выключен — байт в байт как раньше", () => {
  async function scenario(callGate: boolean) {
    await preload();
    const t0 = Date.now();
    let bridgeReady = false;
    setTimeout(() => (bridgeReady = true), 9200);
    speakReply = (_n, t) => (t === MB ? [LIVE(MB, bridgeReady ? "mb" : null)] : [LIB(BQ, "q")]);
    speakDelay = 400;
    speak.speakAck();
    await vi.advanceTimersByTimeAsync(800);
    speak.voiceStage("upload");
    await vi.advanceTimersByTimeAsync(4200);
    speak.voiceStage("text");
    if (callGate) expect(await speak.voiceSyncGate(FULL, MB)).toBeNull(); // флага нет — сразу
    speak.speak(FULL, { auto: true, bridge: MB });
    await vi.advanceTimersByTimeAsync(9000);
    return {
      at: FakeAudio.at.map((x) => x - t0),
      plays: FakeAudio.plays.length,
      calls: fetchMock.mock.calls.map((c) => [String(c[0]), c[0] === "/api/voice/metric" ? null : (c[1] as RequestInit | undefined)?.body ?? null]),
      metrics: JSON.stringify(metrics),
      spoken: [...synth.spoken],
      listening: speak.isVoiceListening(),
    };
  }

  it("тот же таймлайн, те же запросы и тот же замер — с вызовом ворот и без", async () => {
    const a = await scenario(false);
    // второй прогон — с нуля, как новая страница
    vi.resetModules();
    FakeAudio.plays = [];
    FakeAudio.at = [];
    speakCalls = 0;
    metrics = [];
    synth.spoken = [];
    fetchMock.mockClear();
    speak = await import("./speak");
    speak.setQuestionVoice("t".repeat(64));
    const b = await scenario(true);
    expect(b.plays).toBe(a.plays);
    expect(b.at.map((x) => x - b.at[0]!)).toEqual(a.at.map((x) => x - a.at[0]!));
    expect(b.calls).toEqual(a.calls);
    expect(b.metrics.replace(/"(waitMs|totalMs)":\d+/g, "")).toEqual(a.metrics.replace(/"(waitMs|totalMs)":\d+/g, ""));
    expect(b.spoken).toEqual(a.spoken);
    expect(a.listening || b.listening).toBe(false);
    expect(a.plays).toBe(4); // отклик, две фразы-ожидания, мостик + вопрос — прежнее поведение
  });

  it("роль wait из предзагрузки без флага не используется: звучат прежние фразы-ожидания", async () => {
    await preload([R("ack", 1), R("filler", 1), R("filler", 2), ...WAITS]);
    const spy = spyBlobs();
    try {
      speakReply = (_n, t) => [LIB(t, "q")];
      speak.speakAck();
      await vi.advanceTimersByTimeAsync(3300);
      expect(FakeAudio.plays).toHaveLength(2);
      const src = await spy.sources();
      expect(src[1]).toContain("/clips/filler");
    } finally {
      spy.restore();
    }
  });
});
