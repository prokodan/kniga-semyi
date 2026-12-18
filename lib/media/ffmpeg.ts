// А4-4 (#1043): перекодировка записи в AAC (`*.aac.m4a`) для iPhone < iOS 17 — прямо в функции сайта, без воркера.
// Без server-only: модуль зовут тесты и скрипты; сам он серверный (node:child_process).
//
// Где ffmpeg (по порядку): FFMPEG_PATH → бинарник пакета ffmpeg-static в функции (`node_modules/ffmpeg-static/ffmpeg`, его кладёт
// в функции Vercel outputFileTracingIncludes в next.config.ts) → `ffmpeg` из PATH (контейнер, раннер CI). Нет — `no_ffmpeg`:
// задание честно пропускает работу, ничего не ломается.
//
// Приватность (принцип №1): вход — расшифрованная запись — идёт в ffmpeg только через stdin (на диск не попадает). Выход пишется
// во временный файл (mp4 с moov в начале — `+faststart` — в трубу не пишется: муксеру нужна перемотка; фрагментированный mp4
// в трубу пишется, но перемотку и длительность в Safari iOS 15–16 не проверить без телефона — оставлен тот же формат, что
// годами играет из workflow audio-transcode). Файл — в /dev/shm (память), если есть, иначе во временной папке ОС (на Vercel —
// /tmp песочницы функции), папка 0700, удаляется в finally сразу после чтения. ffmpeg — без окружения (только PATH), протокол pipe
// для входа (файл семьи — недоверенный вход: никаких сетевых протоколов), с таймаутом и SIGKILL. В лог — ничего: stderr ffmpeg
// не печатаем (вызывающий пишет только код ошибки).
import { spawn } from "node:child_process";
import { constants } from "node:fs";
import { access, chmod, copyFile, mkdtemp, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

/** Окружение процесса ffmpeg: только PATH (поиск бинарника по имени), никаких секретов и прокси. */
const childEnv = () => ({ PATH: process.env.PATH ?? "/usr/local/bin:/usr/bin:/bin" }) as unknown as NodeJS.ProcessEnv;

/** Путь бинарника пакета ffmpeg-static относительно корня приложения (в функции Vercel — /var/task). */
export const FFMPEG_STATIC_REL = "node_modules/ffmpeg-static/ffmpeg";

/** Запись ≤ 20 мин (LONG_MAX_SEC); копия режется на 21 мин — защита от «бесконечного» входа. */
export const AAC_MAX_SEC = 21 * 60;

/** Копия больше — отказ (AAC 96 кбит/с × 21 мин ≈ 15 МБ). */
export const AAC_MAX_OUT_BYTES = 32 * 1024 * 1024;

export type TranscodeCode = "no_ffmpeg" | "timeout" | "ffmpeg" | "input" | "too_big" | "empty";

export class TranscodeError extends Error {
  constructor(readonly code: TranscodeCode) {
    super(`transcode: ${code}`);
    this.name = "TranscodeError";
  }
}

/**
 * Аргументы ffmpeg: вход — stdin (только протокол pipe), первая аудиодорожка → AAC 96 кбит/с моно (голос; моно вдвое быстрее
 * стерео на одном ядре), moov в начале (iPhone начинает играть сразу и перематывает), не длиннее AAC_MAX_SEC.
 */
export function aacArgs(out: string, maxSec = AAC_MAX_SEC): string[] {
  return [
    "-hide_banner", "-loglevel", "error",
    "-protocol_whitelist", "pipe", "-i", "pipe:0",
    "-vn", "-map", "0:a:0", "-ac", "1", "-c:a", "aac", "-b:a", "96k", "-t", String(maxSec),
    "-movflags", "+faststart", "-f", "mp4", "-y", out,
  ];
}

/** Кандидаты в бинарник ffmpeg по порядку. */
export function ffmpegCandidates(env: Record<string, string | undefined> = process.env, cwd = process.cwd()): string[] {
  const out: string[] = [];
  const fromEnv = env.FFMPEG_PATH?.trim();
  if (fromEnv) out.push(fromEnv);
  // turbopackIgnore: путь не трассируется сборкой — бинарник кладут в функции только outputFileTracingIncludes (next.config.ts),
  // иначе 76 МБ попали бы в каждую функцию, которая импортирует этот модуль
  out.push(join(/*turbopackIgnore: true*/ cwd, FFMPEG_STATIC_REL));
  out.push("ffmpeg");
  return out;
}

/** Отвечает ли бинарник на `-version` (3 с). */
function answers(bin: string): Promise<boolean> {
  return new Promise((ok) => {
    let done = false;
    const finish = (v: boolean) => {
      if (done) return;
      done = true;
      clearTimeout(t);
      ok(v);
    };
    const child = spawn(bin, ["-hide_banner", "-version"], { stdio: "ignore", env: childEnv() });
    const t = setTimeout(() => {
      child.kill("SIGKILL");
      finish(false);
    }, 3_000);
    child.on("error", () => finish(false));
    child.on("exit", (code) => finish(code === 0));
  });
}

/**
 * Бинарник из пакета без бита исполнения (упаковка функции могла его потерять) — копия в /tmp с chmod 755. Только для
 * файла на диске, не для имени из PATH.
 */
async function executableCopy(bin: string): Promise<string | null> {
  if (!bin.includes("/")) return null;
  try {
    const s = await stat(bin);
    if (!s.isFile()) return null;
    if (await access(bin, constants.X_OK).then(() => true, () => false)) return null; // исполняемый, но не отвечает — копия не поможет
    const to = join(tmpdir(), "kniga-ffmpeg");
    await copyFile(bin, to);
    await chmod(to, 0o755);
    return to;
  } catch {
    return null;
  }
}

let found: Promise<string | null> | null = null;

/** Рабочий ffmpeg (кэш на процесс); нет — null. */
export function findFfmpeg(): Promise<string | null> {
  found ??= (async () => {
    for (const bin of ffmpegCandidates()) {
      if (await answers(bin)) return bin;
      const copy = await executableCopy(bin);
      if (copy && (await answers(copy))) return copy;
    }
    return null;
  })();
  return found;
}

export async function hasFfmpeg(): Promise<boolean> {
  return (await findFfmpeg()) !== null;
}

/** Только тестам: забыть найденный бинарник. */
export function resetFfmpegForTests(): void {
  found = null;
}

/** Папка для выхода: /dev/shm (память), если в неё можно писать, иначе временная папка ОС. */
async function scratchRoot(): Promise<string> {
  try {
    await access("/dev/shm", constants.W_OK);
    return "/dev/shm";
  } catch {
    return tmpdir();
  }
}

export interface AacResult {
  /** Копия: mp4 (AAC), moov в начале. */
  bytes: Uint8Array;
  /** Сколько байт входа отдали ffmpeg (сверка с размером записи — обрыв потока не должен дать «короткую» копию). */
  inBytes: number;
}

/**
 * Перекодировать запись (поток открытых байт) в AAC m4a. Ошибка — TranscodeError с кодом (без текста ffmpeg и без путей).
 * `timeoutMs` — на весь процесс (чтение входа + кодирование); по сроку процесс убивается.
 */
export async function toAac(input: ReadableStream<Uint8Array>, o: { timeoutMs: number; bin?: string; maxSec?: number; maxOutBytes?: number }): Promise<AacResult> {
  const bin = o.bin ?? (await findFfmpeg());
  if (!bin) {
    await input.cancel().catch(() => undefined);
    throw new TranscodeError("no_ffmpeg");
  }
  const dir = await mkdtemp(join(await scratchRoot(), "kniga-aac-"));
  const out = join(dir, "copy.m4a");
  try {
    const inBytes = await run(bin, aacArgs(out, o.maxSec), input, o.timeoutMs);
    const s = await stat(out).catch(() => null);
    if (!s || s.size === 0) throw new TranscodeError("empty");
    if (s.size > (o.maxOutBytes ?? AAC_MAX_OUT_BYTES)) throw new TranscodeError("too_big");
    return { bytes: new Uint8Array(await readFile(out)), inBytes };
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => undefined);
  }
}

/** Запустить ffmpeg, отдать вход в stdin с учётом backpressure; вернуть число байт входа. */
function run(bin: string, args: string[], input: ReadableStream<Uint8Array>, timeoutMs: number): Promise<number> {
  return new Promise<number>((resolve, reject) => {
    const child = spawn(bin, args, { stdio: ["pipe", "ignore", "ignore"], env: childEnv() });
    let settled = false;
    let inBytes = 0;
    let inputFailed = false;
    let timedOut = false;
    const reader = input.getReader();
    const finish = (err: TranscodeError | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (err) {
        child.kill("SIGKILL");
        reader.cancel().catch(() => undefined);
        reject(err);
      } else resolve(inBytes);
    };
    const timer = setTimeout(() => {
      timedOut = true;
      finish(new TranscodeError("timeout"));
    }, Math.max(1_000, timeoutMs));
    child.on("error", () => finish(new TranscodeError("no_ffmpeg")));
    child.on("exit", (code) => {
      if (timedOut) return;
      if (inputFailed) return finish(new TranscodeError("input"));
      finish(code === 0 ? null : new TranscodeError("ffmpeg"));
    });
    child.stdin.on("error", () => undefined); // ffmpeg закрыл вход раньше (битый файл) — ответ даст код выхода
    void (async () => {
      try {
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          if (settled || child.stdin.destroyed) return;
          inBytes += value.length;
          if (!child.stdin.write(value)) await new Promise<void>((ok) => child.stdin.once("drain", ok).once("close", ok));
        }
        child.stdin.end();
      } catch {
        // поток записи оборвался (хранилище, расшифровка) — копия из обрезка не нужна: убиваем ffmpeg
        inputFailed = true;
        child.kill("SIGKILL");
      }
    })();
  });
}

/**
 * А1 (#1519, аудиокнига): временная папка (0700) в памяти (/dev/shm) или во временной папке ОС — для сборок из нескольких
 * входов (склейка главы, .m4b). Вызывающий удаляет её в finally сразу после чтения выхода (`rm -rf`).
 */
export async function scratchDir(prefix: string): Promise<string> {
  const dir = await mkdtemp(join(await scratchRoot(), `kniga-${prefix}-`));
  await chmod(dir, 0o700).catch(() => undefined);
  return dir;
}

/**
 * А1: ffmpeg над файлами временной папки (вход и выход — файлы; протоколы — только file и pipe, без сети). stderr не
 * печатаем; ошибка — TranscodeError с кодом. `stderr: true` — вернуть хвост stderr (замер громкости ebur128 — числа, без путей).
 */
export function runFfmpeg(bin: string, args: string[], timeoutMs: number, o: { stderr?: boolean } = {}): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const child = spawn(bin, args, { stdio: ["ignore", "ignore", o.stderr ? "pipe" : "ignore"], env: childEnv() });
    let err = "";
    let done = false;
    const finish = (e: TranscodeError | null) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      if (e) {
        child.kill("SIGKILL");
        reject(e);
      } else resolve(err);
    };
    const timer = setTimeout(() => finish(new TranscodeError("timeout")), Math.max(1_000, timeoutMs));
    child.stderr?.on("data", (d: Buffer) => {
      err = (err + d.toString("utf8")).slice(-8_000);
    });
    child.on("error", () => finish(new TranscodeError("no_ffmpeg")));
    child.on("exit", (code) => finish(code === 0 ? null : new TranscodeError("ffmpeg")));
  });
}
