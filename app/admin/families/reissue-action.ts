"use server";
// А1б: «Перевыпустить ссылку» в /admin/families. Причина обязательна → строка access_log (до перевыпуска) → новая ссылка,
// старые отозваны → тревога в бот. Новая ссылка уходит только в ответ этого вызова (форма показывает её один раз):
// не в URL, не в cookie, не в журнал. Порядок и проверки — ./_lib/reissue.ts.
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { env } from "@/lib/env";
import { appendAccessLog, familyDemoFlag } from "@/lib/db/access-log";
import { reissueFamilyLink } from "@/lib/db/access";
import { pseudoSalt } from "@/lib/privacy/pseudo";
import { envLabel, sendAccessAlert } from "@/lib/privacy/server";
import { clientIp } from "../ai/_lib/attempts";
import { isAdmin } from "../ai/_lib/session";
import { adminActorId, ipHash } from "../_lib/privacy";
import { reissueFlow } from "./_lib/reissue";
import type { ReissueState } from "./_ui/ReissueForm";

/** Адрес сайта для новой ссылки: адрес этого окружения (на превью — превью), иначе заголовки запроса. */
async function siteOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (host) return `${h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https")}://${host}`;
  return (env.prodUrl() ?? "").replace(/\/+$/, "");
}

export async function reissueFamilyAction(_prev: ReissueState, fd: FormData): Promise<ReissueState> {
  if (!env.adminPin() || !(await isAdmin())) return { ok: false, message: "Сессия истекла — введите PIN ещё раз в /admin." };
  const h = await headers();
  const out = await reissueFlow(
    {
      familyId: fd.get("family"),
      reason: fd.get("reason"),
      ticket: fd.get("ticket"),
      actorId: await adminActorId(),
      ipHash: ipHash(clientIp(h)),
      salt: pseudoSalt(),
      envLabel: envLabel(),
    },
    { family: familyDemoFlag, log: appendAccessLog, reissue: reissueFamilyLink, alert: sendAccessAlert },
  );
  if (!out.ok) return { ok: false, message: out.message };
  revalidatePath("/admin/families");
  const alert = out.alert.sent ? "тревога ушла в бот" : `тревога в бот НЕ ушла: ${out.alert.reason ?? "причина неизвестна"}`;
  return {
    ok: true,
    message: `Ссылка семьи ${out.label} перевыпущена · старых отозвано: ${out.revoked} · запись в журнале доступа · ${alert}`,
    link: `${await siteOrigin()}/f/${out.token}`,
  };
}
