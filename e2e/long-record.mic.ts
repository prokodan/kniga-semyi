// Заглушки для e2e длинной записи (#677 D): микрофон с кусками и ускоренные часы записи.
// Микрофон — как в recorder.family.spec.ts: MediaRecorder отдаёт куски WAV раз в timeslice. Каждый новый рекордер
// (файл-часть длинной записи) отдаёт звук с начала — у каждой части свои байты.
import type { Page } from "@playwright/test";
import { wav } from "./support";

/**
 * `speed` — во сколько раз идут быстрее часы записи (components/recorder/clock.ts): 50 → 5 минут записи за 6 секунд.
 * Ускоряется только счёт времени записи, остальная страница живёт в обычном времени.
 */
export async function fastMicrophone(page: Page, speed: number) {
  await page.addInitScript(
    ({ b64, speed }: { b64: string; speed: number }) => {
      (window as unknown as { __ksRecorderSpeed: number }).__ksRecorderSpeed = speed;
      const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
      const PARTS = 20;
      const size = Math.ceil(bytes.length / PARTS);
      class FakeTrack {
        kind = "audio";
        enabled = true;
        readyState = "live";
        onended: (() => void) | null = null;
        onmute: (() => void) | null = null;
        stop() {
          this.readyState = "ended";
        }
      }
      class FakeStream {
        private tracks = [new FakeTrack()];
        getTracks() {
          return this.tracks;
        }
        getAudioTracks() {
          return this.tracks;
        }
      }
      class FakeRecorder {
        static isTypeSupported(m: string) {
          return /^audio\/(mp4|webm)/.test(m);
        }
        state: "inactive" | "recording" | "paused" = "inactive";
        mimeType: string;
        ondataavailable: ((e: { data: Blob }) => void) | null = null;
        onstop: (() => void) | null = null;
        onerror: (() => void) | null = null;
        private part = 0;
        private timer: ReturnType<typeof setInterval> | null = null;
        constructor(_stream: unknown, opts?: { mimeType?: string }) {
          this.mimeType = opts?.mimeType ?? "audio/mp4";
        }
        private emit(all = false) {
          const end = all ? Math.max(PARTS, this.part + 1) : this.part + 1;
          const from = this.part % PARTS;
          const data = new Blob([bytes.slice(from * size, (from + 1) * size)], { type: this.mimeType.split(";")[0] });
          this.part = end;
          this.ondataavailable?.({ data });
        }
        start(timeslice?: number) {
          this.state = "recording";
          if (timeslice) this.timer = setInterval(() => this.state === "recording" && this.emit(), timeslice);
        }
        pause() {
          this.state = "paused";
        }
        resume() {
          this.state = "recording";
        }
        requestData() {
          this.emit();
        }
        stop() {
          if (this.state === "inactive") return;
          this.state = "inactive";
          if (this.timer) clearInterval(this.timer);
          setTimeout(() => {
            this.emit(true);
            this.onstop?.();
          }, 0);
        }
      }
      Object.defineProperty(navigator, "mediaDevices", {
        configurable: true,
        value: { getUserMedia: async () => new FakeStream(), enumerateDevices: async () => [] },
      });
      Object.defineProperty(window, "MediaRecorder", { configurable: true, writable: true, value: FakeRecorder });
    },
    { b64: wav(10).toString("base64"), speed },
  );
}

/** Цвет токена из app/globals.css так, как его отдаёт браузер (для сравнения с цветом элемента). */
export function tokenColor(page: Page, token: string): Promise<string> {
  return page.evaluate((name) => {
    const probe = document.createElement("span");
    probe.style.color = `var(--color-${name})`;
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  }, token);
}
