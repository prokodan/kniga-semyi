"use server";
// #223: флаги семьи (families.labs) в карточке /admin/families. 3А: только суперадмин (и по запасному PIN), строка access_log — до правки.
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { allowed } from "@/lib/authz/server";
import { appendAccessLog } from "@/lib/db/access-log";
import { isFlagName } from "@/lib/flags";
import { clientIp } from "../ai/_lib/attempts";
import { adminActorId, ipHash } from "../_lib/privacy";
import { clearFamilyLabOff, setFamilyLab } from "./_lib/load";

/** Куда вернуться после переключения: только эта страница (с её фильтрами), без чужих адресов. */
function backTo(raw: FormDataEntryValue | null, kind: "ok" | "err", message: string, labFamily?: string): never {
  const path = typeof raw === "string" && /^\/admin\/families(\?[^#]*)?$/.test(raw) ? raw : "/admin/families";
  const u = new URL(path, "http://x");
  u.searchParams.delete("ok");
  u.searchParams.delete("err");
  u.searchParams.delete("lab");
  u.searchParams.set(kind, message);
  // #871: после действия с флагом блок флагов этой семьи остаётся открытым, а страница — на её карточке
  if (labFamily && /^[0-9a-f-]{36}$/.test(labFamily)) {
    // в адрес (а он попадает в логи запросов) — только короткий id; полный id — во фрагменте, его на сервер браузер не шлёт
    u.searchParams.set("lab", labFamily.slice(0, 8));
    redirect(`${u.pathname}${u.search}#family-${labFamily}`);
  }
  redirect(`${u.pathname}${u.search}`);
}

/**
 * #868: одна форма на семью для всех кнопок флагов — кнопка шлёт lab = "on:имя" | "off:имя" | "clear:имя" (name/value
 * нажатой кнопки). Раньше у каждой кнопки была своя форма (≈ 35 на карточку): при 60 семьях страница весила 3 МБ и
 * 2 000 форм, ответ любого действия перерисовывался на телефоне 6–15 с — нажатие выглядело «без ответа».
 */
export async function labAction(fd: FormData) {
  const ret = fd.get("return");
  // 3А: флаг меняет то, что видит живая семья, — только суперадмин, и строка в журнале доступа до правки
  if (!(await allowed("staff", { action: "platform_manage" }))) backTo(ret, "err", "Флаги семьи меняет только суперадмин. Если это вы — войдите в /admin ещё раз.");
  const familyId = String(fd.get("family") ?? "");
  const m = /^(on|off|clear):(.+)$/.exec(String(fd.get("lab") ?? ""));
  const op = m?.[1];
  const name = m?.[2] ?? "";
  if (!familyId || !op || !isFlagName(name)) backTo(ret, "err", "Неизвестный флаг или семья.");
  try {
    await appendAccessLog({
      actor_kind: "superadmin",
      actor_id: await adminActorId(),
      family_id: familyId,
      action: "family_flag",
      resource: `flag:${name}:${op}`,
      reason_code: null,
      ticket: null,
      ip_hash: ipHash(clientIp(await headers())),
    });
  } catch {
    backTo(ret, "err", "Журнал доступа не записался — флаг не изменён.", familyId);
  }
  let message: string;
  try {
    if (op === "clear") {
      // кнопка «⊘ имя — выключен семье»: снять запрет "!имя" — флаг снова решают окружение и labs
      await clearFamilyLabOff(familyId, name);
      message = `${name}: запрет снят у семьи ${familyId.slice(0, 8)} — решает окружение`;
    } else {
      const on = op === "on";
      await setFamilyLab(familyId, name, on);
      message = `${name}: ${on ? "включён" : "выключен"} семье ${familyId.slice(0, 8)}`;
    }
  } catch (e) {
    console.error("[admin/families] labs:", e instanceof Error ? e.message : e);
    backTo(ret, "err", `Не удалось изменить флаг: ${e instanceof Error ? e.message : String(e)}`, familyId);
  }
  revalidatePath("/admin/families");
  backTo(ret, "ok", message, familyId);
}
