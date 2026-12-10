// S2d: подписи журнала доступа в кабинете — роль вместо имени, понятные причины, без внутренних путей.
import { describe, expect, it } from "vitest";
import { REISSUE_ACTION } from "@/app/admin/families/_lib/reissue";
import { ACTOR_RU, LOG_ACTION_RU, orderTitle, reasonRu, resourceRu } from "./labels";

describe("журнал доступа: подписи", () => {
  it("Т7а: перевыпуск ссылки оператором (/admin/families) подписан, а не «действие сервиса»", () => {
    expect(LOG_ACTION_RU[REISSUE_ACTION]).toBe("выпустил новую ссылку на книгу");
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
    expect(LOG_ACTION_RU.reveal).toContain("открыл");
  });
  it("название заказа — из позиций каталога", () => {
    expect(orderTitle([{ title: "Цифровая книга" }, { title: "Язык: корейский" }])).toBe("Цифровая книга, Язык: корейский");
    expect(orderTitle([])).toBe("Заказ");
  });
});
