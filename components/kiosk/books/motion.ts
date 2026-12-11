// К2: движение книг киоска — общее у «Показа 2.0» и архива с читалкой (флаги kiosk_show_v2, kiosk_archive_v2).
// Только transform / opacity через Web Animations API, без библиотек. will-change ставится на время анимации и снимается
// сразу после (иначе слой так и остаётся растром того масштаба, в котором его застали, и текст «мылится»).
// Анимация, дойдя до конца, переносит итог в style и снимается: в Safari завершённые fill: forwards копятся часами.

export const EASE = "cubic-bezier(0.65, 0, 0.35, 1)";
/** Мягкий выход — для доводки страницы после свайпа */
export const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";

export const STOP = Symbol("stop");

const camel = (k: string) => k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);

/** Таймеры, кадры и анимации одного экрана — гасятся разом (kill) при уходе. */
export class Ctl {
  dead = false;
  private timers = new Set<number>();
  private frames = new Set<number>();
  private anims = new Set<Animation>();
  private wake: (() => void) | null = null;

  wait(ms: number): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.dead) return reject(STOP);
      const t = window.setTimeout(() => {
        this.timers.delete(t);
        if (this.dead) reject(STOP);
        else resolve();
      }, Math.max(0, ms));
      this.timers.add(t);
    });
  }

  /** Пауза, которую можно прервать poke(): true — разбудили раньше срока. */
  nap(ms: number): Promise<boolean> {
    return new Promise((resolve, reject) => {
      if (this.dead) return reject(STOP);
      let done = false;
      let t = 0;
      const finish = (poked: boolean) => {
        if (done) return;
        done = true;
        clearTimeout(t);
        this.timers.delete(t);
        if (this.wake === wake) this.wake = null;
        if (this.dead) reject(STOP);
        else resolve(poked);
      };
      const wake = () => finish(true);
      t = window.setTimeout(() => finish(false), Math.max(0, ms));
      this.timers.add(t);
      this.wake = wake;
    });
  }

  /** Разбудить текущий nap (ручное листание). */
  poke() {
    this.wake?.();
  }

  /** Два кадра — React успел нарисовать новое состояние. */
  frame(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.dead) return reject(STOP);
      const a = requestAnimationFrame(() => {
        this.frames.delete(a);
        const b = requestAnimationFrame(() => {
          this.frames.delete(b);
          if (this.dead) reject(STOP);
          else resolve();
        });
        this.frames.add(b);
      });
      this.frames.add(a);
    });
  }

  /** Анимация до конца; итог — в style элемента, сама анимация снимается; will-change — только пока идёт. */
  async animate(el: HTMLElement | null | undefined, frames: Keyframe[], opts: KeyframeAnimationOptions): Promise<void> {
    if (this.dead) throw STOP;
    if (!el || typeof el.animate !== "function") return;
    const props = [...new Set(frames.flatMap((f) => Object.keys(f)).filter((k) => k === "transform" || k === "opacity"))];
    el.style.willChange = props.join(", ");
    const a = el.animate(frames, { ...opts, fill: "forwards" });
    this.anims.add(a);
    try {
      await a.finished;
    } catch {
      // снята (kill) — ниже STOP
    } finally {
      this.anims.delete(a);
    }
    if (this.dead) throw STOP;
    const end = frames[frames.length - 1] ?? {};
    for (const [k, v] of Object.entries(end)) {
      if (k === "offset" || k === "easing" || k === "composite" || v == null) continue;
      el.style.setProperty(k === "transform" || k === "opacity" ? k : camel(k), String(v));
    }
    a.cancel();
    el.style.willChange = "";
  }

  kill() {
    this.dead = true;
    for (const t of this.timers) clearTimeout(t);
    for (const f of this.frames) cancelAnimationFrame(f);
    for (const a of this.anims) a.cancel();
    this.timers.clear();
    this.frames.clear();
    this.anims.clear();
    this.wake = null;
  }
}

export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * FLIP: книга уже нарисована в финальном размере (box — её разворот, обложка — в нём со сдвигом coverX), а начинается
 * с места и размера обложки на полке (from). Возвращает transform «как на полке» при transform-origin 0 0 — его
 * анимируют к none. Масштаб всегда ≤ 1 у финала: растр не растягивается, текст на развороте чёткий (не «мыло»).
 */
export function flipFrom(from: Box, box: Box, coverX: number, coverW: number): string {
  const s = from.height / Math.max(1, box.height);
  const sx = from.width / Math.max(1, coverW);
  const k = Number.isFinite(s) && s > 0 ? s : Number.isFinite(sx) && sx > 0 ? sx : 1;
  const tx = from.left - box.left - k * coverX;
  const ty = from.top - box.top;
  return `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${k.toFixed(4)})`;
}

export const IDENTITY = "translate(0px, 0px) scale(1)";

/** Шрифты страниц (Noto Serif / KR) — до первой анимации, не дольше limit: без подмены шрифта посреди раскрытия. */
export async function fontsReady(limit = 2500): Promise<void> {
  const fonts = typeof document !== "undefined" ? document.fonts : undefined;
  if (!fonts) return;
  const load = Promise.all([
    fonts.load('400 1em "Noto Serif"', "Книга семьи"),
    fonts.load('400 1em "Noto Serif KR"', "가족 이야기"),
  ])
    .then(() => fonts.ready)
    .catch(() => undefined);
  await Promise.race([load, new Promise((r) => setTimeout(r, limit))]);
}

export const reducedMotion = (): boolean => typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
