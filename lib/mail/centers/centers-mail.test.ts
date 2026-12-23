// Ц2: письма центров — тексты полны на 6 языках, подстановки заполнены, название центра не ломает тему, секрет не попадает в журнал.
import { describe, expect, it, vi } from "vitest";
import { DevMailer, NO_RETRY_TEMPLATES } from "../port";
import { MAIL_LANGS } from "../v3/content";
import { renderV3 } from "../v3/content";
import { CENTER_MAIL, CENTER_MAIL_KINDS, centerMailSample, centerMailText } from "./index";

const URL_ = "https://example.org/center/join/secret-part";

describe("письма центров", () => {
  it.each(CENTER_MAIL_KINDS.flatMap((k) => MAIL_LANGS.map((l) => [k, l] as const)))("%s · %s: все строки есть, подстановки заполнены", (kind, lang) => {
    const m = centerMailText(centerMailSample(URL_, kind), lang);
    for (const s of Object.values(m)) {
      expect(s.trim()).not.toBe("");
      expect(s).not.toMatch(/[{}]/);
    }
    const v3 = renderV3("center_mail", centerMailSample(URL_, kind), { origin: "https://example.org", lang });
    expect(v3.html).toContain(URL_);
    expect(v3.text).toContain(URL_);
  });

  it("слов «хранитель», «организация», «токен», «резерв» в письмах нет", () => {
    expect(JSON.stringify(Object.values(CENTER_MAIL).map((t) => [t.subject.ru, t.lead.ru, t.next.ru, t.button.ru]))).not.toMatch(/хранител|организаци|токен|резерв/i);
  });

  it("перевод строки в названии центра не разрывает тему", () => {
    const m = centerMailText({ kind: "member_invite", center: "Музей\r\nBcc: a@example.org", url: URL_, vars: { days: "7" } }, "ru");
    expect(m.subject).not.toMatch(/[\r\n]/);
  });

  it("в очередь повторов не ложится, в журнал не идут ни адрес, ни ссылка; на экран — только в dev", async () => {
    expect(NO_RETRY_TEMPLATES.has("center_mail")).toBe(true);
    const lines: string[] = [];
    const log = vi.spyOn(console, "log").mockImplementation((...a) => void lines.push(a.join(" ")));
    const r = await new DevMailer().send("center_mail", "person@example.org", centerMailSample(URL_));
    log.mockRestore();
    expect(r.shown).toBe(URL_);
    expect(lines.join("\n")).not.toContain("secret-part");
    expect(lines.join("\n")).not.toContain("person@example.org");
  });
});
