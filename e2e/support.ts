// Помощники e2e (I13): тестовые аудио, заглушка микрофона, вход по PIN.
import { expect, type Locator, type Page } from "@playwright/test";
import { E2E_ENV } from "./env";
import { pgQuery, plainDb } from "./plain-db";

export { E2E_ENV };

/**
 * WAV (8 кГц, моно, 16 бит) с тихим тоном. Файл строим в памяти — бинарники в репозиторий не кладём.
 * Длительность важна: заглушка ИИ «слышит» в записи ≤ 3 с короткий ответ (→ уточнение), длиннее — полный рассказ.
 * Если браузер не прочитает длительность, сервер оценит её по размеру (≈ 8 КБ/с) — та же сторона порога.
 */
export function wav(seconds: number): Buffer {
  const rate = 8000;
  const n = Math.round(rate * seconds);
  const buf = Buffer.alloc(44 + n * 2);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + n * 2, 4);
  buf.write("WAVEfmt ", 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(1, 22); // моно
  buf.writeUInt32LE(rate, 24);
  buf.writeUInt32LE(rate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.round(1200 * Math.sin((2 * Math.PI * 220 * i) / rate)), 44 + i * 2);
  return buf;
}

export const audioFile = (name: string, seconds: number) => ({ name, mimeType: "audio/wav", buffer: wav(seconds) });

/**
 * Заглушка микрофона для киоска (там нет «загрузить файл»): getUserMedia → фейковый поток,
 * MediaRecorder → по «Готово» отдаёт WAV. Настоящую запись через MediaRecorder проверяем руками на устройстве.
 */
export async function fakeMicrophone(page: Page) {
  await page.addInitScript((b64: string) => {
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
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
      constructor(_stream: unknown, opts?: { mimeType?: string }) {
        this.mimeType = opts?.mimeType ?? "audio/mp4";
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
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: { getUserMedia: async () => new FakeStream(), enumerateDevices: async () => [] },
    });
    Object.defineProperty(window, "MediaRecorder", { configurable: true, writable: true, value: FakeRecorder });
  }, wav(1).toString("base64"));
}

/** Шапка сайта v3 (#1219): на узком экране язык, «Войти» и разделы — в меню. Нет кнопки меню (широко или прежняя шапка) — ничего. */
export async function openSiteMenu(page: Page) {
  const button = page.getByTestId("site-menu-button");
  if (!(await button.isVisible())) return;
  if ((await page.getByTestId("site-menu").getAttribute("open")) === null) await button.click();
}

/** Ссылка шапки на анкету: в меню телефона — «Создать книгу», в строке компьютера — «Начать». */
export async function headerStart(page: Page) {
  await openSiteMenu(page);
  const menu = page.getByTestId("site-menu-button");
  const row = (await menu.count()) > 0 && !(await menu.isVisible()); // шапка v3 шире 820 px
  return page.getByRole("banner").getByRole("link", { name: row ? "Начать" : "Создать книгу", exact: true });
}

/** Страница главы на другом языке: на телефоне — вкладкой, шире 768 px обе страницы уже рядом (что она видна, проверяет спек). */
export async function showLang(page: Page, name: string) {
  const tab = page.getByRole("tab", { name });
  if (await tab.isVisible()) await tab.click();
}

/** «Записать» через заглушку: старт → подождать → «Готово». */
export async function recordWithMic(page: Page, startLabel: string, ms: number) {
  await page.getByRole("button", { name: startLabel }).click();
  await expect(page.getByRole("button", { name: "Готово" })).toBeVisible();
  await page.waitForTimeout(ms);
  await page.getByRole("button", { name: "Готово" }).click();
}

/**
 * #816 (send_on_done): «Готово» после 5 секунд записи само отправит рассказ через 10. Тест проверяет не это, а запись могла затянуться —
 * сразу «Отменить», дальше прежняя карточка «Запись готова». Сам отсчёт — send-on-done.family и centers-tablet.kiosk.
 */
export async function holdAutoSend(page: Page) {
  const cancel = page.getByTestId("record-auto-cancel");
  await page.addLocatorHandler(cancel, async () => void (await cancel.click()));
}

/** Вход по ADMIN_PIN (если ещё не вошли); форма — на /admin, закрытые страницы ведут туда же. Кабинет центра — centerLogin (А1е: свой PIN). */
export async function adminLogin(page: Page, path: string) {
  await page.goto(path);
  const pin = page.getByLabel("PIN администратора");
  if (await pin.isVisible().catch(() => false)) {
    await pin.fill(E2E_ENV.ADMIN_PIN);
    await page.getByRole("button", { name: "Войти" }).click();
    await expect(pin).toBeHidden();
  }
}

/** 3А: меню админки. Телефон — «Меню» раскрывает все разделы сразу; широкий экран — раздел, потом его пункт (у раздела из одного пункта второго шага нет). */
export async function adminMenu(page: Page, section: string, item: string) {
  const nav = page.getByTestId("admin-nav");
  const menu = page.getByTestId("admin-menu");
  if (await menu.isVisible()) {
    if ((await menu.getAttribute("open")) === null) await menu.locator("summary").click();
    await menu.getByRole("link", { name: item, exact: true }).click();
    return;
  }
  await nav.getByRole("link", { name: section, exact: true }).click();
  if (item !== section) await page.getByTestId("admin-nav-items").getByRole("link", { name: item, exact: true }).click();
}

/**
 * А1е: вход в кабинет центра (/center, /center/…) по CENTER_PIN (если ещё не вошли). А2: форма кода — на /center/aknc (флаг centers_v1);
 * флаг выключен — этот адрес ведёт на /center, форма там.
 */
export async function centerLogin(page: Page, path = "/center") {
  await page.goto("/center/aknc");
  const pin = page.getByLabel("PIN центра");
  if (await pin.isVisible().catch(() => false)) {
    await pin.fill(E2E_ENV.CENTER_PIN);
    await page.getByRole("button", { name: "Войти", exact: true }).click();
    await expect(pin).toBeHidden();
    await page.waitForURL(/\/center$/); // форма сама ведёт в кабинет: свой переход раньше времени она бы перебила
  }
  await page.goto(path);
}

/**
 * А1е: id семьи по названию книги — локальная база e2e (service-ключ, как в book-nav.family.spec). В /admin/families
 * имён больше нет (псевдонимы), карточку ищем по data-family.
 */
export async function familyIdByName(name: string): Promise<string> {
  const { createClient } = await import("@supabase/supabase-js");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("e2e: нужны NEXT_PUBLIC_SUPABASE_URL и SUPABASE_SERVICE_ROLE_KEY (локальный supabase)");
  const d = createClient(url, key, { auth: { persistSession: false } });
  let id: string | null = null;
  await expect(async () => {
    const { data, error } = await d.from("families").select("id").eq("name", name).order("created_at", { ascending: false }).limit(1);
    if (error) throw new Error(error.message);
    id = (data?.[0] as { id: string } | undefined)?.id ?? null;
    expect(id, `семья «${name}» в базе`).toBeTruthy();
  }).toPass({ timeout: 15_000 });
  return id!;
}

/**
 * А1б: id семьи по токену ссылки — как сайт: HMAC(TOKEN_PEPPER e2e, токен) → family_tokens; без строки-хэша —
 * families.access_token (семьи, вставленные тестом напрямую). Открытого токена у семей с /start в базе нет.
 */
export async function familyIdByToken(token: string): Promise<string> {
  const { hashToken } = await import("../lib/db/token-core");
  // С2: сайт на обычном Postgres (workflow kz1)
  if (plainDb()) {
    const [row] = await pgQuery<{ family_id: string }>("select family_id from public.family_tokens where token_hash = $1", [hashToken(token, E2E_ENV.TOKEN_PEPPER)]);
    if (!row) throw new Error("e2e: семья по ссылке не найдена");
    return row.family_id;
  }
  const { createClient } = await import("@supabase/supabase-js");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("e2e: нужны NEXT_PUBLIC_SUPABASE_URL и SUPABASE_SERVICE_ROLE_KEY (локальный supabase)");
  const d = createClient(url, key, { auth: { persistSession: false } });
  const byHash = await d.from("family_tokens").select("family_id").eq("token_hash", hashToken(token, E2E_ENV.TOKEN_PEPPER)).maybeSingle();
  if (byHash.data) return (byHash.data as { family_id: string }).family_id;
  const { data, error } = await d.from("families").select("id").eq("access_token", token).single();
  if (error || !data) throw new Error(`e2e: семья по ссылке не найдена: ${error?.message ?? "нет строки"}`);
  return (data as { id: string }).id;
}

/** Страница меняется на сервере (конвейер, перевод) — перезагружаем, пока не появится нужное. */
export async function reloadUntil(page: Page, check: () => Promise<void>, timeout = 60_000) {
  await expect(async () => {
    await page.reload();
    await check();
  }).toPass({ timeout, intervals: [1000, 2000, 3000] });
}

/**
 * #414 п. 5 (флаг interview_ux — в e2e включены все флаги): после законченной главы экран записи показывает
 * «Посмотреть главу» и «Следующий вопрос». Звать после «Спасибо! … сохранено.»: ждём экран главы или следующий
 * вопрос; экран главы — нажимаем «Следующий вопрос» (или «Дальше», если вопросы кончились).
 */
export async function continueAfterChapter(page: Page, opts: { not?: string; timeout?: number } = {}) {
  const next = page.getByRole("button", { name: /^(Следующий вопрос|Дальше)$/ });
  let h1 = page.getByRole("heading", { level: 1 });
  if (opts.not) h1 = h1.filter({ hasNotText: opts.not }); // старый вопрос ещё на экране — не он
  await expect(next.or(h1).first()).toBeVisible({ timeout: opts.timeout ?? 60_000 });
  if (await next.isVisible()) await next.click();
}

/**
 * Первая ссылка на рассказ на странице (страница раздела /f/<токен>/chapter/<раздел>). #515: рассказы в разделах без
 * сквозных номеров, поэтому ищем по ссылке на страницу рассказа.
 */
export function firstStoryLink(page: Page) {
  return page.locator('main a[href^="/chapter/"]').first();
}

/**
 * Чат 2C-7 (#922): страница семьи /f — хаб книги у всех. Рассказы — на странице раздела: хаб → первый раздел оглавления,
 * в котором что-то есть (ждём, пока он появится) → страница раздела. Вызывать на хабе.
 */
export async function openFirstSection(page: Page) {
  const section = page.getByTestId("toc").locator('li:not([data-status="none"]) a').first();
  await reloadUntil(page, () => expect(section).toBeVisible({ timeout: 2000 }));
  await section.click();
  await expect(page.getByTestId("section-page")).toBeVisible();
}

/**
 * Чат 2C-7: приветствие рассказчика (бывший флаг welcome_intro) — у каждой новой семьи. Спеки, которые проверяют не его,
 * отмечают его пройденным тем же вызовом, что кнопка «К первому вопросу» (POST /api/welcome done), и идут с хаба прямо к
 * первому вопросу. Само приветствие проверяют welcome.family.spec и v2plus-family.prod.spec. Вызывать на хабе /f/<токен>.
 */
export async function skipWelcome(page: Page, token: string) {
  const res = await page.request.post("/api/welcome", { headers: { "x-family-token": token }, data: { action: "done" } });
  expect(res.ok(), `/api/welcome done: ${res.status()}`).toBe(true);
}

export async function startFirstStory(page: Page) {
  const token = /^\/f\/([^/?#]+)/.exec(new URL(page.url()).pathname)?.[1];
  expect(token, "startFirstStory: нужна страница семьи /f/<токен>").toBeTruthy();
  await skipWelcome(page, decodeURIComponent(token!));
  await page.reload(); // хаб без приветствия: обычная ссылка «Записать первый рассказ»
  await page.getByRole("link", { name: "Записать первый рассказ" }).click();
}

/** #572: что «сыграл» звук-заглушка iosAudio: ссылки (кроме тихого файла разблокировки) и сколько раз глушили. */
export type AudioLog = { plays: string[]; pauses: number };

/**
 * #572: HTMLAudioElement как в iPhone Safari (#413): play() без жеста → NotAllowedError; play() в жесте разблокирует
 * (дальше играет и без жеста); «играет» 4 с (тихий data:-файл — 50 мс), события playing / ended; pause() останавливает.
 * Лог — window.__audio (audioLog).
 */
export async function iosAudio(page: Page) {
  await page.addInitScript(() => {
    const log = { plays: [] as string[], pauses: 0 };
    (window as unknown as { __audio: typeof log }).__audio = log;
    let gesture = false;
    let unlocked = false;
    const mark = () => {
      gesture = true;
      setTimeout(() => (gesture = false), 0);
    };
    for (const g of ["pointerdown", "click", "touchend"]) window.addEventListener(g, mark, true);
    type S = { paused: boolean; ended: boolean; t?: ReturnType<typeof setTimeout> };
    const st = new WeakMap<HTMLMediaElement, S>();
    Object.defineProperty(HTMLMediaElement.prototype, "paused", {
      configurable: true,
      get(this: HTMLMediaElement) {
        return st.get(this)?.paused ?? true;
      },
    });
    Object.defineProperty(HTMLMediaElement.prototype, "ended", {
      configurable: true,
      get(this: HTMLMediaElement) {
        return st.get(this)?.ended ?? false;
      },
    });
    HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
      if (gesture) unlocked = true;
      if (!unlocked) return Promise.reject(new DOMException("play() без жеста", "NotAllowedError"));
      const old = st.get(this);
      if (old?.t) clearTimeout(old.t);
      const s: S = { paused: false, ended: false };
      st.set(this, s);
      const src = this.src;
      const silent = src.startsWith("data:") && src.length < 2000;
      if (!silent) log.plays.push(src);
      setTimeout(() => !s.paused && this.dispatchEvent(new Event("playing")), 10);
      s.t = setTimeout(
        () => {
          if (s.paused) return;
          s.paused = true;
          s.ended = true;
          this.dispatchEvent(new Event("ended"));
        },
        silent ? 50 : 4000,
      );
      return Promise.resolve();
    };
    HTMLMediaElement.prototype.pause = function (this: HTMLMediaElement) {
      const s = st.get(this);
      if (!s || s.paused) return;
      s.paused = true;
      if (s.t) clearTimeout(s.t);
      log.pauses += 1;
      this.dispatchEvent(new Event("pause"));
    };
  });
}

export async function audioLog(page: Page): Promise<AudioLog> {
  return page.evaluate(() => (window as unknown as { __audio?: { plays: string[]; pauses: number } }).__audio ?? { plays: [], pauses: 0 });
}

/**
 * #577 (флаг consent_v2 — в e2e включены все флаги): на /start галочка «Рассказчик знает, что его рассказ записывается
 * для семейной книги, и согласен»; без неё «Создать книгу» недоступна. Голосового согласия в пути нет — после создания
 * книги сразу «Записать первый рассказ».
 */
export async function agreeConsent(page: Page) {
  await page.getByRole("checkbox", { name: /знает, что (его|её|его \(её\)) рассказ записывается/ }).check();
  await skipOwnerEmail(page);
}

/** П1 (start_short): языки и традиции на /start — одной строкой; карточка с листами — по «Изменить». Прежняя форма — ничего не делаем. */
export async function openStartCard(page: Page) {
  await startFormReady(page); // до гидрации «Изменить» ещё не нажимается
  const change = page.getByTestId("start-fit-change");
  if (await change.count()) await change.click();
}

/** П1 (start_short): год, место, фото и дата подарка на /start свёрнуты — раскрыть. Прежняя форма — ничего не делаем. */
export async function openStartMore(page: Page) {
  const more = page.getByTestId("start-more");
  if ((await more.count()) && !(await more.evaluate((d) => (d as HTMLDetailsElement).open))) await more.locator("summary").click();
}

/**
 * S1б (флаг accounts_v1): на /start поле «Ваша почта» обязательно — или «Позже». Сценарии, которым вход не нужен,
 * жмут «Позже» (поля нет — флаг выключен или вход не настроен — ничего не делаем). Вход — e2e/accounts.family.spec.ts.
 */
export async function skipOwnerEmail(page: Page) {
  const later = page.getByTestId("start-email-later");
  if (await later.isVisible()) await later.click();
}

/**
 * #819: форма /start ожила — гидрация прошла и набранное до неё перенесено в состояние (`useStartDraft` ставит
 * `form[data-ready]`). Тест, который печатает сразу после goto, ждёт её, чтобы не зависеть от скорости загрузки JS.
 */
export async function startFormReady(page: Page) {
  await expect(page.locator("form[data-ready]")).toHaveCount(1);
}

/** #819: «медленный телефон» — держим все скрипты страницы (HTML уже на экране); вернёт функцию, которая их отпускает. */
export async function holdScripts(page: Page): Promise<() => void> {
  let open!: () => void;
  const gate = new Promise<void>((r) => (open = r));
  await page.route("**/*", async (route) => {
    if (route.request().resourceType() === "script") await gate;
    await route.fallback();
  });
  return () => open();
}

/**
 * Галочка до гидрации. Страница ещё достраивается, а WebKit без скриптов может не рисовать кадры (#1220): нажатие по координатам
 * (`check({ force: true })`) тогда иногда уходит мимо, и отметка не ставится. Нажимаем сам элемент, как openFold, и проверяем, что отметка встала.
 */
export async function checkEarly(box: Locator) {
  await expect(async () => {
    if (!(await box.isChecked({ timeout: 2_000 }))) await box.evaluate((el: HTMLElement) => el.click());
    expect(await box.isChecked()).toBe(true);
  }).toPass({ timeout: 30_000 });
}

/**
 * #1243: форма с кнопкой, которая включается по состоянию поля. Открыть страницу при задержанных скриптах, набрать (`type`),
 * проверить, что кнопка выключена (серверная разметка), отпустить скрипты — после гидрации кнопка должна включиться.
 */
export async function typedEarly(page: Page, url: string, button: Locator, type: () => Promise<void>, wait: { timeout?: number } = {}) {
  // #2119: блоки раскрываются анимацией (app/globals.css, details::details-content), а WebKit в CI при придержанных скриптах
  // кадров не рисует (#1220) — поле оставалось невидимым все 10 с. Проверяем гидрацию, не движение: экран без анимации.
  await page.emulateMedia({ reducedMotion: "reduce" });
  const release = await holdScripts(page);
  try {
    await page.goto(url, { waitUntil: "commit" });
    await type();
    await expect(button).toBeDisabled(); // JS задержан — это серверная разметка
    release();
    await expect(button).toBeEnabled(wait);
  } finally {
    release();
  }
}

/**
 * #851 п. 3 (флаг touch_name_guard; в e2e FLAGS_ON не задан → включён): плашка после записи. Перед уточнением —
 * «Записали.», перед новым вопросом — «Спасибо! Рассказ сохранён.» (после уточнения — «Дополнение сохранено.»); ставит
 * её ответ интервью, а не загрузка — ждём дольше. Проект prod (без флагов) проверяет прежние тексты дословно.
 */
export const SAVED = /^(Спасибо! Рассказ сохранён\.|Записали\.)$/;
export const SAVED_ADD = /^(Спасибо! Дополнение сохранено\.|Записали\.)$/;
export const SAVED_ANY = /^(Спасибо! (Рассказ сохранён|Дополнение сохранено)\.|Записали\.)$/;
export const SAVED_WAIT = { timeout: 60_000 } as const;

/** С1 (country_gate_v1): на планшете сначала «Где живёт рассказчик?» (подставлена страна центра), потом карточка старейшины. */
export async function kioskCountry(page: Page) {
  await page.getByTestId("kiosk-country-next").click();
  await expect(page.getByTestId("kiosk-country-value")).toContainText("Казахстан");
}
