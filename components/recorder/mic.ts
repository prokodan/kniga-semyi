"use client";
// #413: микрофон в пределах вкладки — один поток на несколько записей. Раньше каждая запись (каждый вопрос, «Записать
// заново») заново вызывала getUserMedia и останавливала дорожки после «Готово» — Safari мог переспрашивать разрешение.
// Теперь после записи поток не гасим сразу: следующая запись в течение MIC_KEEP_MS берёт его же, если дорожка жива.
// Гасим: через MIC_KEEP_MS без записи, при уходе со страницы (pagehide) и по dropMic() (экран записи закрыт).
// Между визитами Safari спрашивает сам — это настройка сайта («аА → Настройки веб-сайта → Микрофон»), см. MicHint.

/** Сколько держать микрофон включённым между записями. */
export const MIC_KEEP_MS = 120_000;

let cached: MediaStream | null = null;
let idle: ReturnType<typeof setTimeout> | null = null;
let hooked = false;

function clearIdle() {
  if (idle) clearTimeout(idle);
  idle = null;
}

function live(s: MediaStream | null): s is MediaStream {
  const tracks = s?.getAudioTracks() ?? [];
  return tracks.length > 0 && tracks.every((t) => t.readyState === "live");
}

function stopAll(s: MediaStream | null) {
  s?.getTracks().forEach((t) => {
    try {
      t.stop();
    } catch {
      /* уже остановлена */
    }
  });
}

/** Поток микрофона: живой из прошлой записи или новый (getUserMedia). Ошибки getUserMedia — наружу, как раньше. */
export async function acquireMic(constraints: MediaStreamConstraints, get = (c: MediaStreamConstraints) => navigator.mediaDevices.getUserMedia(c)): Promise<MediaStream> {
  clearIdle();
  if (live(cached)) return cached;
  stopAll(cached);
  cached = null;
  const s = await get(constraints);
  cached = s;
  if (!hooked && typeof window !== "undefined") {
    hooked = true;
    window.addEventListener("pagehide", () => dropMic());
  }
  return s;
}

/** Запись закончилась: поток не гасим сразу — его возьмёт следующая запись (в пределах MIC_KEEP_MS). */
export function releaseMic(s: MediaStream | null, keepMs = MIC_KEEP_MS): void {
  if (!s) return;
  if (s !== cached) return stopAll(s);
  clearIdle();
  idle = setTimeout(() => dropMic(), keepMs);
}

/** Выключить микрофон сейчас (ушли с экрана записи). */
export function dropMic(): void {
  clearIdle();
  stopAll(cached);
  cached = null;
}

/** Для тестов: есть ли поток в запасе. */
export function hasCachedMic(): boolean {
  return live(cached);
}
