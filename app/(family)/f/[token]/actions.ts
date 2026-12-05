"use server";
// #452 (флаг book_assembler): действие блока «Решения» на странице семьи. Семья входит по ссылке с токеном — токен
// приходит в форме и сверяется здесь. Само решение — общее действие lib/decisions (тот же вход, что «Имя верное»).
// Работает и без JavaScript: обычная форма → ответ → возврат на страницу семьи к блоку «Решения».
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { fireChapter } from "@/lib/book/assemble/fire";
import { markAndFire } from "@/lib/book/assemble/refresh";
import { requestOrigin } from "@/lib/book/chapter";
import { getFamilyByToken } from "@/lib/db/access";
import { decideByFamily } from "@/lib/decisions";
import { isDecisionChoice, isDecisionKind } from "@/lib/decisions/shared";
import { env } from "@/lib/env";
import { flag } from "@/lib/flags";

export async function decideAction(fd: FormData): Promise<void> {
  const token = String(fd.get("token") ?? "").trim();
  const type = String(fd.get("type") ?? "");
  const id = String(fd.get("id") ?? "").trim();
  const choice = String(fd.get("choice") ?? "");
  const view = token ? await getFamilyByToken(token) : null;
  if (!view) redirect("/");
  const path = `/f/${token}`;
  const back = (message: string, ok: boolean): never => {
    revalidatePath(path);
    redirect(`${path}?${new URLSearchParams({ [ok ? "decided" : "undecided"]: message.slice(0, 300) }).toString()}#decisions`);
  };
  const { family } = view;
  if (!flag("book_assembler", { familyId: family.id, labs: family.labs })) back("Это пока недоступно.", false);
  if (!isDecisionKind(type) || !isDecisionChoice(choice)) back("Не поняли ответ — обновите страницу и попробуйте ещё раз.", false);
  const done = await decideByFamily(family.id, { type: type as never, id }, choice as never);
  // показ главы поменялся — шаг сборщика: выпущенной главе нужен перевод, соседней — связка (как в /admin/chapters)
  const secret = env.cronSecret();
  const key = done.ok && done.chapter ? { familyId: done.chapter.family_id, storytellerId: done.chapter.storyteller_id, block: done.chapter.block } : null;
  // чат T (флаг chapter_fast): не прямой шаг, а отметка с окном тишины — несколько решений подряд дают одну пересборку
  if (key && flag("chapter_fast", { familyId: family.id, labs: family.labs })) markAndFire(await requestOrigin(), key, "decision");
  else if (key && secret) await fireChapter(await requestOrigin(), secret, key);
  back(done.message || "Сохранили.", done.ok);
}
