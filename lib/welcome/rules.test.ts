import { describe, expect, it } from "vitest";
import { marksAutoplayed, shouldAutoplay, showWelcome, welcomeButton, welcomeNext, type WelcomeAudio, type WelcomeEvent } from "./rules";

describe("когда показывать приветствие (чат G3, #840)", () => {
  it("флаг включён, историй нет, «К первому вопросу» не нажимали — показываем", () => {
    expect(showWelcome({ on: true, stories: 0, doneAt: null })).toBe(true);
    expect(showWelcome({ on: true, stories: 0, doneAt: undefined })).toBe(true);
  });
  it("флаг выключен — никогда", () => {
    expect(showWelcome({ on: false, stories: 0, doneAt: null })).toBe(false);
  });
  it("у семьи есть история — никогда", () => {
    expect(showWelcome({ on: true, stories: 1, doneAt: null })).toBe(false);
  });
  it("приветствие пройдено — больше не показываем", () => {
    expect(showWelcome({ on: true, stories: 0, doneAt: "2026-12-04T10:00:00Z" })).toBe(false);
  });
  it("автозапуск — пока звук ни разу не пошёл", () => {
    expect(shouldAutoplay(null)).toBe(true);
    expect(shouldAutoplay(undefined)).toBe(true);
    expect(shouldAutoplay("2026-12-04T10:00:00Z")).toBe(false);
  });
});

function run(events: WelcomeEvent[], from: WelcomeAudio = "wait"): { s: WelcomeAudio; marks: number } {
  let s = from;
  let marks = 0;
  for (const e of events) {
    if (marksAutoplayed(s, e)) marks++;
    s = welcomeNext(s, e);
  }
  return { s, marks };
}

describe("звук экрана: переходы", () => {
  it("первый заход: готов к сроку → сам стартует → playing → отметка на сервере (один раз)", () => {
    const r = run([{ type: "ready", autoplay: true }, { type: "playing" }]);
    expect(r).toEqual({ s: "playing", marks: 1 });
    expect(welcomeButton(r.s)).toBe("pause");
  });

  it("iPhone не пустил автозапуск: blocked, «▶ Послушать», отметки НЕТ", () => {
    const r = run([{ type: "ready", autoplay: true }, { type: "notAllowed" }]);
    expect(r).toEqual({ s: "blocked", marks: 0 });
    expect(welcomeButton(r.s)).toBe("play");
  });

  it("второй заход / не успели к сроку: без автозапуска, «▶ Послушать»", () => {
    const r = run([{ type: "ready", autoplay: false }]);
    expect(r).toEqual({ s: "ready", marks: 0 });
    expect(welcomeButton(r.s)).toBe("play");
  });

  it("звука ещё нет — кнопки нет (место занято), нажатие ничего не делает", () => {
    expect(welcomeButton("wait")).toBeNull();
    expect(welcomeNext("wait", { type: "tap" })).toBe("wait");
  });

  it("синтез не удался — только текст", () => {
    expect(run([{ type: "failed" }]).s).toBe("none");
    expect(welcomeButton("none")).toBeNull();
    expect(welcomeNext("none", { type: "ready", autoplay: true })).toBe("none");
  });

  it("▶ → звучит → ❚❚ → пауза → ▶ → снова звучит; отметка — при первом реальном звуке", () => {
    const r = run([{ type: "ready", autoplay: false }, { type: "tap" }, { type: "playing" }, { type: "tap" }, { type: "paused" }, { type: "tap" }, { type: "playing" }]);
    expect(r.s).toBe("playing");
    expect(r.marks).toBe(2); // сервер ставит welcome_autoplayed_at только если пусто — повтор безвреден
  });

  it("отзвучало — «▶ Послушать» (сначала)", () => {
    const r = run([{ type: "ready", autoplay: true }, { type: "playing" }, { type: "ended" }]);
    expect(r.s).toBe("ended");
    expect(welcomeButton(r.s)).toBe("play");
  });

  it("уход / свёрнутая вкладка / «К первому вопросу» — звук молчит", () => {
    expect(run([{ type: "ready", autoplay: true }, { type: "playing" }, { type: "stop" }]).s).toBe("paused");
    expect(run([{ type: "ready", autoplay: true }, { type: "stop" }]).s).toBe("paused");
  });

  it("playing без попытки (чужой звук) — не наш, ничего не меняем", () => {
    expect(run([{ type: "playing" }]).s).toBe("wait");
    expect(run([{ type: "ready", autoplay: false }, { type: "playing" }])).toEqual({ s: "ready", marks: 0 });
  });
});
