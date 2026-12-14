// Д5b: визуальный аудит дизайна v3 — снимок экрана и замеры вёрстки на 390 / 768 / 1440. Включается только явно:
// UI_AUDIT=1 (локально) или файл e2e/.ui-audit в ветке (в CI env в контейнер Playwright не пробрасывается). Без них —
// ничего не делает, опись e2e/ui-inventory идёт как раньше.
//
// Что меряем (docs/design/v3/README.md §1–§4): прокрутка вбок, действия за краем экрана, наезды действий друг на друга,
// текст < 17 px на телефоне (надзаголовок 13 px с разрядкой — по макету, не считаем; кабинет центра и админка — служебные
// плотные экраны, порог 15 px: Д6a, #1246), контраст < 4,5 (крупный — < 3),
// прежние шрифты (Noto Serif / PT Serif вместо Cormorant) и цвета (кнопки и ссылки цвета seal), обрезанные кнопки,
// кнопки ниже 48 px, большие пустые места. Итог — строка «UI-AUDIT <json>» в лог и e2e-screens/ui-audit/report.json;
// снимок — e2e-screens/ui-audit/<экран>-<ширина>.jpg и (для агентов без доступа к артефактам) строка «UIA-JPG …» в лог.
// Приватность №1: в отчёте нет текстов — только селектор, размеры и цвета; на снимках — вымышленная семья описи.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import type { Page } from "@playwright/test";

export const AUDIT = process.env.UI_AUDIT === "1" || existsSync("e2e/.ui-audit");
export const AUDIT_WIDTHS = [390, 768, 1440] as const;
const DIR = "e2e-screens/ui-audit";
const LOG_JPG = process.env.UI_AUDIT_LOG !== "0";

export type Finding = { kind: string; where: string; detail: string };
export type ScreenAudit = { screen: string; width: number; height: number; design: string | null; findings: Finding[] };

const report: ScreenAudit[] = [];

/** Замеры одной ширины: всё внутри страницы, наружу — только селекторы и числа. */
export async function measure(page: Page): Promise<Finding[]> {
  return page.evaluate(() => {
    const out: { kind: string; where: string; detail: string }[] = [];
    const W = window.innerWidth;
    const phone = W <= 430;
    // Д6a (#1246): кабинет центра (Shell, data-center-v3) и админка — плотные служебные экраны: не мельче 15 px, остальное — 17 px
    const dense = !!document.querySelector("[data-center-v3], [data-area='admin']");
    const minPhone = dense ? 14.5 : 16.5;
    const sel = (el: Element): string => {
      const parts: string[] = [];
      let e: Element | null = el;
      for (let i = 0; e && i < 3; i++, e = e.parentElement) {
        const tid = e.getAttribute("data-testid");
        if (tid) {
          parts.unshift(`[data-testid=${tid}]`);
          break;
        }
        const cls = (e.getAttribute("class") ?? "").split(/\s+/).filter((c) => c && !c.includes(":") && !c.includes("[")).slice(0, 3);
        parts.unshift(`${e.tagName.toLowerCase()}${cls.length ? "." + cls.join(".") : ""}`);
      }
      return parts.join(" > ").slice(0, 160);
    };
    const visible = (el: Element) => {
      if (!(el instanceof HTMLElement) && !(el instanceof SVGElement)) return false;
      if (!el.checkVisibility({ visibilityProperty: true, opacityProperty: true })) return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };
    const parse = (c: string): [number, number, number, number] | null => {
      const m = c.match(/rgba?\(([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.]+%?))?\)/);
      if (!m) return null;
      const a = m[4] === undefined ? 1 : m[4].endsWith("%") ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
      return [+m[1]!, +m[2]!, +m[3]!, a];
    };
    const lum = ([r, g, b]: number[]) => {
      const f = (v: number) => {
        v /= 255;
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
      };
      return 0.2126 * f(r!) + 0.7152 * f(g!) + 0.0722 * f(b!);
    };
    /** Фон под элементом: первый непрозрачный предок (картинка / градиент — неизвестно) */
    const bgOf = (el: Element): number[] | null => {
      let layers: number[][] = [];
      for (let e: Element | null = el; e; e = e.parentElement) {
        const s = getComputedStyle(e);
        if (s.backgroundImage && s.backgroundImage !== "none") return null;
        const c = parse(s.backgroundColor);
        if (c && c[3] > 0) {
          layers.push(c);
          if (c[3] >= 0.99) break;
        }
      }
      let base = [255, 255, 255];
      for (const c of layers.reverse()) base = base.map((v, i) => v * (1 - c[3]!) + c[i]! * c[3]!);
      layers = [];
      return base;
    };

    // 1. прокрутка вбок
    const sw = document.documentElement.scrollWidth;
    if (sw > W + 1) out.push({ kind: "hscroll", where: "document", detail: `scrollWidth ${sw} > ${W}` });

    const clipsX = (el: Element) => {
      for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) {
        const o = getComputedStyle(e).overflowX;
        if (o !== "visible") return true;
      }
      return false;
    };

    // 2. действия: за краем, обрезаны, ниже 48, прежний цвет, наезды
    const actions = [...document.querySelectorAll("button, a[href], input:not([type=hidden]), select, textarea, summary, [role=button]")].filter(
      (el) => visible(el) && !el.closest("nextjs-portal"),
    );
    const rects: { el: Element; r: DOMRect }[] = [];
    for (const el of actions) {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      if ((r.right > W + 1 || r.left < -1) && !clipsX(el)) out.push({ kind: "offscreen", where: sel(el), detail: `x ${Math.round(r.left)}…${Math.round(r.right)} / ${W}` });
      const h = el as HTMLElement;
      const isButton = el.tagName === "BUTTON" || el.getAttribute("role") === "button" || /\brounded-button\b|\bpress\b/.test(h.className?.toString?.() ?? "");
      if (isButton && (h.scrollWidth > h.clientWidth + 2 || (s.overflow !== "visible" && h.scrollHeight > h.clientHeight + 2)) && s.textOverflow !== "ellipsis")
        out.push({ kind: "clipped", where: sel(el), detail: `scroll ${h.scrollWidth}×${h.scrollHeight} > ${h.clientWidth}×${h.clientHeight}` });
      if (s.textOverflow === "ellipsis" && h.scrollWidth > h.clientWidth + 1) out.push({ kind: "clipped", where: sel(el), detail: "текст обрезан многоточием" });
      if (isButton && r.height < 47.5 && el.tagName !== "SUMMARY") out.push({ kind: "small-target", where: sel(el), detail: `высота ${Math.round(r.height)}` });
      const bg = parse(s.backgroundColor);
      const col = parse(s.color);
      const isSeal = (c: number[] | null) => !!c && c[3]! > 0.5 && ((c[0] === 184 && c[1] === 64 && c[2] === 47) || (c[0] === 143 && c[1] === 47 && c[2] === 34));
      if (isSeal(bg)) out.push({ kind: "old-color", where: sel(el), detail: "фон seal у действия (в v3 — медь)" });
      else if (el.tagName === "A" && isSeal(col)) out.push({ kind: "old-color", where: sel(el), detail: "ссылка цвета seal (в v3 — медь / walnut)" });
      rects.push({ el, r });
    }
    for (let i = 0; i < rects.length; i++)
      for (let j = i + 1; j < rects.length; j++) {
        const a = rects[i]!;
        const b = rects[j]!;
        if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
        const x = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
        const y = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
        if (x > 4 && y > 4 && x * y > 0.15 * Math.min(a.r.width * a.r.height, b.r.width * b.r.height)) {
          const fixed = [a.el, b.el].some((e) => {
            for (let p: Element | null = e; p; p = p.parentElement) if (["fixed", "sticky"].includes(getComputedStyle(p).position)) return true;
            return false;
          });
          out.push({ kind: fixed ? "overlap-fixed" : "overlap", where: `${sel(a.el)} ⟷ ${sel(b.el)}`, detail: `${Math.round(x)}×${Math.round(y)}` });
        }
      }

    // 3. текст: размер на телефоне, контраст, прежние шрифты
    const seen = new Set<Element>();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const limits: Record<string, number> = {};
    const note = (kind: string, where: string, detail: string) => {
      const key = `${kind}|${where}`;
      limits[key] = (limits[key] ?? 0) + 1;
      if (limits[key] === 1) out.push({ kind, where, detail });
    };
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!(n.textContent ?? "").trim()) continue;
      const el = n.parentElement;
      if (!el || seen.has(el) || el.closest("nextjs-portal, script, style, noscript, iframe, [aria-hidden=true], .sr-only")) continue;
      seen.add(el);
      if (!visible(el)) continue;
      const s = getComputedStyle(el);
      const size = parseFloat(s.fontSize);
      const weight = Number(s.fontWeight) || 400;
      const spaced = parseFloat(s.letterSpacing) >= 0.1 * size; // надзаголовок 13 px, .16em — по макету
      if (phone && size < minPhone && !spaced) note("small-text", sel(el), `${size}px`);
      const first = s.fontFamily.split(",")[0]!.replace(/["']/g, "").trim();
      if (/^(Noto Serif|PT Serif|Georgia)$/.test(first)) note("old-font", sel(el), first);
      const fg = parse(s.color);
      const bg = bgOf(el);
      if (fg && bg) {
        const c = [0, 1, 2].map((i) => fg[i]! * fg[3]! + bg[i]! * (1 - fg[3]!));
        const l1 = lum(c);
        const l2 = lum(bg);
        const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
        const large = size >= 24 || (size >= 18.6 && weight >= 700);
        const opacity = Number(s.opacity);
        if (ratio < (large ? 3 : 4.5) && opacity > 0.3) note("contrast", sel(el), `${ratio.toFixed(2)}:1 (${s.color} на rgb(${bg.map(Math.round).join(", ")}), ${size}px)`);
      }
    }

    // 3б. карточки с прежним радиусом 16 px (в v3 — 20, §4): рамка или фон, крупнее плашки
    for (const el of document.querySelectorAll("body *")) {
      const s = getComputedStyle(el);
      if (s.borderTopLeftRadius !== "16px") continue;
      if (!visible(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.width * r.height < 6000 || r.height < 60) continue;
      const framed = parseFloat(s.borderTopWidth) > 0 || (parse(s.backgroundColor)?.[3] ?? 0) > 0;
      if (framed) note("old-radius", sel(el), "радиус 16 px (в v3 — 20)");
    }

    // 4. пустые места: просвет без содержимого выше 60 % окна
    const marks: [number, number][] = [];
    for (const el of document.querySelectorAll("body *")) {
      if (el.children.length && !["BUTTON", "A", "svg", "IMG", "VIDEO", "CANVAS"].includes(el.tagName)) {
        const own = [...el.childNodes].some((c) => c.nodeType === 3 && (c.textContent ?? "").trim());
        if (!own) continue;
      }
      if (!visible(el)) continue;
      const r = el.getBoundingClientRect();
      marks.push([r.top + scrollY, r.bottom + scrollY]);
    }
    marks.sort((a, b) => a[0] - b[0]);
    let reach = 0;
    for (const [top, bottom] of marks) {
      if (reach && top - reach > 0.6 * innerHeight) note("empty", `y ${Math.round(reach)}…${Math.round(top)}`, `${Math.round(top - reach)}px без содержимого`);
      reach = Math.max(reach, bottom);
    }
    const docH = document.documentElement.scrollHeight;
    if (docH - reach > 0.6 * innerHeight) note("empty", `y ${Math.round(reach)}…${docH}`, `${Math.round(docH - reach)}px пустоты внизу`);
    return out;
  });
}

/** Снимок и замеры экрана на трёх ширинах. Ширину окна возвращает как была. */
export async function auditScreen(page: Page, screen: string, prepare?: () => Promise<void>) {
  if (!AUDIT) return;
  mkdirSync(DIR, { recursive: true });
  const before = page.viewportSize();
  // появление блоков по прокрутке (animation-timeline: view()) на снимке во всю высоту оставило бы ниже первого экрана пустые
  // места — снимаем без анимаций, как при «уменьшить движение» (§5: тогда содержимое просто видно)
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of AUDIT_WIDTHS) {
    const height = width <= 430 ? 844 : width <= 800 ? 1024 : 900;
    await page.setViewportSize({ width, height });
    if (prepare) await prepare();
    // картинки next/image грузятся лениво — прокрутить до низа, иначе на снимке во всю высоту на их месте пусто
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight) {
        scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 60));
      }
      scrollTo(0, 0);
    });
    await page.waitForTimeout(400); // анимации появления (≤ 240 мс) и шрифты
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    const design = await page.locator("html").getAttribute("data-design");
    const findings = await measure(page).catch((e: unknown) => [{ kind: "error", where: "measure", detail: String(e).slice(0, 200) }]);
    report.push({ screen, width, height, design, findings });
    console.log(`UI-AUDIT ${JSON.stringify({ screen, width, design, findings })}`);
    // очень длинная страница (админка) — только верхние 9000 px: больше Chrome не кодирует в JPEG
    const full = await page.evaluate(() => document.documentElement.scrollHeight);
    const clip = full > 9000 ? { x: 0, y: 0, width, height: 9000 } : undefined;
    const jpg = await page.screenshot({ path: `${DIR}/${screen}-${width}.jpg`, type: "jpeg", quality: width > 800 ? 55 : 65, fullPage: true, ...(clip ? { clip } : {}) });
    if (LOG_JPG) console.log(`UIA-JPG ${screen}-${width} ${jpg.toString("base64")}`);
  }
  await page.emulateMedia({ reducedMotion: null });
  if (before) await page.setViewportSize(before);
}

export function writeAuditReport() {
  if (!AUDIT) return;
  mkdirSync(DIR, { recursive: true });
  writeFileSync(`${DIR}/report.json`, `${JSON.stringify(report, null, 2)}\n`);
}
