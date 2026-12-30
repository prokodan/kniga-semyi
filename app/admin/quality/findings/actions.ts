"use server";
// #354: действия списка замечаний («Решить» списком). Каждое проверяет право и флаг quality_loop; разбор запускает и «Лаборатория», а скрывает
// замечание и собирает правку только суперадмин (3А, А-2).
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { flag } from "@/lib/flags";
import { decisionOf, isFindingComponent, undecide } from "@/lib/quality/findings";
import { isQualityPair, type QualityPair } from "@/lib/quality/types";
import { isLab } from "../../ai/_lib/session";
import { allowed } from "@/lib/authz/server";
import { ONLY_SUPER, QUALITY_OFF as OFF } from "../../_lib/texts";
import { NO_DISPATCH } from "../_lib/texts";
import { canDispatch, digestNow, digestRepo, dispatchPropose } from "./_lib/store";

const str = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim() : "";
};

function back(pair: string, msg: string, tone: "ok" | "err" = "ok"): never {
  const p = isQualityPair(pair) ? pair : "ru-kk";
  revalidatePath("/admin/languages/decisions");
  redirect(`/admin/languages/decisions?view=list&pair=${p}&tone=${tone}&msg=${encodeURIComponent(msg.slice(0, 300))}`);
}

async function guard(fd: FormData): Promise<QualityPair> {
  const pair = str(fd, "pair");
  if (!(await isLab())) redirect("/admin");
  if (!flag("quality_loop")) back(pair, OFF, "err");
  if (!isQualityPair(pair)) back("ru-kk", "Выберите языковую пару.", "err");
  return pair;
}

/** Решает только суперадмин. */
async function decider(fd: FormData): Promise<QualityPair> {
  const pair = await guard(fd);
  if (!(await allowed("staff", { action: "platform_manage" }))) back(pair, ONLY_SUPER, "err");
  return pair;
}

export async function digestAction(fd: FormData): Promise<void> {
  const pair = await guard(fd);
  let msg: string;
  let tone: "ok" | "err" = "ok";
  try {
    const r = await digestNow("button", { deadline: Date.now() + 50_000 });
    if (!r) back(pair, OFF, "err");
    if (r.status === "busy") msg = "Разбор уже идёт. Обновите страницу через минуту.";
    else if (r.status === "idle") msg = "Новых отзывов нет — всё уже разобрано.";
    else {
      msg = `Разобрано текстов: ${r.itemsAnalyzed} из ${r.itemsSeen}. Новых замечаний: ${r.findingsNew}, слито с прежними: ${r.findingsMerged}.`;
      if (r.proposed.length) msg += ` Собирается правка: ${r.proposed.map((p) => `${p.pair} · ${p.component}`).join(", ")}.`;
      if (r.errors.length) {
        msg += ` ${r.errors[0]}`;
        if (r.status === "error" || r.status === "budget") tone = "err";
      }
    }
  } catch (e) {
    console.error("[admin/quality/findings] разбор:", e instanceof Error ? e.message : e);
    msg = "Разбор не удался. Попробуйте ещё раз.";
    tone = "err";
  }
  back(pair, msg, tone);
}

export async function proposeAction(fd: FormData): Promise<void> {
  const pair = await decider(fd);
  const c = str(fd, "component");
  const component = isFindingComponent(c) ? c : "";
  if (!canDispatch()) back(pair, NO_DISPATCH, "err");
  try {
    await dispatchPropose(pair, component, "button");
  } catch (e) {
    console.error("[admin/quality/findings] quality-propose:", e instanceof Error ? e.message : e);
    back(pair, NO_DISPATCH, "err");
  }
  back(pair, "Правка собирается. Появится через 2–4 минуты на странице «Правки перед выпуском».");
}

export async function setFindingAction(fd: FormData): Promise<void> {
  const pair = await decider(fd);
  const id = str(fd, "id");
  const status = str(fd, "status") === "new" ? "new" : "dismissed";
  if (!/^[0-9a-f-]{36}$/i.test(id)) back(pair, "Нет такого замечания.", "err");
  const { repo } = digestRepo();
  if (status === "dismissed") await repo.setFindingStatus([id], status);
  else {
    // «Вернуть»: отклонённая («Отклонить» на экране «Сейчас») возвращается без решения — раньше оставалась new с
    // решением rejected и не попадала ни в «Решить», ни в предложения; принятая до скрытия — снова «принята» (#477).
    const [f] = await repo.findings({ ids: [id] });
    if (!f) back(pair, "Нет такого замечания.", "err");
    const verdict = decisionOf(f)?.verdict;
    if (verdict === "rejected") await repo.updateFinding(id, undecide(f));
    else await repo.updateFinding(id, { status: verdict === "accepted" ? "accepted" : "new" });
  }
  back(pair, status === "dismissed" ? "Замечание скрыто — в правки не попадёт." : "Замечание снова среди новых.");
}
