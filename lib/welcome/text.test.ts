import { readFileSync } from "node:fs";
import { ru } from "@/lib/i18n/dict/ru";
import { describe, expect, it } from "vitest";
import { addressOf, RECORD_DONE_LABEL, RECORD_START_LABEL, welcomeText, welcomeTitle } from "./text";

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
    expect(welcomeText(null).spoken).toContain(`нажмите красную кнопку «${RECORD_START_LABEL}». Закончили — «${RECORD_DONE_LABEL}».`);
  });
});
