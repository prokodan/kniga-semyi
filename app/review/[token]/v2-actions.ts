"use server";
// Л1e (#1273, флаг review_v2): действия страницы носителя v2. Без входа: личная ссылка, токен проверяется в каждом
// действии (хэш в базе, срок, отзыв). Флаг выключен — ничего не делают. В логи — только 8 знаков id ссылки.
import { after } from "next/server";
import { digestNow } from "@/app/admin/quality/findings/_lib/store";
import { flag } from "@/lib/flags";
import { reportServerError } from "@/lib/observability/server";
import { AnswerError } from "../_lib/v2/core";
import {
  TaskError,
  completeTask,
  dictate,
  phraseAudio,
  saveAnswer,
  saveContact,
} from "../_lib/v2/store";

export type ActionResult<T = undefined> =
  { ok: true; data?: T } | { ok: false; error: string };

async function run<T>(
  what: string,
  fn: () => Promise<T>,
): Promise<ActionResult<T>> {
  if (!flag("review_v2")) return { ok: false, error: "not_found" };
  try {
    return { ok: true, data: await fn() };
  } catch (e) {
    if (e instanceof TaskError || e instanceof AnswerError)
      return { ok: false, error: e.message };
    console.error(`[review-v2] ${what}:`, e instanceof Error ? e.message : e);
    reportServerError(e, "review-v2", { route: "/review/[token]" });
    return { ok: false, error: "server_error" };
  }
}

export async function answerAction(
  token: string,
  body: unknown,
): Promise<ActionResult> {
  return run("ответ", async () => {
    await saveAnswer(token, body);
    return undefined;
  });
}

/** «Готово»: ссылка закрыта → разбор её ответов (находки) — после ответа носителю. */
export async function completeAction(token: string): Promise<ActionResult> {
  return run("готово", async () => {
    const { linkId } = await completeTask(token);
    const started = Date.now();
    after(async () => {
      try {
        await digestNow("link", { linkId, deadline: started + 55_000 });
      } catch (e) {
        console.error(
          `[review-v2] разбор ссылки ${linkId.slice(0, 8)}:`,
          e instanceof Error ? e.message : e,
        );
      }
    });
    return undefined;
  });
}

export async function contactAction(
  token: string,
  email: string,
): Promise<ActionResult<{ saved: boolean }>> {
  return run("почта", async () => ({
    saved: (await saveContact(token, String(email ?? "").slice(0, 200))).ok,
  }));
}

export async function audioAction(
  token: string,
  itemId: string,
): Promise<ActionResult<string[] | null>> {
  return run("голос", () => phraseAudio(token, String(itemId)));
}

export async function dictateAction(
  token: string,
  input: { audioBase64: string; mimeType: string; durationSec: number },
): Promise<ActionResult<string>> {
  return run("диктовка", () =>
    dictate(token, {
      audioBase64: String(input?.audioBase64 ?? ""),
      mimeType: String(input?.mimeType ?? ""),
      durationSec: Number(input?.durationSec),
    }),
  );
}
