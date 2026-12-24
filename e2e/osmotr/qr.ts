// Б1 (#1877): QR на картинке. Маска экрана закрывает QR по разметке; здесь вторая проверка — по самим точкам снимка (и страниц
// PDF, где QR нарисован вектором). Ищем три угловых квадрата QR: чёрное-белое-чёрное-белое-чёрное в отношении 1:1:3:1:1.

export type Gray = { data: Uint8Array | Buffer; width: number; height: number };
export type Box = { x: number; y: number; w: number; h: number };
type Eye = { x: number; y: number; m: number; hits: number };

const DARK = 110;

/** Пять полос подряд с отношением 1:1:3:1:1 → размер клетки, иначе 0. */
function cell(r: readonly number[]): number {
  const m = (r[0]! + r[1]! + r[2]! + r[3]! + r[4]!) / 7;
  if (m < 1) return 0;
  const t = Math.max(m * 0.5, 0.75);
  return Math.abs(r[0]! - m) <= t && Math.abs(r[1]! - m) <= t && Math.abs(r[3]! - m) <= t && Math.abs(r[4]! - m) <= t && Math.abs(r[2]! - 3 * m) <= 1.5 * t ? m : 0;
}

/** Те же пять полос сквозь точку (x, y) вдоль направления: возвращает клетку и поправленный центр. */
function through(g: Gray, x: number, y: number, dx: 0 | 1, dy: 0 | 1): { m: number; at: number } | null {
  const dark = (i: number) => {
    const px = x + dx * i;
    const py = y + dy * i;
    return px >= 0 && py >= 0 && px < g.width && py < g.height ? g.data[py * g.width + px]! < DARK : null;
  };
  if (!dark(0)) return null;
  const side = (dir: 1 | -1) => {
    const runs = [0, 0, 0];
    let i = dir;
    for (let k = 0; k < 3; k++) {
      const want = k !== 1;
      while (dark(i) === want) {
        runs[k]!++;
        i += dir;
        if (runs[k]! > 400) return null;
      }
      if (!runs[k] && k > 0) return null;
    }
    return runs;
  };
  const a = side(-1);
  const b = side(1);
  if (!a || !b) return null;
  const m = cell([a[2]!, a[1]!, a[0]! + b[0]! + 1, b[1]!, b[2]!]);
  return m ? { m, at: (dx ? x : y) + (b[0]! - a[0]!) / 2 } : null;
}

function eyes(g: Gray): Eye[] {
  const found: Eye[] = [];
  for (let y = 0; y < g.height; y++) {
    const runs: number[] = [];
    let start = 0;
    let dark = false;
    for (let x = 0; x <= g.width; x++) {
      const d: boolean = x < g.width ? g.data[y * g.width + x]! < DARK : !dark;
      if (d === dark) continue;
      runs.push(x - start);
      start = x;
      // закончилась тёмная полоса — смотрим пять последних
      if (dark && runs.length >= 5) {
        const five = runs.slice(-5);
        const m = cell(five);
        if (m) {
          const cx = Math.round(x - five[4]! - five[3]! - five[2]! / 2);
          const v = through(g, cx, y, 0, 1);
          if (v && Math.max(v.m, m) <= 1.6 * Math.min(v.m, m)) {
            const cy = Math.round(v.at);
            const h = through(g, cx, cy, 1, 0);
            if (h && Math.max(v.m, h.m) <= 1.6 * Math.min(v.m, h.m)) {
              const size = (v.m + h.m) / 2;
              const near = found.find((e) => Math.abs(e.x - h.at) < 2 * size && Math.abs(e.y - cy) < 2 * size);
              if (near) near.hits++;
              else found.push({ x: h.at, y: cy, m: size, hits: 1 });
            }
          }
        }
      }
      dark = d;
    }
  }
  return found.filter((e) => e.hits >= 2 || e.m < 2);
}

/** Прямоугольники, где на картинке стоит QR (с полями). Пусто — QR нет. */
export function findQr(g: Gray): Box[] {
  const all = eyes(g).slice(0, 400);
  const out: Box[] = [];
  for (const a of all)
    for (const b of all)
      for (const c of all) {
        // a — левый верхний угол, b — правый верхний, c — левый нижний
        const m = (a.m + b.m + c.m) / 3;
        if (Math.max(a.m, b.m, c.m) > 1.5 * Math.min(a.m, b.m, c.m)) continue;
        const w = b.x - a.x;
        const h = c.y - a.y;
        if (w < 11 * m || w > 180 * m) continue; // у QR версии 1 между центрами 14 клеток
        if (Math.abs(w - h) > 0.12 * w || Math.abs(b.y - a.y) > 2 * m + 1 || Math.abs(c.x - a.x) > 2 * m + 1) continue;
        const pad = 6 * m;
        const x = Math.max(0, Math.floor(a.x - pad));
        const y = Math.max(0, Math.floor(a.y - pad));
        const box = { x, y, w: Math.min(g.width - x, Math.ceil(w + 2 * pad)), h: Math.min(g.height - y, Math.ceil(h + 2 * pad)) };
        if (!out.some((o) => Math.abs(o.x - box.x) < pad && Math.abs(o.y - box.y) < pad && Math.abs(o.w - box.w) < 2 * pad)) out.push(box);
      }
  return out;
}
