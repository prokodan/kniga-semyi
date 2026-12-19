"use server";
// Х1 (#1567, флаг audiobook_v1): повтор остановившейся сборки аудиокниги поддержкой (семья видит ту же кнопку «Повторить»).
// Право — сотрудник сервиса (service_manage, lib/authz). Сначала строка access_log (без ПД), потом повтор. Возврат денег
// (failed refunded) не повторяется — это новая покупка.
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { env } from "@/lib/env";
import { appendAccessLog } from "@/lib/db/access-log";
import { regionForFamily } from "@/lib/db/region-index";
import { requireActor } from "@/lib/authz/server";
import { clientIp } from "../ai/_lib/attempts";
import { adminActorId, ipHash } from "../_lib/privacy";

function back(kind: "ok" | "err", message: string): never {
  redirect(`/admin/families?${kind}=${encodeURIComponent(message)}#audiobook`);
}

export async function audiobookRetryAction(fd: FormData) {
  if (!env.adminPin() || !(await requireActor("staff", { action: "service_manage" }).then(() => true, () => false))) {
    back("err", "Сессия истекла — введите PIN ещё раз в /admin.");
  }
  const familyId = String(fd.get("family") ?? "").trim().toLowerCase();
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(familyId)) back("err", "Нужен полный id семьи.");
  try {
    await appendAccessLog({
      actor_kind: "operator",
      actor_id: await adminActorId(),
      family_id: familyId,
      action: "audiobook_retry",
      resource: "audiobook",
      reason_code: "support",
      ticket: null,
      ip_hash: ipHash(clientIp(await headers())),
    });
  } catch {
    back("err", "Журнал доступа не записался — повтор не сделан.");
  }
  const { retryFamily } = await import("@/lib/audiobook");
  const n = await retryFamily(familyId, { region: await regionForFamily(familyId), origin: env.prodUrl() }).catch(() => -1);
  if (n < 0) back("err", "Повтор не удался — попробуйте ещё раз.");
  back("ok", n ? `Аудиокнига ${familyId.slice(0, 8)}: сборка снова в очереди (${n}).` : `Аудиокнига ${familyId.slice(0, 8)}: остановившихся сборок нет.`);
}
