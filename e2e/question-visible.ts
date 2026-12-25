// А3 (#1876): общее для спеков «вопрос и «Прослушать вопрос» видны целиком при записи» — семья (question-visible.family.spec),
// киоск (question-visible.kiosk.spec), «как в проде» (question-visible.prod.spec). Вопрос подменяем в ответе POST /api/sessions
// самым длинным из банка на нужном языке: такой вопрос и закрывала нижняя панель записи.
import { expect, type Page } from "@playwright/test";
import { GENERAL_QUESTIONS } from "@/content/packs/general/questions";

export interface Size {
  width: number;
  height: number;
}

/** Телефон — высота, которая остаётся в Safari с панелями (390×664), и весь экран; планшеты — iPad и Android. */
export const PHONES: readonly Size[] = [
  { width: 390, height: 664 },
  { width: 390, height: 844 },
  { width: 360, height: 640 },
  { width: 750, height: 342 },
  { width: 844, height: 390 },
];
export const TABLETS: readonly Size[] = [
  { width: 820, height: 1180 },
  { width: 820, height: 992 },
  { width: 1180, height: 820 },
  { width: 1180, height: 700 },
  { width: 800, height: 1280 },
  { width: 1280, height: 800 },
  { width: 1024, height: 768 },
];

/** Самый длинный вопрос банка на языке. */
export function longestQuestion(lang: "ru" | "ko" | "kk" | "en" | "uk" | "tr"): string {
  const all = GENERAL_QUESTIONS.map((q) => (q.text as Record<string, string | undefined>)[lang]).filter((t): t is string => Boolean(t));
  return all.sort((a, b) => b.length - a.length)[0]!;
}

/** Длиннее, чем в банке: так формулирует вопрос интервьюер (связка с прошлым рассказом внутри вопроса). */
export const EXTRA_LONG =
  "Вы рассказывали, что после переезда ваша мама долго искала работу, а вы с братом оставались у соседей. Каким был обычный день в том доме — от утра и до самого вечера?";

/** Ответ POST /api/sessions — с нашим текстом вопроса. Возвращает функцию «сменить текст» (до следующей загрузки). */
export async function fakeQuestion(page: Page, text: string): Promise<(t: string) => void> {
  let now = text;
  await page.route(/\/api\/sessions$/, async (route) => {
    if (route.request().method() !== "POST") return route.fallback();
    const res = await route.fetch();
    const body = (await res.json()) as { question?: Record<string, unknown> };
    if (body.question) body.question = { ...body.question, ru: now };
    await route.fulfill({ response: res, json: body });
  });
  return (t) => {
    now = t;
  };
}

export async function hideMicHint(page: Page) {
  await page.addInitScript(() => {
    try {
      localStorage.setItem("ks:mic-hint-hidden", "1");
    } catch {
      /* нет localStorage — подсказка покажется */
    }
  });
}

export const LISTEN = "record-listen";
const MAIN_BUTTONS = "[data-testid=record-start], [data-testid=record-done], [data-testid=record-send], [data-testid=record-auto-cancel]";

/** Что закрыто или за краем экрана — без прокрутки рукой, как увидел рассказчик. Пусто — всё видно. */
async function hidden(page: Page, listen: string): Promise<{ question: string[]; button: string[]; note: string }> {
  return page.evaluate(
    ([listenId, main]) => {
      const H = window.innerHeight;
      const W = window.innerWidth;
      const look = (el: Element | null, name: string): string[] => {
        if (!el) return [`нет на экране: ${name}`];
        const r = el.getBoundingClientRect();
        const box = `${Math.round(r.top)}…${Math.round(r.bottom)} из ${H}`;
        if (r.top < -0.5 || r.bottom > H + 0.5 || r.left < -0.5 || r.right > W + 0.5) return [`${name} за краем: ${box}`];
        // закрыт чужим слоем: точки по верхней и нижней кромке должны попадать в сам элемент
        const pts = [0.02, 0.5, 0.98].flatMap((x) => [0.04, 0.5, 0.96].map((y) => [r.left + r.width * x, r.top + r.height * y] as const));
        const over = pts.filter(([x, y]) => {
          const top = document.elementsFromPoint(x, y).find((e) => getComputedStyle(e).pointerEvents !== "none");
          return top && top !== el && !el.contains(top) && !top.contains(el);
        });
        return over.length ? [`${name} закрыт: ${box}, точек ${over.length} из ${pts.length}`] : [];
      };
      const h1 = document.querySelector("main h1");
      const dock = document.querySelector("[data-testid=record-dock]");
      const px = h1 ? Math.round(parseFloat(getComputedStyle(h1).fontSize)) : 0;
      return {
        question: [...look(h1, "вопрос"), ...look(document.querySelector(`[data-testid=${listenId}]`), "«Прослушать»")],
        button: look(document.querySelector(main!), "главная кнопка"),
        note: `кегль ${px}, прокрутка ${Math.round(window.scrollY)}${dock ? `, панель ${Math.round(dock.getBoundingClientRect().top)}…${Math.round(dock.getBoundingClientRect().bottom)}` : ""}`,
      };
    },
    [listen, MAIN_BUTTONS] as const,
  );
}

/** Все размеры в текущем состоянии. `strictButton: false` — главную кнопку только пишем в лог (крупный шрифт, очень длинный вопрос). */
export async function visibleAt(page: Page, sizes: readonly Size[], where: string, o: { listen?: string; strictButton?: boolean; shot?: readonly string[]; dir?: string } = {}) {
  for (const size of sizes) {
    await page.setViewportSize(size);
    // поворот экрана: resize приходит со следующим кадром, а в CI кадр бывает долгим — ждём сам кадр, потом подгонку
    await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))));
    await page.waitForTimeout(150);
    const v = await hidden(page, o.listen ?? LISTEN);
    const name = `${where} · ${size.width}×${size.height}`;
    console.log(`A3 ${v.question.length ? "✘" : "✓"}${v.button.length ? "кнопка✘" : ""} ${name}: ${[...v.question, ...v.button].join("; ") || "видно"} (${v.note})`);
    if (o.shot?.includes(`${size.width}x${size.height}`)) await shot(page, `${o.dir ?? "family"}-${where.replace(/[^\p{L}\d]+/gu, "-")}-${size.width}x${size.height}`);
    expect.soft(v.question, name).toEqual([]);
    if (o.strictButton !== false) expect.soft(v.button, name).toEqual([]);
  }
}

async function shot(page: Page, name: string) {
  await page.screenshot({ path: `e2e-screens/question-visible/${name}.jpg`, type: "jpeg", quality: 45, scale: "css" });
}

/** Состояния записи: готов → идёт запись → пауза → «Отправляем…» (если само) → запись готова (не отправляем). */
export async function walkStates(page: Page, check: (state: string) => Promise<void>) {
  await expect(page.getByTestId("record-start")).toBeVisible({ timeout: 30_000 });
  await check("готов");
  await page.getByTestId("record-start").click();
  await expect(page.getByTestId("record-done")).toBeVisible();
  await check("идёт запись");
  await page.getByTestId("record-pause").click();
  await expect(page.getByTestId("record-resume")).toBeVisible();
  await check("пауза");
  await page.getByTestId("record-done").click();
  // #816 (send_on_done): «Готово» само отправляет через 10 секунд. Останавливаем часы страницы, чтобы успеть посмотреть все размеры, потом отменяем
  const auto = page.getByTestId("record-auto-cancel");
  await expect(auto.or(page.getByTestId("record-send"))).toBeVisible();
  if (await auto.isVisible()) {
    await page.evaluate(() => {
      const now = Date.now();
      Object.assign(window, { __now: Date.now });
      Date.now = () => now;
    });
    await check("отправляем");
    await page.evaluate(() => {
      Date.now = (window as unknown as { __now: () => number }).__now;
    });
    await auto.click();
  }
  await expect(page.getByTestId("record-send")).toBeVisible();
  await check("после записи");
}
