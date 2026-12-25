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
import { NO_RIGHT } from "../_lib/texts";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

function backTo(raw: FormDataEntryValue | null, familyId: string, kind: "ok" | "err", message: string): never {
  const u = new URL(typeof raw === "string" && /^\/admin\/families(\?[^#]*)?$/.test(raw) ? raw : "/admin/families", "http://x");
  u.searchParams.delete("ok");
  u.searchParams.delete("err");
  u.searchParams.set(kind, message);
  redirect(`${u.pathname}${u.search}${familyId ? `#family-${familyId}` : ""}`);
}

export async function audiobookRetryAction(fd: FormData) {
  const familyId = String(fd.get("family") ?? "").trim().toLowerCase();
  const back = (kind: "ok" | "err", message: string): never => backTo(fd.get("return"), UUID.test(familyId) ? familyId : "", kind, message);
  if (!(await requireActor("staff", { action: "service_manage" }).then(() => true, () => false))) {
    back("err", NO_RIGHT);
  }
  if (!UUID.test(familyId)) back("err", "Семья не найдена.");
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
