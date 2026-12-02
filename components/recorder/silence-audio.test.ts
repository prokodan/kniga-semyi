// #572 (флаг question_voice): вопрос звучит аудиофайлом — старт записи глушит и его (#100), а не только speechSynthesis.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setSpeechBlocked, setVoiceAudio, silenceSpeech } from "./silence";

function fakeAudio(playing: boolean) {
  return {
    paused: !playing,
    ended: false,
    pauses: 0,
    pause() {
      this.pauses += 1;
      this.paused = true;
    },
  };
}

const g = globalThis as unknown as { window?: unknown };

describe("silence: хороший голос (аудио) тоже глушится", () => {
  beforeEach(() => {
    g.window = {}; // без speechSynthesis: только аудио
    vi.useFakeTimers();
  });
  afterEach(() => {
    setSpeechBlocked(false);
    setVoiceAudio(null);
    vi.useRealTimers();
    delete g.window;
  });

  it("setSpeechBlocked(true) ставит звучащий файл на паузу", () => {
    const a = fakeAudio(true);
    setVoiceAudio(a as unknown as HTMLAudioElement);
    setSpeechBlocked(true);
    expect(a.pauses).toBe(1);
    expect(a.paused).toBe(true);
  });

  it("silenceSpeech: звучал файл — пауза и страховка 300 мс; не звучал — сразу", async () => {
    const a = fakeAudio(true);
    setVoiceAudio(a as unknown as HTMLAudioElement);
    let done = false;
    const p = silenceSpeech().then(() => (done = true));
    await vi.advanceTimersByTimeAsync(10);
    expect(a.paused).toBe(true);
    expect(done).toBe(false);
    await vi.advanceTimersByTimeAsync(300);
    await p;
    expect(done).toBe(true);

    const quiet = fakeAudio(false);
    setVoiceAudio(quiet as unknown as HTMLAudioElement);
    let fast = false;
    const q = silenceSpeech().then(() => (fast = true));
    await vi.advanceTimersByTimeAsync(0);
    await q;
    expect(fast).toBe(true);
  });
});
