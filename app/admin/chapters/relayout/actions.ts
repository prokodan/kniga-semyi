"use server";
// #2012: «Пересобрать» на /admin/chapters/relayout — книга одного рассказчика, только после галочки. Проверяет cookie админа.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { fireChapter } from "@/lib/book/assemble/fire";
import { applyRelayout } from "@/lib/book/assemble/relayout";
import { requestOrigin } from "@/lib/book/chapter";
import { bookRepoOrNull } from "@/lib/db/book";
import { env } from "@/lib/env";
import { isLab } from "../../ai/_lib/session";
import { isUuid } from "./_lib/plans";

const PATH = "/admin/chapters/relayout";

function back(message: string, kind: "ok" | "err", family = ""): never {
  revalidatePath(PATH);
  redirect(`${PATH}?${new URLSearchParams({ [kind]: message, ...(family ? { family } : {}) }).toString()}`);
}

export async function relayoutAction(fd: FormData): Promise<void> {
  if (!(await isLab())) redirect("/admin");
  const family = String(fd.get("family") ?? "");
  const teller = String(fd.get("teller") ?? "");
  const to = fd.get("to") === "old" ? "old" : "new";
  if (!isUuid(family) || !isUuid(teller)) back("Не нашли книгу. Выберите её в списке ещё раз.", "err");
  if (fd.get("sure") !== "on") back("Сначала посмотрите «было и стало» и поставьте галочку.", "err", family);
  const repo = bookRepoOrNull();
  if (!repo) back("База не настроена, пересобирать нечего.", "err");
  const secret = env.cronSecret();
  if (!secret) back("Сборка глав на этом сайте не настроена (CRON_SECRET). Напишите суперадмину.", "err");
  let res: Awaited<ReturnType<typeof applyRelayout>>;
  try {
    // рассказчик — из этой семьи: иначе план пуст и запускать нечего
    if (!(await repo.storytellerIds(family)).includes(teller)) throw new Error("рассказчик не из этой семьи");
    res = await applyRelayout(repo, family, teller, { to, origin: await requestOrigin(), secret, fire: fireChapter });
  } catch (e) {
    console.error("[admin/chapters/relayout]", e instanceof Error ? e.message : e);
    back("Не удалось запустить пересборку. Попробуйте ещё раз через минуту.", "err");
  }
  if (res.busy) back("Глава этой книги сейчас собирается. Попробуйте через несколько минут.", "err");
  console.log(`[admin/chapters/relayout] ${family.slice(0, 8)}: раскладка ${to}, глав ${res.fired}`);
  back(res.fired ? `Запущено глав: ${res.fired}. Они соберутся за несколько минут, итог на странице «Главы сборщика».` : "Менять нечего: книга уже стоит по этой раскладке.", "ok");
}
