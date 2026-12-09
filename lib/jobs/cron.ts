// А2б: расписание заданий — cron из 5 полей (минута час день месяц день-недели), время UTC. Без зависимостей:
// *, числа, списки «1,15», диапазоны «1-5», шаг «*/5» и «10-50/10». День месяца и день недели — как в cron: если оба
// заданы (не *), подходит любой из них. Воскресенье — 0 или 7.

type Field = Set<number>;

export interface CronExpr {
  minute: Field;
  hour: Field;
  dom: Field;
  month: Field;
  dow: Field;
  domAny: boolean;
  dowAny: boolean;
}

function parseField(raw: string, min: number, max: number, name: string): { set: Field; any: boolean } {
  const set: Field = new Set();
  const any = raw === "*";
  for (const part of raw.split(",")) {
    const m = /^(\*|\d+(?:-\d+)?)(?:\/(\d+))?$/.exec(part.trim());
    if (!m) throw new Error(`cron: поле ${name} «${raw}» не разобрано`);
    const step = m[2] ? Number(m[2]) : 1;
    if (!(step >= 1)) throw new Error(`cron: шаг в поле ${name} «${raw}»`);
    let lo = min;
    let hi = max;
    if (m[1] !== "*") {
      const [a, b] = m[1]!.split("-").map(Number);
      lo = a!;
      hi = b ?? (m[2] ? max : a!);
    }
    if (lo < min || hi > max || lo > hi) throw new Error(`cron: поле ${name} «${raw}» вне ${min}–${max}`);
    for (let v = lo; v <= hi; v += step) set.add(v);
  }
  return { set, any };
}

export function parseCron(expr: string): CronExpr {
  const parts = expr.trim().split(/\s+/);
  if (parts.length !== 5) throw new Error(`cron: нужно 5 полей, «${expr}»`);
  const minute = parseField(parts[0]!, 0, 59, "минута").set;
  const hour = parseField(parts[1]!, 0, 23, "час").set;
  const dom = parseField(parts[2]!, 1, 31, "день");
  const month = parseField(parts[3]!, 1, 12, "месяц").set;
  const dow = parseField(parts[4]!, 0, 7, "день недели");
  if (dow.set.has(7)) dow.set.add(0);
  return { minute, hour, dom: dom.set, month, dow: dow.set, domAny: dom.any, dowAny: dow.any };
}

/** Подходит ли минута (UTC) расписанию. */
export function cronMatches(c: CronExpr, at: Date): boolean {
  if (!c.minute.has(at.getUTCMinutes()) || !c.hour.has(at.getUTCHours()) || !c.month.has(at.getUTCMonth() + 1)) return false;
  const dom = c.dom.has(at.getUTCDate());
  const dow = c.dow.has(at.getUTCDay());
  if (c.domAny && c.dowAny) return true;
  if (c.domAny) return dow;
  if (c.dowAny) return dom;
  return dom || dow;
}

/**
 * Последняя минута расписания не позже now и не раньше now − lookbackMs (мс, начало минуты) — или null.
 * Тик пришёл в 04:03, расписание «0 4 * * *», окно 15 мин → 04:00. Тик не приходил сутки — минуту не догоняем.
 */
export function latestSlot(expr: string | CronExpr, now: number, lookbackMs: number): number | null {
  const c = typeof expr === "string" ? parseCron(expr) : expr;
  let t = Math.floor(now / 60_000) * 60_000;
  const stop = now - Math.max(0, lookbackMs);
  for (; t >= stop; t -= 60_000) if (cronMatches(c, new Date(t))) return t;
  return null;
}
