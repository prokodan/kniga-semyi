// А1в «ошибки кодами»: в код и описание не попадает текст исключения — только безопасный набор.
import { describe, expect, it } from "vitest";
import { describeError, errorText, reasonCode, schemaErrorCode } from "./error-code";
import { AiUnavailableError, ProviderError } from "./types";

const SECRET = "Бабушка Зуфар родилась в деревне Уштобе";

describe("describeError", () => {
  it("SyntaxError от JSON.parse (в сообщении V8 — начало текста) → json_parse без текста", () => {
    let err: unknown;
    try {
      JSON.parse(`${SECRET} не json`);
    } catch (e) {
      err = e;
    }
    const t = errorText(err);
    expect(t).toBe("json_parse: SyntaxError");
    expect(t).not.toContain("Бабушка");
  });

  it("ошибка провайдера: HTTP-статус и коды из тела, эхо запроса отбрасывается", () => {
    const e = new ProviderError(`HTTP 400: {"error":{"message":"Invalid input: ${SECRET}","type":"invalid_request_error","code":"model_not_found"}}`, "error", "openai");
    const c = describeError(e);
    expect(c.code).toBe("provider_http");
    expect(c.detail).toBe("openai HTTP 400 invalid_request_error model_not_found");
    expect(errorText(e)).not.toContain("Бабушка");
    expect(describeError(new ProviderError(`HTTP 403: PERMISSION_DENIED ${SECRET}`, "error", "gemini")).detail).toBe("gemini HTTP 403 PERMISSION_DENIED");
  });

  it("Г3 (#1637): имя неверного поля из тела OpenAI (param) — без значения", () => {
    const e = new ProviderError(
      `HTTP 400: {"error":{"message":"Audio file might be corrupted or unsupported: ${SECRET}","type":"invalid_request_error","param":"file","code":"invalid_value"}}`,
      "error",
      "openai",
    );
    expect(describeError(e).detail).toBe("openai HTTP 400 invalid_request_error invalid_value param:file");
    expect(describeError(new ProviderError(`HTTP 400: {"error":{"param":"timestamp_granularities[]","code":"invalid_value"}}`, "error", "openai")).detail).toBe(
      "openai HTTP 400 invalid_value param:timestamp_granularities",
    );
    expect(errorText(e)).not.toContain("Бабушка");
  });

  it("лимит, таймаут, сеть, пустой ответ, не JSON", () => {
    expect(errorText(new ProviderError("429 rate limited", "rate_limited", "gemini"))).toBe("rate_limited: gemini");
    expect(errorText(new ProviderError("timeout", "timeout", "openai"))).toBe("timeout: openai");
    expect(errorText(new ProviderError(`network: ${SECRET}`, "error", "vertex"))).toBe("network: vertex network");
    expect(errorText(new ProviderError("пустой ответ (SAFETY)", "bad_output", "gemini"))).toBe("bad_output: gemini empty");
    expect(errorText(new ProviderError("ответ не JSON", "bad_output", "openai"))).toBe("bad_output: openai not_json");
  });

  it("схема ответа: пути и коды проблем, без значений", () => {
    const c = schemaErrorCode([
      { code: "invalid_type", path: ["pages", 2, "text"] },
      { code: "invalid_enum_value", path: ["mood"] },
    ]);
    expect(c).toEqual({ code: "bad_output", detail: "schema invalid_type@pages.2.text, invalid_enum_value@mood" });
  });

  it("AiUnavailableError: шаг и коды причин попыток, без текстов", () => {
    const e = new AiUnavailableError("edit", [
      { provider: "gemini", model: "flash", reason: "rate_limited: gemini" },
      { provider: "openai", model: "gpt", reason: "остывает после 429/таймаута" },
    ]);
    expect(errorText(e)).toBe("ai_unavailable: edit: gemini/flash rate_limited, openai/gpt cooling_down");
  });

  it("ошибка базы (код Postgres) и неизвестное исключение", () => {
    expect(describeError({ name: "PostgrestError", code: "23505", message: `duplicate key value (${SECRET})` })).toEqual({ code: "db_23505", detail: "PostgrestError 23505" });
    expect(errorText(new TypeError(`Cannot read ${SECRET}`))).toBe("internal: TypeError");
    expect(errorText("строка с текстом семьи")).toBe("internal: Error");
  });
});

describe("reasonCode (2C-3)", () => {
  it("сбой формата ответа — свои коды; статус и пропуски — как в А1в", () => {
    expect(reasonCode("error: неверный формат: bad_output@root")).toBe("bad_format");
    expect(reasonCode("error: ответ не JSON")).toBe("not_json");
    expect(reasonCode("error: HTTP 500")).toBe("error");
    expect(reasonCode("rate_limited: 429 rate limited")).toBe("rate_limited");
    expect(reasonCode("остывает после 429/таймаута")).toBe("cooling_down");
    const e = new AiUnavailableError("assemble", [{ provider: "gemini", model: "lite", reason: `error: неверный формат: ${SECRET}` }]);
    expect(errorText(e)).toBe("ai_unavailable: assemble: gemini/lite bad_format");
  });
});
