"use server";
// U1 (#770): ответ со страницы «Решения» /f/<токен>/decisions. То же общее действие lib/decisions, что у
// прежнего блока «Решения» (decideByFamily), и ещё «Как в рассказе» — анкета рассказчика берёт значение из рассказа
// (applyProfileFromStory). Показ главы поменялся — шаг сборщика (перевод, связка), как в /admin/chapters.
// Работает и без JavaScript: форма → ответ → возврат на страницу «Решения» с подтверждением.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { hookStoryDirty, markAndFire } from "@/lib/book/assemble/refresh";
import { getBookLevel } from "@/lib/book/build";
import { requestOrigin } from "@/lib/book/chapter";
import { familyForAction } from "@/lib/authz/server";
import { applyProfileFromStory, decideByFamily, type Decided } from "@/lib/decisions";
import { profileKey } from "@/lib/decisions/items";
import { isDecisionChoice, isDecisionKind } from "@/lib/decisions/shared";
import { applyWordCheck } from "@/lib/decisions/words-db";

/** Подтверждение семье: решение меняет книгу — она пересоберётся. */
const REBUILD = "Готово — книга пересоберётся.";

export async function decidePageAction(fd: FormData): Promise<void> {
  const token = String(fd.get("token") ?? "").trim();
  const type = String(fd.get("type") ?? "");
  const id = String(fd.get("id") ?? "").trim();
  const choice = String(fd.get("choice") ?? "");
  const view = token ? await familyForAction(token, "edit") : null; // S3a: право — через lib/authz
  if (!view) redirect("/");
  const path = `/f/${token}/decisions`;
  const back = (message: string, ok: boolean): never => {
    revalidatePath(path);
    revalidatePath(`/f/${token}`);
    redirect(`${path}?${new URLSearchParams({ [ok ? "decided" : "undecided"]: message.slice(0, 300) }).toString()}`);
  };
  const { family, storyteller } = view;
  if (!isDecisionKind(type) || !isDecisionChoice(choice)) back("Не поняли ответ — обновите страницу и попробуйте ещё раз.", false);

  // чат C: «Проверьте слово» — слово в тексте рассказа и в словаре семьи, карточка уходит
  if (type === "asr") {
    const pick = String(fd.get("pick") ?? "");
    if (pick !== "suggestion" && pick !== "heard" && pick !== "own") back("Это пока недоступно.", false);
    const res = await applyWordCheck(family.id, token, { key: id, storyId: String(fd.get("story") ?? "").trim(), pick: pick as "suggestion" | "heard" | "own", word: String(fd.get("word") ?? "") });
    revalidatePath(`/chapter/${String(fd.get("story") ?? "").trim()}`);
    // чат T: слово поменялось в тексте рассказа — его глава пересоберётся после окна тишины
    if (res.ok) hookStoryDirty(await requestOrigin(), String(fd.get("story") ?? "").trim(), "decision");
    back(res.message, res.ok);
  }

  let done: Decided;
  if (type === "profile" && choice === "story") {
    const level = storyteller ? await getBookLevel(family.id) : null;
    const conflict = level?.profile.find((c) => profileKey(c) === id);
    done = conflict && storyteller ? await applyProfileFromStory(family.id, storyteller.id, conflict) : { ok: false, message: "Этот вопрос уже решён — обновите страницу." };
  } else {
    done = await decideByFamily(family.id, { type: type as never, id }, choice as never);
  }
  const key = done.ok && done.chapter ? { familyId: done.chapter.family_id, storytellerId: done.chapter.storyteller_id, block: done.chapter.block } : null;
  // чат T: не прямой шаг, а отметка с окном тишины — несколько решений подряд дают одну пересборку
  if (key) markAndFire(await requestOrigin(), key, "decision");
  back(done.ok ? REBUILD : done.message, done.ok);
}
