"use server";
// Л2e (#1306, флаг review_v2): действия страницы носителя для заданий Н2. Без входа: личная ссылка, токен проверяется в
// каждом действии (хэш в базе, срок, отзыв). Флаг выключен — ничего не делают. В логи — только 8 знаков id ссылки.
import { flag } from "@/lib/flags";
import { reportServerError } from "@/lib/observability/server";
import { TaskError } from "../_lib/v2/store";
import { N2AnswerError } from "../_lib/n2/core";
import { N2Error, completeN2, n2Transcribe, saveN2Answer, saveN2Contact } from "../_lib/n2/store";

export type N2Result<T = undefined> = { ok: true; data?: T } | { ok: false; error: string };

async function run<T>(what: string, fn: () => Promise<T>): Promise<N2Result<T>> {
  if (!flag("review_v2")) return { ok: false, error: "not_found" };
  try {
    return { ok: true, data: await fn() };
  } catch (e) {
    if (e instanceof N2Error || e instanceof N2AnswerError || e instanceof TaskError) return { ok: false, error: e.message };
    console.error(`[review-n2] ${what}:`, e instanceof Error ? e.message : e);
    reportServerError(e, "review-n2", { route: "/review/[token]" });
    return { ok: false, error: "server_error" };
  }
}

export async function n2AnswerAction(token: string, body: unknown): Promise<N2Result> {
  return run("ответ", async () => void (await saveN2Answer(token, body)));
}

export async function n2CompleteAction(token: string): Promise<N2Result> {
  return run("готово", async () => void (await completeN2(token)));
}

export async function n2ContactAction(token: string, email: string): Promise<N2Result<{ saved: boolean }>> {
  return run("почта", async () => ({ saved: (await saveN2Contact(token, String(email ?? "").slice(0, 200))).ok }));
}

export async function n2TranscribeAction(
  token: string,
  input: { audioBase64: string; mimeType: string; durationSec: number; consent: boolean },
): Promise<N2Result<string>> {
  return run("расшифровка", () =>
    n2Transcribe(token, {
      audioBase64: String(input?.audioBase64 ?? ""),
      mimeType: String(input?.mimeType ?? ""),
      durationSec: Number(input?.durationSec),
      consent: input?.consent === true,
    }),
  );
}
