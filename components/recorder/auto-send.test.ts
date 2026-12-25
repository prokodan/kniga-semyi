// #816 (флаг send_on_done): «Готово» само отправляет рассказ через 10 секунд. Правила — чистые функции, экран — e2e/send-on-done.family.spec.ts.
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { AUTO_SEND_MIN_SEC, AUTO_SEND_SEC, autoSendable, secondsLeft } from "./auto-send";
import { AutoSend } from "./AutoSend";
import { takeKey, uploadedOf, uploadOnce } from "./uploaded";
import type { Take } from "./useRecorder";

const take = (o: Partial<Take> = {}): Take => ({ blob: new Blob(["звук"]), url: "blob:1", mime: "audio/mp4", durationSec: 40, source: "mic", stoppedBy: "user", ...o });

describe("что уходит само", () => {
  it("запись с микрофона, которую человек закончил кнопкой «Готово»", () => {
    expect(autoSendable(take())).toBe(true);
    expect(autoSendable(null)).toBe(false);
  });
  it("случайно короткая запись ждёт решения человека: короче 5 секунд сама не уходит", () => {
    expect(AUTO_SEND_MIN_SEC).toBe(5);
    expect(autoSendable(take({ durationSec: 4.9 }))).toBe(false);
    expect(autoSendable(take({ durationSec: 0 }))).toBe(false);
    expect(autoSendable(take({ durationSec: 5 }))).toBe(true);
  });
  it("оборвалась, упёрлась в предел, нашлась после закрытой вкладки или выбрана файлом — не уходит сама", () => {
    expect(autoSendable(take({ stoppedBy: "interrupted" }))).toBe(false);
    expect(autoSendable(take({ stoppedBy: "limit" }))).toBe(false);
    expect(autoSendable(take({ stoppedBy: undefined }))).toBe(false);
    expect(autoSendable(take({ restored: { questionId: "roots-01" } }))).toBe(false);
    expect(autoSendable(take({ source: "file" }))).toBe(false);
  });
});

describe("10 секунд", () => {
  it("считаются от срока, а не от тиков: телефон уснул — счёт не растягивается", () => {
    const due = 100_000 + AUTO_SEND_SEC * 1000;
    expect(secondsLeft(due, 100_000)).toBe(10);
    expect(secondsLeft(due, 100_400)).toBe(10);
    expect(secondsLeft(due, 109_001)).toBe(1);
    expect(secondsLeft(due, due)).toBe(0);
    expect(secondsLeft(due, due + 3_600_000)).toBe(0);
  });
  it("на экране «Отправляем…», «Отменить» и «Записать заново»; секунды голосом не читаются каждую секунду", () => {
    for (const v3 of [true, false]) {
      const html = renderToStaticMarkup(h(AutoSend, { v3, onDue: () => {}, onCancel: () => {}, onAgain: () => {} }));
      expect(html).toContain("Отправляем…");
      expect(html).toMatch(/data-testid="record-auto-cancel"[^>]*>Отменить</);
      expect(html).toMatch(/data-testid="record-again"[^>]*>Записать заново</);
      expect(html).toMatch(/role="status"/);
      expect(html).toMatch(/aria-hidden="true"[^>]*data-testid="record-auto-left"|data-testid="record-auto-left"[^>]*aria-hidden="true"/);
    }
  });
});

describe("повтор отправки не загружает запись второй раз", () => {
  it("загрузка дошла, ответ нет → повтор берёт тот же путь", async () => {
    const t = take();
    const run = vi.fn(async () => ({ path: "f/s/story-1.m4a" }));
    expect(await uploadOnce(t, undefined, run)).toEqual({ path: "f/s/story-1.m4a" });
    expect(await uploadOnce(t, undefined, run)).toEqual({ path: "f/s/story-1.m4a" });
    expect(run).toHaveBeenCalledTimes(1);
    expect(uploadedOf(t)).toEqual({ path: "f/s/story-1.m4a" });
  });
  it("загрузка не дошла → повтор грузит заново; другая запись — свой путь", async () => {
    const t = take();
    const run = vi.fn().mockRejectedValueOnce(new Error("нет связи")).mockResolvedValue({ path: "f/s/story-2.m4a" });
    await expect(uploadOnce(t, undefined, run)).rejects.toThrow("нет связи");
    expect(await uploadOnce(t, undefined, run)).toEqual({ path: "f/s/story-2.m4a" });
    expect(uploadedOf(take())).toBeNull();
  });
});

describe("голос родного: ключ дубля", () => {
  it("один на дубль — по нему сервер узнаёт повтор; у другой записи — свой", async () => {
    const t = take();
    const key = await takeKey(t);
    expect(key).toMatch(/^[0-9a-f]{64}$/);
    expect(await takeKey(t)).toBe(key);
    expect(await takeKey(take())).not.toBe(key);
  });
});
