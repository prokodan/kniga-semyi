// Б5, П1 (#2064): счётчик пути — сколько человек нажимает, вводит и решает на каждом экране, и что на экране видно. Только для осмотра.
import type { Locator, Page } from "@playwright/test";
import { E2E_ENV, wav } from "../support";
import type { Osm } from "./stand";

type Row = { ekran: string; nazhatiya: string[]; polya: string[]; resheniya: string[]; vidno?: unknown };

export class Schet {
  rows: Row[] = [];
  constructor(
    private osm: Osm,
    private put: string,
    public page: Page,
  ) {}
  private get cur() {
    return this.rows.at(-1)!;
  }

  /** Новый экран: act — как на него попали (нажатия внутри act идут прошлому экрану). resheniya — что человек выбирает здесь. */
  async ekran(name: string, act: () => Promise<unknown>, resheniya: string[] = []) {
    await this.osm.step(`${this.put}: ${name}`, act, { page: this.page });
    const vidno = await this.page.evaluate(vidnoe).catch(() => null);
    this.rows.push({ ekran: name, nazhatiya: [], polya: [], resheniya });
    this.osm.note(`ВИДНО ${JSON.stringify(vidno)}`);
  }
  async tap(l: Locator, name?: string) {
    const text = name ?? ((await l.first().innerText().catch(() => "")) || "?").replace(/\s+/g, " ").trim().slice(0, 50);
    await l.first().click();
    this.cur.nazhatiya.push(text);
  }
  async check(l: Locator, name: string) {
    await l.first().check();
    this.cur.nazhatiya.push(`☑ ${name}`);
  }
  async fill(l: Locator, value: string, name: string) {
    await l.first().fill(value);
    this.cur.polya.push(name);
  }
  /** Код с экрана тестового сайта: человек берёт его из письма. */
  async code() {
    const strong = this.page.getByTestId("dev-code").locator("strong");
    await strong.waitFor();
    const code = ((await strong.textContent()) ?? "").trim();
    this.osm.secret(code);
    const input = this.page.getByTestId("auth-code");
    const auto = (await input.getAttribute("data-auto")) !== null; // steps_forward: вход сам после шестой цифры
    await this.fill(input, code, "код из письма");
    if (!auto) await this.tap(this.page.getByTestId("auth-verify"));
  }
  itog() {
    const s = this.rows.map((r) => ({ e: r.ekran, n: r.nazhatiya, p: r.polya, r: r.resheniya }));
    const sum = (k: "n" | "p" | "r") => s.reduce((a, x) => a + x[k].length, 0);
    this.osm.note(`ИТОГ ${this.put} | экранов ${s.length} | нажатий ${sum("n")} | полей ${sum("p")} | решений ${sum("r")}`);
    for (const x of s) this.osm.note(`СЧЁТ ${JSON.stringify(x)}`);
  }
}

/** Что видно на экране: заголовки, кнопки, ссылки, поля, сколько слов и на сколько экранов тянется. */
function vidnoe() {
  const shown = (el: Element) => {
    const r = el.getBoundingClientRect();
    const c = getComputedStyle(el);
    return r.width > 1 && r.height > 1 && c.visibility !== "hidden" && c.opacity !== "0";
  };
  const txt = (el: Element) => (el.getAttribute("aria-label") ?? el.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 70);
  const where = (el: Element) => (el.getBoundingClientRect().top + scrollY >= innerHeight ? "↓" : "");
  const all = (sel: string) => [...document.querySelectorAll(sel)].filter(shown);
  return {
    zagolovki: all("h1,h2,h3").map((e) => where(e) + txt(e)),
    knopki: all("button,summary,[role=button]").map((e) => where(e) + txt(e)),
    ssylki: all("a[href]").map((e) => where(e) + txt(e)),
    polya: all("input:not([type=hidden]),select,textarea").map((e) => {
      const i = e as HTMLInputElement;
      return `${where(e)}${i.type}${i.required ? "*" : ""}: ${(i.labels?.[0]?.textContent ?? i.name ?? "").replace(/\s+/g, " ").trim().slice(0, 60)}`;
    }),
    slov: (document.body.innerText.match(/[\p{L}]{2,}/gu) ?? []).length,
    ekranov: Math.round((document.documentElement.scrollHeight / innerHeight) * 10) / 10,
  };
}

/** Микрофон-заглушка, как fakeMicrophone в support.ts, но с записью нужной длины: дольше 3 с — рассказ, а не короткий ответ. */
export async function mikrofon(page: Page, seconds = 8) {
  await page.addInitScript((b64: string) => {
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const track = () => ({ kind: "audio", enabled: true, readyState: "live", onended: null, onmute: null, stop() {}, addEventListener() {}, removeEventListener() {}, getSettings: () => ({}) });
    const make = () => {
      const t = [track()];
      return { active: true, getTracks: () => t, getAudioTracks: () => t };
    };
    class Rec {
      static isTypeSupported(m: string) {
        return /^audio\/(mp4|webm)/.test(m);
      }
      state = "inactive";
      mimeType: string;
      ondataavailable: ((e: { data: Blob }) => void) | null = null;
      onstop: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(_s: unknown, o?: { mimeType?: string }) {
        this.mimeType = o?.mimeType ?? "audio/mp4";
      }
      start() {
        this.state = "recording";
      }
      pause() {
        this.state = "paused";
      }
      resume() {
        this.state = "recording";
      }
      requestData() {}
      stop() {
        if (this.state === "inactive") return;
        this.state = "inactive";
        const data = new Blob([bytes], { type: this.mimeType.split(";")[0] });
        setTimeout(() => {
          this.ondataavailable?.({ data });
          this.onstop?.();
        }, 0);
      }
    }
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: async () => make(), enumerateDevices: async () => [] } });
    Object.defineProperty(window, "MediaRecorder", { configurable: true, writable: true, value: Rec });
  }, wav(seconds).toString("base64"));
}

export const PEPPER = E2E_ENV.TOKEN_PEPPER;
