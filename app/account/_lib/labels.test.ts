// S2d: подписи журнала доступа в кабинете — роль вместо имени, понятные причины, без внутренних путей.
import { describe, expect, it } from "vitest";
import { REISSUE_ACTION } from "@/app/admin/families/_lib/reissue";
import { LOCALES } from "@/lib/i18n/locales";
import { makeT } from "@/lib/i18n/translate";
import { actorText, hasLogAction, logActionText, orderTitle, reasonText, resourceText } from "./labels";

// Л11c (#1467): подписи — через словарь; русский — прежний (эти же утверждения были до перевода кабинета)
const t = makeT("ru");
const ACTOR_RU = { operator: actorText(t, "operator"), superadmin: actorText(t, "superadmin") };
const LOG_ACTION_RU = (a: string) => logActionText(t, a);
const reasonRu = (c: string | null) => reasonText(t, c);
const resourceRu = (r: string | null) => resourceText(t, r);

describe("журнал доступа: подписи", () => {
  it("Т7а: перевыпуск ссылки оператором (/admin/families) подписан, а не «действие сервиса»", () => {
    expect(LOG_ACTION_RU(REISSUE_ACTION)).toBe("выпустил новую ссылку на книгу");
  });
  it("кто — роль сотрудника, не имя", () => {
    expect(ACTOR_RU.operator).toBe("Сотрудник поддержки");
    expect(ACTOR_RU.superadmin).toBe("Администратор сервиса");
  });
  it("причины из раскрытия, возврата, удаления; неизвестный код — как есть, пусто — null", () => {
    expect(reasonRu("support_request")).toBe("обращение семьи");
    expect(reasonRu("consent_withdrawn")).toBe("отзыв согласия");
    expect(reasonRu("changed_mind")).toBe("передумали");
    expect(reasonRu("x_y")).toBe("x_y");
    expect(reasonRu(null)).toBeNull();
  });
  it("что затронуто — заказ, книга; внутренние строки не показываем", () => {
    expect(resourceRu("order:42")).toBe("заказ № 42");
    expect(resourceRu("family")).toBe("книга целиком");
    expect(resourceRu("books/abc/export/archive.zip")).toBeNull();
    expect(LOG_ACTION_RU("reveal")).toContain("открыл");
  });
  it("название заказа — из позиций каталога", () => {
    expect(orderTitle(t, [{ title: "Цифровая книга" }, { title: "Язык: корейский" }])).toBe("Цифровая книга, Язык: корейский");
    expect(orderTitle(t, [])).toBe("Заказ");
  });
});

describe("А5-1: break-glass и переезд в журнале семьи", () => {
  it("каждое действие break-glass подписано; что открыто — без внутренних путей", async () => {
    const { GRANT_RESOURCE } = await import("@/lib/staff/breakglass");
    for (const a of ["grant_request", "grant_open", "grant_close", "grant_cancel", "move_request", "move_rollback", "move_notice"]) expect(hasLogAction(a), a).toBe(true);
    expect(LOG_ACTION_RU("grant_open")).toContain("60 минут");
    expect(resourceRu(GRANT_RESOURCE)).toBe("имена, ссылки и тексты книги");
    expect(resourceRu("region:eu->kz1")).toBe("регион хранения eu → kz1");
  });
});

describe("А5-2: чтение данных и смена роли в журнале семьи", () => {
  it("смена роли и чтение подписаны; роли «было → стало» — по-русски, без внутренних кодов", () => {
    expect(LOG_ACTION_RU("member_role")).toBe("сменил роль участника книги");
    expect(LOG_ACTION_RU("read")).toContain("просмотрел");
    expect(resourceRu("role:viewer->editor")).toBe("читатель → соавтор");
    expect(resourceRu("role:editor->viewer")).toBe("соавтор → читатель");
    expect(resourceRu("role:owner->viewer")).toBeNull();
  });
});

describe("#2065: функция книги", () => {
  it("суперадмин включил или выключил функцию одной книге — своя подпись на каждом языке, не «действие сервиса»", () => {
    for (const l of LOCALES) {
      const tl = makeT(l);
      expect(logActionText(tl, "family_flag"), l).not.toBe(logActionText(tl, "no_such_action"));
    }
    expect(LOG_ACTION_RU("family_flag")).toBe("включил или выключил функцию книги");
    expect(resourceRu("flag:third_lang:on")).toBeNull(); // код функции семье не показываем
  });
});
