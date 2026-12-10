// S1в (#977): транспорт «HTTP API провайдера» — заготовка под одного провайдера одним файлом. Что делает: один POST с таймаутом,
// 2xx — принято; 408 / 425 / 429 / 5xx и обрыв связи — повторить позже; остальные 4xx — насовсем (письмо или ключ не годятся).
// Тело ответа не читается и не логируется (в нём бывает адрес) — наружу только код «http-429».
// Подключение провайдера — docs/MAIL.md, «Как подключить провайдера по HTTP API»: файл lib/mail/providers/<имя>.ts вызывает
// httpTransport({ url, headers, body }) со своим форматом запроса, строка в HTTP_PROVIDERS (lib/mail/index.ts), MAIL_DRIVER=<имя>.
// Чистый модуль без окружения и server-only: fetch можно подменить (тесты).
import type { Delivery, Envelope, Transport } from "./transport";

export interface HttpTransportSpec {
  url: string;
  /** Заголовки, включая авторизацию (ключ из окружения; в журналы не попадает). */
  headers: Record<string, string>;
  /** Тело запроса в формате провайдера. */
  body(msg: Envelope): string;
  timeoutMs?: number;
  fetch?: typeof fetch;
}

export function httpTransport(spec: HttpTransportSpec): Transport {
  const doFetch = spec.fetch ?? fetch;
  return {
    name: "http",
    async deliver(msg: Envelope): Promise<Delivery> {
      let res: Response;
      try {
        res = await doFetch(spec.url, {
          method: "POST",
          headers: { "content-type": "application/json", ...spec.headers },
          body: spec.body(msg),
          redirect: "error", // ключ в заголовке не должен уйти на чужой адрес по редиректу
          signal: AbortSignal.timeout(spec.timeoutMs ?? 15_000),
        });
      } catch (e) {
        return { ok: false, kind: "retry", code: (e as { name?: string })?.name === "TimeoutError" ? "timeout" : "net" };
      }
      await res.body?.cancel().catch(() => undefined);
      if (res.ok) return { ok: true };
      const code = `http-${res.status}`;
      return res.status === 408 || res.status === 425 || res.status === 429 || res.status >= 500
        ? { ok: false, kind: "retry", code }
        : { ok: false, kind: "fail", code };
    },
  };
}
