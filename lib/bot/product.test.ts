// P1b: тексты метрик продукта — порог k, «где теряем», пропуски, когорты, себестоимость, цена книги.
import { describe, expect, it } from "vitest";
import { normalizeMetrics } from "@/lib/analytics/metrics";
import { planExtraKey, quoteKzt } from "@/lib/payments";
import { BOOK_PRICE_KZT, K_MIN } from "./config";
import { cohortLines, dur, funnelLine, growth, parseFunnelPeriod, productDayBlock, qualityLines, sourceParts, topSkips, unitAlarm, worstStep } from "./product";

const funnel = (f: number[]) => {
  const keys = ["created", "consent", "first_story", "roots", "paywall", "paid", "recorded", "pdf"];
  return normalizeMetrics({ funnel: Object.fromEntries(keys.map((k, i) => [k, f[i] ?? 0])) }).funnel;
};

describe("порог k и разбивки", () => {
  it("цена «Стандарт» в config = цифровая книга уровня 2 в lib/payments", () => {
    expect(BOOK_PRICE_KZT).toBe(quoteKzt({ product: "digital", extras: [planExtraKey("digital", 2)] }));
  });

  it("разбивка по источникам — только если все группы ≥ K_MIN (иначе вычитанием восстановима)", () => {
    expect(sourceParts({ family: 5, kiosk: 3 })).toEqual(["семья 5", "киоск 3"]);
    expect(sourceParts({ family: 5, kiosk: 2 })).toEqual([]);
    expect(sourceParts({ family: 5 })).toEqual([]);
    expect(sourceParts({ kiosk: 4, family: 0 })).toEqual([]);
  });

  it("блок дня: 1–2 → «&lt;3»; доля из маленькой группы не показывается", () => {
    const m = normalizeMetrics({
      activity: { new_by_source: { family: 2 }, storytellers: 1, stories: 1, voice_min: 0.5, chapters_ready: 0, books_recorded: 0 },
      stuck: { no_story: 1, roots_idle: 0 },
      paywall_conv: { d7: { roots: 2, paid: 1 }, d30: { roots: 4, paid: 0 } },
      funnel: { created: 2 },
    });
    const html = productDayBlock({ day: m, dayLabel: "вчера", week: m }).join("\n");
    expect(html).toContain("Новые семьи: <b>&lt;3</b>");
    expect(html).toContain("Рассказчиков записывали: <b>&lt;3</b>");
    expect(html).toContain("7 дн — (&lt;3 из &lt;3)");
    expect(html).toContain("30 дн 0% (0 из 4)");
    expect(html).not.toMatch(/[^&]lt;|<3/);
  });

  it("база не ответила — честно", () => {
    expect(productDayBlock({ day: null, dayLabel: "вчера", week: null }).join(" ")).toContain("База не ответила");
  });
});

describe("воронка", () => {
  it("где теряем больше всего — только среди шагов с предыдущим ≥ K_MIN", () => {
    expect(worstStep(funnel([10, 9, 7, 3, 3, 2, 1, 0]))).toEqual({ from: "first_story", to: "roots", lossPct: 57 });
    // 6 → 2 не в счёт: по −67 % восстановилось бы скрытое «<3»; 2 → 0 — предыдущий шаг меньше K_MIN
    expect(worstStep(funnel([10, 9, 8, 6, 2, 0, 0, 0]))).toEqual({ from: "first_story", to: "roots", lossPct: 25 });
    // 6 → 0 — можно: ноль не скрывается
    expect(worstStep(funnel([10, 9, 8, 6, 0]))).toEqual({ from: "roots", to: "paywall", lossPct: 100 });
    expect(worstStep(funnel([2, 1, 0]))).toBeNull();
    expect(K_MIN).toBe(3);
  });

  it("строка сводки: пусто — «новых семей нет»; шаги меньше k — «&lt;3»", () => {
    expect(funnelLine(normalizeMetrics({}), "7 дн")).toContain("новых семей нет");
    const line = funnelLine({ ...normalizeMetrics({}), funnel: funnel([10, 9, 7, 3, 3, 2, 1, 0]) }, "7 дн");
    expect(line).toContain("10 → согл. 9 → история 7 → Корни 3 → стена 3 → оплата &lt;3 → книга &lt;3 → PDF 0");
    expect(line).toContain("теряем: Первая история → «Корни» готовы: −57%");
  });

  it("период /funnel: day | 7 | 30, «30 дней», непонятное — null", () => {
    expect(parseFunnelPeriod("")).toBe("7");
    expect(parseFunnelPeriod("day")).toBe("day");
    expect(parseFunnelPeriod("30 дней")).toBe("30");
    expect(parseFunnelPeriod("7d")).toBe("7");
    expect(parseFunnelPeriod("14")).toBeNull();
  });
});

describe("качество, когорты, рост, себестоимость", () => {
  it("пропуски: топ-3 по доле, раздел по-русски", () => {
    const skips = { roots: { skipped: 1, answered: 9 }, hardship: { skipped: 3, answered: 1 }, love: { skipped: 2, answered: 2 }, work: { skipped: 1, answered: 3 }, youth: { skipped: 0, answered: 5 } };
    expect(topSkips(skips).map((t) => [t.block, t.pct])).toEqual([["hardship", 75], ["love", 50], ["work", 25]]);
    const html = qualityLines(normalizeMetrics({ quality: { skips } })).join("\n");
    expect(html).toContain("Трудные времена 75% (3 из 4) · Любовь и семья 50% (2 из 4) · Работа и дело 25% (1 из 4)");
    expect(html).toContain("событий ещё нет");
  });

  it("длительность человеческая", () => {
    expect([dur(null), dur(42), dur(95), dur(620), dur(3600), dur(5400), dur(294889)]).toEqual(["—", "42 с", "1 мин 35 с", "10 мин", "1 ч", "1 ч 30 мин", "3,4 дн"]);
  });

  it("рост к прошлой неделе: для людей — только при обеих неделях ≥ K_MIN", () => {
    expect(growth(12, 10)).toBe(" (+20%)");
    expect(growth(9, 10)).toBe(" (−10%)");
    expect(growth(5, 0)).toBe("");
    expect(growth(5, 2, true)).toBe("");
    expect(growth(4, 4, true)).toBe(" (±0%)");
  });

  it("когорты: прошлая неделя — 7 дней (окно открыто), позапрошлая — 7 и 14", () => {
    const cur = normalizeMetrics({ cohort: { n: 6, roots7: 3, roots14: 3, rec7: 0, rec14: 0, open7: 4, open14: 6 } });
    const prev = normalizeMetrics({ cohort: { n: 5, roots7: 3, roots14: 4, rec7: 1, rec14: 3, open7: 0, open14: 2 } });
    const [a, b] = cohortLines(cur, prev);
    expect(a).toBe("👥 Когорта прошлой недели: 6 семей → «Корни» за 7 дн 50%, книга записана за 7 дн 0% · окно 7 дн ещё открыто у 4");
    expect(b).toContain("книга записана за 7 дн —"); // 1 из 5 — меньше k
    expect(b).toContain("за 14 дн — «Корни» 80%, книга 60% (окно 14 дн открыто у &lt;3)");
  });

  it("тревога /unit: p90 выше 5 % цены (≈ $1.55); меньше K_MIN книг — без тревоги", () => {
    const b = (xs: number[]) => xs.map((usd, i) => ({ at: String(i), usd }));
    expect(unitAlarm(b([1, 1]))).toBeNull();
    expect(unitAlarm(b([0.3, 0.4, 0.5]))).toMatchObject({ over: false });
    expect(unitAlarm(b([0.3, 0.4, 3]))).toMatchObject({ over: true });
    expect(unitAlarm(b([0.3, 0.4, 3]), 0.5)).toMatchObject({ over: false });
    expect(unitAlarm(b([1, 1, 1]))!.limitUsd).toBeCloseTo((14_900 * 0.05) / 480);
  });
});
