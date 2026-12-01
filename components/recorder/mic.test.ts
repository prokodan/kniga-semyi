// #413: один поток микрофона на несколько записей в пределах вкладки.
import { afterEach, describe, expect, it, vi } from "vitest";
import { acquireMic, dropMic, hasCachedMic, releaseMic } from "./mic";

class Track {
  readyState: "live" | "ended" = "live";
  stop = vi.fn(() => {
    this.readyState = "ended";
  });
}
function stream() {
  const t = new Track();
  return { t, s: { getAudioTracks: () => [t], getTracks: () => [t] } as unknown as MediaStream };
}

afterEach(() => {
  dropMic();
  vi.useRealTimers();
});

describe("mic", () => {
  it("вторая запись берёт тот же живой поток — getUserMedia один раз", async () => {
    const a = stream();
    const get = vi.fn(async () => a.s);
    const s1 = await acquireMic({ audio: true }, get);
    releaseMic(s1);
    const s2 = await acquireMic({ audio: true }, get);
    expect(s2).toBe(s1);
    expect(get).toHaveBeenCalledTimes(1);
    expect(a.t.stop).not.toHaveBeenCalled();
  });

  it("дорожку забрала система (звонок, экран погас) — просим новый поток", async () => {
    const a = stream();
    const b = stream();
    const get = vi.fn().mockResolvedValueOnce(a.s).mockResolvedValueOnce(b.s);
    await acquireMic({ audio: true }, get);
    a.t.readyState = "ended";
    expect(await acquireMic({ audio: true }, get)).toBe(b.s);
    expect(get).toHaveBeenCalledTimes(2);
  });

  it("без записи MIC_KEEP_MS — микрофон гаснет; dropMic — сразу", async () => {
    vi.useFakeTimers();
    const a = stream();
    const s = await acquireMic({ audio: true }, async () => a.s);
    releaseMic(s, 1000);
    expect(hasCachedMic()).toBe(true);
    vi.advanceTimersByTime(1001);
    expect(a.t.stop).toHaveBeenCalled();
    expect(hasCachedMic()).toBe(false);

    const b = stream();
    await acquireMic({ audio: true }, async () => b.s);
    dropMic();
    expect(b.t.stop).toHaveBeenCalled();
  });

  it("чужой поток (не из кэша) при release гасится сразу", () => {
    const a = stream();
    releaseMic(a.s);
    expect(a.t.stop).toHaveBeenCalled();
  });
});
