// Выбор дубля без перезагрузки: быстрые нажатия подряд не теряются и не перетирают друг друга.
import { describe, expect, it } from "vitest";
import { createTakeSaver, type TakeState } from "./take-saver";

/** Сервер-заглушка: запросы копятся, отвечаем вручную — как при медленной сети */
function harness(initial: number | null = null) {
  const sent: number[] = [];
  const waiting: ((r: { ok: boolean; message?: string }) => void)[] = [];
  const states: TakeState[] = [];
  const saver = createTakeSaver({
    initial,
    send: (take) => (sent.push(take), new Promise((res) => waiting.push(res))),
    on: (s) => states.push(s),
  });
  const reply = async (r: { ok: boolean; message?: string } = { ok: true }) => {
    waiting.shift()!(r);
    await new Promise((res) => setTimeout(res, 0));
  };
  return { saver, sent, states, reply, last: () => states.at(-1)! };
}

describe("выбор дубля в /admin/voice без перезагрузки страницы", () => {
  it("нажали дубль — сразу «сохраняем», после ответа — «сохранено»", async () => {
    const h = harness();
    h.saver.pick(1);
    expect(h.last()).toEqual({ status: "saving", take: 1 });
    expect(h.sent).toEqual([1]);
    await h.reply();
    expect(h.last()).toEqual({ status: "saved", take: 1 });
    expect(h.saver.saved()).toBe(1);
  });

  it("три нажатия подряд, пока первый запрос в пути: уходит первый и последний, промежуточный пропущен; итог — последний", async () => {
    const h = harness(0);
    h.saver.pick(1);
    h.saver.pick(2);
    h.saver.pick(1);
    h.saver.pick(2);
    expect(h.sent).toEqual([1]); // второй запрос не уходит, пока не ответил первый — порядок на сервере сохранён
    expect(h.last()).toEqual({ status: "saving", take: 2 }); // экран уже показывает последний выбор
    await h.reply();
    expect(h.sent).toEqual([1, 2]);
    await h.reply();
    expect(h.last()).toEqual({ status: "saved", take: 2 });
    expect(h.saver.saved()).toBe(2);
  });

  it("передумали и вернулись к сохранённому дублю, пока запрос в пути, — лишний запрос не уходит", async () => {
    const h = harness(0);
    h.saver.pick(1);
    h.saver.pick(0);
    h.saver.pick(1);
    await h.reply();
    expect(h.sent).toEqual([1]);
    expect(h.last()).toEqual({ status: "saved", take: 1 });
  });

  it("сохранить не вышло — экран возвращается к последнему сохранённому дублю, сообщение — от сервера", async () => {
    const h = harness(0);
    h.saver.pick(2);
    await h.reply({ ok: false, message: "Не нашли фразу — обновите страницу." });
    expect(h.last()).toEqual({ status: "error", take: 0, message: "Не нашли фразу — обновите страницу." });
    expect(h.saver.saved()).toBe(0);
    // выбора не было вовсе — возвращать некуда
    const fresh = harness(null);
    fresh.saver.pick(1);
    await fresh.reply({ ok: false });
    expect(fresh.last()).toMatchObject({ status: "error", take: null });
  });

  it("первый запрос упал, а следующий выбор уже ждал — он уходит и сохраняется; нет связи — тоже не падаем", async () => {
    const h = harness(0);
    h.saver.pick(1);
    h.saver.pick(2);
    await h.reply({ ok: false });
    expect(h.sent).toEqual([1, 2]);
    await h.reply();
    expect(h.last()).toEqual({ status: "saved", take: 2 });

    const states: TakeState[] = [];
    const offline = createTakeSaver({ initial: 0, send: () => Promise.reject(new Error("Failed to fetch")), on: (s) => states.push(s) });
    offline.pick(1);
    await new Promise((res) => setTimeout(res, 0));
    expect(states.at(-1)).toEqual({ status: "error", take: 0, message: "Нет связи — выбор не сохранён." });
    offline.pick(2); // после ошибки можно выбирать снова
    await new Promise((res) => setTimeout(res, 0));
    expect(states.at(-1)).toMatchObject({ status: "error", take: 0 });
  });

  it("нажали уже сохранённый дубль — запроса нет", () => {
    const h = harness(1);
    h.saver.pick(1);
    expect(h.sent).toEqual([]);
    expect(h.last()).toEqual({ status: "saved", take: 1 });
  });
});
