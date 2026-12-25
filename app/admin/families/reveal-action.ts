"use server";
// А1е: «Показать данные семьи» в /admin/families. Причина обязательна → строка access_log (до показа) → тревога в бот →
// грант на REVEAL_MINUTES в cookie ks_reveal (подпись ADMIN_PIN). Порядок и проверки — lib/privacy/flow.ts.
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { env } from "@/lib/env";
import { REVEAL_MINUTES } from "@/lib/privacy/config";
import { revealFlow } from "@/lib/privacy/flow";
import { pseudoSalt } from "@/lib/privacy/pseudo";
import { addGrant, cookieMaxAge, REVEAL_COOKIE } from "@/lib/privacy/reveal";
import { envLabel, familyForReveal, insertAccessLog, sendAccessAlert } from "@/lib/privacy/server";
import { clientIp } from "../ai/_lib/attempts";
import { requireActor } from "@/lib/authz/server";
import { secureCookie } from "../ai/_lib/session";
import { adminActorId, ipHash } from "../_lib/privacy";
import { NO_RIGHT, NOT_SET_UP } from "../_lib/texts";
import { breakGlass, currentStaff, staffHasSuperadmin, staffOn } from "@/lib/staff/server";

function back(raw: FormDataEntryValue | null, kind: "ok" | "err", message: string, anchor?: string): never {
  const path = typeof raw === "string" && /^\/admin\/families(\?[^#]*)?$/.test(raw) ? raw : "/admin/families";
  const u = new URL(path, "http://x");
  u.searchParams.delete("ok");
  u.searchParams.delete("err");
  u.searchParams.set(kind, message);
  redirect(`${u.pathname}${u.search}${anchor ? `#${anchor}` : ""}`);
}

export async function revealFamilyAction(fd: FormData) {
  const ret = fd.get("return");
  const key = env.adminPin();
  // S1в: раскрыть семью — break-glass (open_grant), только суперадмин; проверка — lib/authz
  if (!(await requireActor("staff", { action: "open_grant" }).then(() => true, () => false))) {
    back(ret, "err", NO_RIGHT);
  }
  // А5-1 (staff_v1): после первого суперадмина в staff содержимое семьи — только break-glass на странице «Открыть данные семьи»
  if (staffOn() && (await staffHasSuperadmin())) {
    back(ret, "err", "Данные семьи открываются только через «Открыть данные семьи»: запрос с причиной и подтверждение.");
  }
  if (!key) back(ret, "err", NOT_SET_UP); // подпись гранта — на ADMIN_PIN
  const h = await headers();
  const out = await revealFlow(
    {
      familyId: fd.get("family"),
      reason: fd.get("reason"),
      ticket: fd.get("ticket"),
      actorId: await adminActorId(),
      ipHash: ipHash(clientIp(h)),
      salt: pseudoSalt(),
      envLabel: envLabel(),
    },
    { family: familyForReveal, log: insertAccessLog, alert: sendAccessAlert },
  );
  if (!out.ok) back(ret, "err", out.message);
  const jar = await cookies();
  const { value } = addGrant(key, jar.get(REVEAL_COOKIE)?.value, out.familyId);
  jar.set(REVEAL_COOKIE, value, { httpOnly: true, secure: await secureCookie(), sameSite: "lax", path: "/admin", maxAge: cookieMaxAge(value, key) });
  revalidatePath("/admin/families");
  const alert = out.alert.sent ? "тревога ушла в бот" : `тревога в бот НЕ ушла: ${out.alert.reason ?? "причина неизвестна"}`;
  back(ret, "ok", `Данные семьи ${out.label} открыты на ${REVEAL_MINUTES} мин · запись в журнале доступа · ${alert}`, `family-${out.familyId}`);
}

/** Закрыть все раскрытия раньше срока: по запасному PIN — cookie, у сотрудника кодом на почту — его открытые доступы (#1945). */
export async function hideFamiliesAction(fd: FormData) {
  const jar = await cookies();
  jar.delete({ name: REVEAL_COOKIE, path: "/admin" });
  const me = await currentStaff();
  const left = me
    ? await (async () => (await breakGlass()?.closeMine({ staffId: me.row.id, ipHash: ipHash(clientIp(await headers())) }))?.failed ?? 0)().catch((e: unknown) => {
        console.error("[admin/families] закрыть доступ:", e instanceof Error ? e.message.slice(0, 80) : "ошибка");
        return -1;
      })
    : 0;
  revalidatePath("/admin/families");
  if (left !== 0) back(fd.get("return"), "err", "Не получилось закрыть доступ: данные семьи ещё открыты. Нажмите «Скрыть сейчас» ещё раз или закройте его на странице «Открыть данные семьи».");
  back(fd.get("return"), "ok", "Данные семей снова скрыты.");
}
