"use server";
// Д6c: включить / выключить предпросмотр v3 в этом браузере. Включить — только сотрудник (lib/authz); выключить может
// любой, у кого cookie есть: это только удаление своей cookie (на /login сотрудник уже мог выйти).
import { cookies } from "next/headers";
import { requireActor, STAFF_VIEW } from "@/lib/authz/server";
import { PREVIEW_COOKIE, PREVIEW_DAYS, previewSecret, signPreview } from "@/lib/flags/preview-cookie";

export async function turnPreviewOn(): Promise<void> {
  const actor = await requireActor("staff", STAFF_VIEW);
  const secret = previewSecret();
  if (!secret || !("staffId" in actor)) return;
  (await cookies()).set(PREVIEW_COOKIE, signPreview(secret, actor.staffId), {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: PREVIEW_DAYS * 24 * 60 * 60,
  });
}

export async function turnPreviewOff(): Promise<void> {
  (await cookies()).delete(PREVIEW_COOKIE);
}
