import { readFileSync } from "node:fs";
import { ru } from "@/lib/i18n/dict/ru";
import { describe, expect, it } from "vitest";
import { addressOf, RECORD_DONE_LABEL, RECORD_START_LABEL, WELCOME_GO_LABEL, welcomeText, welcomeTextIn, welcomeTitle } from "./text";
import { hasOwn, translate } from "@/lib/i18n/translate";
import type { Locale } from "@/lib/i18n/locales";

describe("обращение по имени (чат G3, #840)", () => {
  it("ФИО — без фамилии, где бы она ни стояла", () => {
    expect(addressOf("Ким Николай Петрович")).toBe("Николай Петрович");
    expect(addressOf("Николай Петрович Ким")).toBe("Николай Петрович");
    expect(addressOf("Пак Анна Ильинична")).toBe("Анна Ильинична");
    expect(addressOf("Ли Мария Сергеевна")).toBe("Мария Сергеевна");
    expect(addressOf("Алиев Руслан Мамед оглы".split(" ").slice(0, 3).join(" "))).toBe("Руслан Мамед"); // отчества не видно — «Ф И О»
    expect(addressOf("Тен Валентин Ильич")).toBe("Валентин Ильич");
  });

  it("имя и отчество, просто имя — как записала семья", () => {
    expect(addressOf("Николай Петрович")).toBe("Николай Петрович");
    expect(addressOf("  Сәуле  ")).toBe("Сәуле");
    expect(addressOf("Валентина")).toBe("Валентина");
  });

  it("«папа», «дедушка», «апа» и т. п. — без имени", () => {
    for (const n of ["папа", "Папа", "Дедушка", "дедушка Коля", "Бабушка Сәуле", "апа", "Ата", "наш папа", "Хальмони", "мама Роза", "Бабуля"]) {
      expect(addressOf(n), n).toBeNull();
      expect(welcomeTitle(n), n).toBe("Здравствуйте!");
    }
  });

  it("пусто или больше трёх слов — без имени", () => {
    expect(addressOf("")).toBeNull();
    expect(addressOf(null)).toBeNull();
    expect(addressOf("Ким Николай Петрович младший")).toBeNull();
  });

  it("заголовок", () => {
    expect(welcomeTitle("Ким Николай Петрович")).toBe("Здравствуйте, Николай Петрович!");
    expect(welcomeTitle("папа")).toBe("Здравствуйте!");
  });
});

describe("текст приветствия", () => {
  it("озвучка — слово в слово как на экране: заголовок и абзацы подряд", () => {
    const t = welcomeText("Николай Петрович");
    expect(t.spoken).toBe([t.title, ...t.paragraphs].join(" "));
    expect(t.paragraphs[0]).toMatch(/^Я буду задавать вопросы о вашей жизни/);
    expect(t.paragraphs.at(-1)).toMatch(/вас ждёт подарок\. Начнём\?$/);
  });

  it("коротко: на экране без прокрутки и голос ≈ 25 с — не больше 60 слов", () => {
    const t = welcomeText("Николай Петрович");
    expect(t.spoken.split(/\s+/).length).toBeLessThanOrEqual(60);
  });

  it("подписи кнопок — настоящие подписи экрана записи", () => {
    // I1 (#1166): подписи рекордера — в словаре интерфейса (ru), рекордер берёт их по ключу
    const src = readFileSync("components/recorder/Recorder.tsx", "utf8");
    expect(src).toContain(`t("rec.start")`);
    expect(src).toContain(`t("rec.done")`);
    expect(ru["rec.start"]).toBe(RECORD_START_LABEL);
    expect(ru["rec.done"]).toBe(RECORD_DONE_LABEL);
    expect(welcomeText(null).spoken).toContain(`нажмите большую кнопку «${RECORD_START_LABEL}». Закончили — «${RECORD_DONE_LABEL}».`);
  });
});

describe("З1: приветствие на языке рассказа", () => {
  const LOCS: Locale[] = ["en", "kk", "ko", "uk", "tr"];

  it("ru — слово в слово как welcomeText (ru-путь), ключи словаря ru = прежние строки", () => {
    for (const name of [null, "Николай Петрович", "Дедушка Коля"]) expect(welcomeTextIn(name, "ru")).toEqual(welcomeText(name));
    expect(translate("ru", "welcome.go")).toBe(WELCOME_GO_LABEL);
    expect(translate("ru", "welcome.p2", { start: RECORD_START_LABEL, done: RECORD_DONE_LABEL })).toBe(welcomeText(null).paragraphs[1]);
    expect(translate("ru", "welcome.p1")).toBe(welcomeText(null).paragraphs[0]);
    expect(translate("ru", "welcome.p3")).toBe(welcomeText(null).paragraphs[2]);
  });

  for (const l of LOCS) {
    it(`${l}: свой перевод, без русского текста; имя — обращением, подписи кнопок — как у рекордера`, () => {
      for (const k of ["welcome.hello", "welcome.helloName", "welcome.p1", "welcome.p2", "welcome.p3", "welcome.go"] as const) expect(hasOwn(l, k)).toBe(true);
      const w = welcomeTextIn("Ким Николай Петрович", l);
      expect(w.title).toContain("Николай Петрович");
      expect(w.paragraphs).toHaveLength(3);
      expect(w.paragraphs[1]).toContain(translate(l, "rec.start"));
      expect(w.paragraphs[1]).toContain(translate(l, "rec.done"));
      expect(w.spoken).toBe([w.title, ...w.paragraphs].join(" "));
      expect(w.paragraphs.join(" ")).not.toMatch(/Здравствуйте|Начнём/);
      // слово родства — без имени
      expect(welcomeTextIn("Дедушка", l).title).toBe(translate(l, "welcome.hello"));
    });
  }
});
