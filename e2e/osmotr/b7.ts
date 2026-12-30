// Б7 (#1877): замеры вида и движения. Стенд снимает экран с выключенными анимациями, поэтому движение меряем прямо в странице:
// какие анимации идут, прыгают ли закреплённые панели, что меняется после нажатия, как показана ошибка, сколько кадров в секунду.
import type { Locator, Page, Route } from "@playwright/test";
import type { Osm } from "./stand";

/** Наблюдатель: ставится до загрузки страницы. */
export async function eye(page: Page) {
  await page.addInitScript(() => {
    type W = { anims: Record<string, { n: number; ms: number; forever: boolean; props: string; type: string }>; cls: number; shifts: string[]; long: number[]; fixed: Record<string, number[]>; t0: number; on: boolean };
    const w: W = { anims: {}, cls: 0, shifts: [], long: [], fixed: {}, t0: performance.now(), on: true };
    (window as unknown as { __b7: W }).__b7 = w;
    const who = (el: Element | null) => {
      if (!el) return "?";
      const id = el.getAttribute("data-testid");
      const cls = String(el.getAttribute("class") ?? "").split(/\s+/).filter((c) => /animate|transition|__|disclosure|rec-wave|press/.test(c)).slice(0, 2).join(".");
      return `${el.tagName.toLowerCase()}${id ? `[${id}]` : ""}${cls ? `.${cls}` : ""}`;
    };
    try {
      new PerformanceObserver((l) => {
        for (const e of l.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean; sources?: { node: Node | null }[] })[]) {
          if (e.hadRecentInput) continue;
          w.cls += e.value;
          if (e.value > 0.01) w.shifts.push(`${e.value.toFixed(3)} @${Math.round(e.startTime)} ${who((e.sources?.[0]?.node as Element) ?? null)}`);
        }
      }).observe({ type: "layout-shift", buffered: true });
    } catch { /* WebKit не умеет */ }
    try {
      new PerformanceObserver((l) => { for (const e of l.getEntries()) w.long.push(Math.round(e.duration)); }).observe({ type: "longtask", buffered: true });
    } catch { /* WebKit не умеет */ }
    const tick = () => {
      if (!w.on) return;
      for (const a of document.getAnimations?.() ?? []) {
        const ef = a.effect as KeyframeEffect | null;
        const t = ef?.getComputedTiming();
        const type = a.constructor.name;
        const name = (a as CSSAnimation).animationName ?? (a as CSSTransition).transitionProperty ?? "waapi";
        const key = `${type}:${name}@${who(ef?.target ?? null)}${ef?.pseudoElement ?? ""}`;
        if (!w.anims[key]) {
          const props = [...new Set((ef?.getKeyframes() ?? []).flatMap((k) => Object.keys(k)))].filter((k) => !["offset", "easing", "composite", "computedOffset"].includes(k)).join("+");
          w.anims[key] = { n: 1, ms: Math.round(Number(t?.duration) || 0), forever: t?.iterations === Infinity, props, type };
        }
      }
      if (performance.now() - w.t0 < 3000)
        for (const el of document.querySelectorAll<HTMLElement>("main [class*='fixed']")) {
          if (getComputedStyle(el).position !== "fixed") continue;
          const r = el.getBoundingClientRect();
          if (r.width < 40 || r.height < 20) continue;
          (w.fixed[who(el)] ??= []).push(Math.round(r.top));
        }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

export type Look = { idet: string[]; za_zagruzku: string[]; cls: number; sdvigi: string[]; dolgie: string; pryzhok: string[]; melkie: string[]; obrezano: string[]; vbok: number };

/** Что видно на спокойном экране. */
export async function look(page: Page): Promise<Look> {
  return page.evaluate(() => {
    const w = (window as unknown as { __b7: { anims: Record<string, { ms: number; forever: boolean; props: string }>; cls: number; shifts: string[]; long: number[]; fixed: Record<string, number[]> } }).__b7;
    const shown = (el: Element) => {
      const r = el.getBoundingClientRect();
      const c = getComputedStyle(el);
      return r.width > 1 && r.height > 1 && c.visibility !== "hidden" && Number(c.opacity) > 0.01 && !el.closest("[inert]");
    };
    const name = (el: Element) => (el.getAttribute("aria-label") ?? el.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 34) || el.tagName.toLowerCase();
    const run = new Map<string, number>();
    for (const a of document.getAnimations()) {
      if (a.playState !== "running") continue;
      const ef = a.effect as KeyframeEffect | null;
      const t = ef?.getComputedTiming();
      const n = (a as CSSAnimation).animationName ?? (a as CSSTransition).transitionProperty ?? "waapi";
      const r = ef?.target?.getBoundingClientRect();
      const k = `${n} ${Math.round(Number(t?.duration))} мс${t?.iterations === Infinity ? " ∞" : ""} <${ef?.target?.tagName.toLowerCase()}> ${Math.round(r?.width ?? 0)}×${Math.round(r?.height ?? 0)}${r && (r.bottom < 0 || r.top > innerHeight) ? " вне экрана" : ""}`;
      run.set(k, (run.get(k) ?? 0) + 1);
    }
    // зона нажатия: у подписи с галочкой считаем подпись целиком, строчные ссылки внутри текста не считаем
    const small: string[] = [];
    for (const el of document.querySelectorAll<HTMLElement>("button, summary, [role=button], [role=tab], select, input:not([type=hidden]):not([type=file]), a[href]")) {
      if (!shown(el)) continue;
      const box = (el.matches("input[type=checkbox],input[type=radio]") ? el.closest("label") : null) ?? el;
      const r = box.getBoundingClientRect();
      if (r.height >= 47.5 && r.width >= 43.5) continue;
      if (el.matches("a") && getComputedStyle(el).display === "inline" && (el.parentElement?.textContent ?? "").trim().length > (el.textContent ?? "").trim().length + 8) continue;
      small.push(`${el.tagName.toLowerCase()} «${name(box)}» ${Math.round(r.width)}×${Math.round(r.height)}`);
    }
    // многоточие, где человеку нужен весь текст, и текст, срезанный рамкой
    const cut: string[] = [];
    for (const el of document.querySelectorAll<HTMLElement>("body *")) {
      if (![...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue?.trim()) || !shown(el)) continue;
      const c = getComputedStyle(el);
      const x = c.overflowX !== "visible" && c.overflowX !== "auto" && c.overflowX !== "scroll" && el.scrollWidth > el.clientWidth + 2 && el.clientWidth > 2;
      const y = c.overflowY === "hidden" && el.scrollHeight > el.clientHeight + 4 && el.clientHeight > 2;
      if (x || y) cut.push(`${x ? (c.textOverflow === "ellipsis" ? "…" : "срез") : "снизу"} «${name(el)}»`);
    }
    return {
      idet: [...run].map(([k, n]) => (n > 1 ? `${k} ×${n}` : k)),
      za_zagruzku: Object.entries(w?.anims ?? {}).filter(([, a]) => !a.forever).map(([k, a]) => `${k} ${a.ms} мс (${a.props})`),
      cls: Math.round((w?.cls ?? 0) * 1000) / 1000,
      sdvigi: (w?.shifts ?? []).slice(0, 4),
      dolgie: w ? `${w.long.length} шт., ${w.long.reduce((a, b) => a + b, 0)} мс` : "?",
      pryzhok: Object.entries(w?.fixed ?? {}).map(([k, v]) => [k, Math.min(...v), Math.max(...v), v.at(-1)!] as const).filter(([, a, b]) => b - a > 3).map(([k, a, b, z]) => `${k}: верх ${a}…${b}, встал на ${z}`),
      melkie: [...new Set(small)].slice(0, 25),
      obrezano: [...new Set(cut)].slice(0, 15),
      vbok: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
    };
  });
}

/** Обводка при переходе клавишей Tab: сколько остановок и на каких из них ничего не видно. */
export async function focusRing(page: Page, steps = 25): Promise<string> {
  const blind: string[] = [];
  let seen = 0;
  await page.evaluate(() => { (document.activeElement as HTMLElement | null)?.blur(); window.scrollTo(0, 0); });
  for (let i = 0; i < steps; i++) {
    await page.keyboard.press("Tab");
    const r = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      const pick = (e: Element) => { const c = getComputedStyle(e); return `${c.outlineStyle === "none" ? "0" : c.outlineWidth} ${c.outlineColor} ${c.boxShadow} ${c.borderColor} ${c.backgroundColor}`; };
      const chain = [el, el.parentElement, el.closest("label")].filter(Boolean) as Element[];
      const on = chain.map(pick);
      const outline = getComputedStyle(el).outlineStyle !== "none" && parseFloat(getComputedStyle(el).outlineWidth) > 0;
      el.blur();
      const off = chain.map(pick);
      el.focus();
      return { n: `${el.tagName.toLowerCase()} «${(el.getAttribute("aria-label") ?? el.textContent ?? el.getAttribute("name") ?? "").replace(/\s+/g, " ").trim().slice(0, 30)}»`, ok: outline || on.some((x, i) => x !== off[i]) };
    });
    if (!r) break;
    seen++;
    if (!r.ok) blind.push(r.n);
  }
  return `остановок ${seen}, без видимого выделения ${blind.length}${blind.length ? `: ${[...new Set(blind)].slice(0, 8).join(", ")}` : ""}`;
}

type Hold = { count: () => number; go: () => void; off: () => Promise<void> };
/** Держим подходящие запросы, пока не отпустим. */
export async function hold(page: Page, match: (r: Route) => boolean, end: "continue" | "abort" | "500" = "continue"): Promise<Hold> {
  let n = 0;
  let open: () => void = () => undefined;
  const gate = new Promise<void>((r) => (open = r));
  const fn = async (route: Route) => {
    if (!match(route)) return route.fallback();
    n++;
    await gate;
    await (end === "abort" ? route.abort("internetdisconnected") : end === "500" ? route.fulfill({ status: 500, contentType: "text/plain", body: "x" }) : route.continue()).catch(() => undefined);
  };
  await page.route("**/*", fn);
  return { count: () => n, go: () => open(), off: () => page.unroute("**/*", fn).catch(() => undefined) };
}
export const isPost = (r: Route) => r.request().method() !== "GET" && r.request().method() !== "HEAD" && !/observability|voice\/metric|voice\/upcoming|voice\/speak|show\/alive/.test(r.request().url());
/** Переход: страница или её данные (rsc), но не тихая предзагрузка. */
export const isNav = (r: Route) => {
  const q = r.request();
  const h = q.headers();
  if (q.method() !== "GET" || h["next-router-prefetch"] || h["next-router-segment-prefetch"] || h["purpose"] === "prefetch") return false;
  return q.resourceType() === "document" || Boolean(h["rsc"]);
};

/** Вид экрана одной строкой: по нему видно, поменялось ли что-то. */
const face = (page: Page) => page.evaluate(() => ({ url: location.pathname + location.search, text: (document.querySelector("main") ?? document.body).innerText.replace(/\s+/g, " ").slice(0, 3000), h1: document.querySelector("h1")?.textContent?.trim().slice(0, 40) ?? "" })).catch(() => ({ url: "?", text: "", h1: "" }));

type Btn = { text: string; disabled: boolean; opacity: string; busy: string; bg: string } | null;
const btn = (l: Locator): Promise<Btn> =>
  l.first().evaluate((e) => { const c = getComputedStyle(e); return { text: (e.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 40), disabled: (e as HTMLButtonElement).disabled === true || e.getAttribute("aria-disabled") === "true", opacity: c.opacity, busy: e.getAttribute("aria-busy") ?? "", bg: c.backgroundColor }; }, undefined, { timeout: 1500 }).catch(() => null);

/** Все видимые куски текста с тем, как они поданы. */
const texts = (page: Page) =>
  page.evaluate(() => {
    const out: { t: string; role: string; color: string; size: number; top: number; inView: boolean }[] = [];
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const t = (n.nodeValue ?? "").replace(/\s+/g, " ").trim();
      const el = n.parentElement;
      if (!t || !el || /^(SCRIPT|STYLE|NOSCRIPT|TITLE)$/.test(el.tagName)) continue;
      const r = el.getBoundingClientRect();
      const c = getComputedStyle(el);
      if (r.width < 2 || r.height < 2 || c.visibility === "hidden") continue;
      const live = el.closest("[role=alert],[role=status],[aria-live]");
      out.push({ t: t.slice(0, 160), role: live ? (live.getAttribute("role") ?? `live-${live.getAttribute("aria-live")}`) : "нет", color: c.color, size: Math.round(parseFloat(c.fontSize)), top: Math.round(r.top), inView: r.bottom > 0 && r.top < innerHeight });
    }
    return { out, vh: innerHeight };
  }).catch(() => ({ out: [], vh: 0 }));

/** Нажатие ссылки, а ответ сервера держим 3 с: что видит человек. */
export async function perehod(osm: Osm, page: Page, name: string, from: string, link: string, o: { shot?: boolean; times?: number; menu?: string } = {}) {
  for (let i = 1; i <= (o.times ?? 2); i++) {
    await osm.check(`${name}: переход, раз ${i}`, async () => {
      await page.goto(from);
      await page.waitForLoadState("networkidle", { timeout: 15_000 }).catch(() => undefined);
      await page.waitForTimeout(700);
      // на телефоне разделы свёрнуты в меню (3Б): открыть его, на компьютере его не видно
      const menu = o.menu ? page.getByTestId(o.menu).locator("summary") : null;
      if (menu && (await menu.isVisible().catch(() => false))) await menu.click();
      const l = page.locator(link).locator("visible=true").first();
      await l.waitFor({ timeout: 10_000 });
      await l.scrollIntoViewIfNeeded();
      const a = await face(page);
      const h = await hold(page, isNav);
      const was = await btn(l);
      await l.click({ noWaitAfter: true, timeout: 10_000 });
      await page.waitForTimeout(300);
      const b1 = await face(page);
      const b = await btn(l);
      await page.waitForTimeout(2700);
      const b2 = await face(page);
      const same = b2.text === a.text && b2.url === a.url;
      osm.note(`ПЕРЕХОД ${JSON.stringify({ n: name, raz: i, derzhali: h.count(), cherez300ms: b1.text === a.text && b1.url === a.url ? "ничего" : "изменился", cherez3s: same ? "ничего" : `изменился: ${b2.h1}`, knopka: JSON.stringify(was) === JSON.stringify(b) ? "как была" : JSON.stringify(b) })}`);
      if (o.shot && i === 1) await osm.step(`${name}: 3 с после нажатия, ответа ещё нет`, async () => undefined, { page });
      const t = Date.now();
      h.go();
      await page.waitForFunction((x) => location.pathname + location.search !== x, a.url, { timeout: 20_000 }).catch(() => undefined);
      osm.note(`после ответа экран сменился через ${Date.now() - t} мс`);
      await h.off();
    }, { page, shot: false });
  }
}

export type Act = { name: string; open: () => Promise<unknown>; button: () => Locator; shot?: boolean; wait?: number };

/** Кнопка, пока сервер думает: подпись, доступность, второе нажатие. */
export async function knopka(osm: Osm, page: Page, a: Act) {
  for (let i = 1; i <= 2; i++)
    await osm.check(`${a.name}: пока сервер думает, раз ${i}`, async () => {
      await a.open();
      const l = a.button();
      await l.first().waitFor({ timeout: 15_000 });
      await l.first().scrollIntoViewIfNeeded();
      const before = await texts(page);
      const was = await btn(l);
      const h = await hold(page, isPost);
      const box = await l.first().boundingBox();
      await l.first().click({ noWaitAfter: true, timeout: 10_000 });
      await page.waitForTimeout(150);
      const at150 = await btn(l);
      await page.waitForTimeout(900);
      const at1 = await btn(l);
      const now = await texts(page);
      const had = new Set(before.out.map((x) => x.t));
      const fresh = now.out.filter((x) => !had.has(x.t)).map((x) => `«${x.t}» [${x.role}]`).slice(0, 4);
      const n1 = h.count();
      if (a.shot && i === 1) await osm.step(`${a.name}: нажали, ответа нет`, async () => undefined, { page });
      if (box) await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2).catch(() => undefined);
      await page.waitForTimeout(400);
      const n2 = h.count();
      h.go();
      await page.waitForTimeout(2500); // серверные действия стоят в очереди: второе уходит, когда ответили на первое
      osm.note(`КНОПКА ${JSON.stringify({ n: a.name, raz: i, bylo: was, cherez150: at150, cherez1s: at1, novoe: fresh, zaprosov: n1, posle_vtorogo: n2, vsego: h.count() })}`);
      await h.off();
    }, { page, shot: false });
}

/** Ошибка: сеть пропала / сервер ответил 500 / сервер молчит. Где и как это сказано. */
export async function oshibka(osm: Osm, page: Page, a: Act, how: "abort" | "500" | "молчит", times = 2) {
  for (let i = 1; i <= times; i++)
    await osm.check(`${a.name}: ${how === "abort" ? "нет сети" : how === "500" ? "сервер ответил 500" : "сервер молчит 25 с"}, раз ${i}`, async () => {
      await a.open();
      const l = a.button();
      await l.first().waitFor({ timeout: 15_000 });
      await l.first().scrollIntoViewIfNeeded();
      const before = await texts(page);
      const was = await btn(l);
      const url = page.url();
      const h = await hold(page, isPost, how === "молчит" ? "abort" : how);
      if (how !== "молчит") h.go();
      await l.first().click({ noWaitAfter: true, timeout: 10_000 });
      await page.waitForTimeout(how === "молчит" ? 25_000 : (a.wait ?? 3500));
      const now = await texts(page);
      const had = new Set(before.out.map((x) => x.t));
      const fresh = now.out.filter((x) => !had.has(x.t));
      const after = await btn(l);
      const box = await l.first().boundingBox({ timeout: 1000 }).catch(() => null);
      osm.note(`ОШИБКА ${JSON.stringify({ n: a.name, kak: how, raz: i, zaprosov: h.count(), skazano: fresh.slice(0, 5).map((x) => ({ t: x.t, rol: x.role, cvet: x.color, px: x.size, vidno: x.inView, otKnopki: box ? Math.round(x.top - box.y) : null })), knopka: after ? (after.disabled ? `погашена «${after.text}»` : after.text === was?.text ? "вернулась" : `«${after.text}»`) : "исчезла", stranica: new URL(page.url()).pathname === new URL(url).pathname ? "та же" : "другая", ekranSboya: now.out.some((x) => /Что-то сломалось|Что-то пошло не так|Application error/.test(x.t)), polyaCely: await page.locator("input:visible, textarea:visible").count() })}`);
      if (a.shot !== false && i === 1) await osm.step(`${a.name}: ${how === "abort" ? "нет сети" : how === "500" ? "ошибка 500" : "сервер молчит"} — что видно`, async () => undefined, { page });
      h.go();
      await h.off();
    }, { page, shot: false });
}

/** Кадры за ms: сколько в секунду, доля медленнее 50 мс, самый долгий. */
export async function frames(page: Page, ms: number): Promise<string> {
  return page.evaluate(
    (dur) =>
      new Promise<string>((res) => {
        const d: number[] = [];
        let last = performance.now();
        const t0 = last;
        const f = (t: number) => {
          d.push(t - last);
          last = t;
          if (t - t0 < dur) requestAnimationFrame(f);
          else {
            const s = d.slice(1).sort((a, b) => a - b);
            const sum = s.reduce((a, b) => a + b, 0);
            res(`${Math.round((s.length / sum) * 1000)} к/с, дольше 50 мс ${Math.round((s.filter((x) => x > 50).length / s.length) * 100)}%, 95-й ${Math.round(s[Math.floor(s.length * 0.95)] ?? 0)} мс, худший ${Math.round(s.at(-1) ?? 0)} мс`);
          }
        };
        requestAnimationFrame(f);
      }),
    ms,
  );
}

/** Слабое устройство: процессор медленнее в n раз (только Chromium). */
export async function slow(page: Page, n: number) {
  const c = await page.context().newCDPSession(page);
  await c.send("Emulation.setCPUThrottlingRate", { rate: n });
  return () => c.detach().catch(() => undefined);
}

/** Экран записи новой книги: со второй книги в этом браузере сайт сначала спрашивает «Сейчас записываем … Верно?». */
export async function zapis(page: Page, token: string) {
  await page.goto(`/record/${token}`);
  const da = page.getByRole("button", { name: "Да", exact: true });
  const rec = page.getByRole("button", { name: "Начать запись" });
  await da.or(rec).first().waitFor({ timeout: 30_000 });
  if (await da.isVisible()) await da.click();
  await rec.waitFor({ timeout: 20_000 });
}
