"use server";
// Р5в (флаг rod_v1, docs/v3/ROD.md §4, §6, §8): ответы владельца — ссылка, отзыв, «Да, это наши» / «Не знаю этих людей», повторное
// «Понимаю». Права — lib/authz (владелец; ссылка и подтверждение — со свежим кодом), ещё раз — lib/rod/service.ts. Токена ссылки в
// адресах кабинета и в логах нет.
import { redirect } from "next/navigation";
import { ROD_OWNER } from "@/lib/account/rod-books";
import { RodError } from "@/lib/rod/state";
import { back, gate, id, PAGE, press } from "./_lib/act";
import { refused, ROD_FRESH, type Notice } from "./_lib/server";

/** Шаг 2 → 3: «Получить ссылку». */
export async function createInviteAction(fd: FormData) {
  const [family, person] = [id(fd, "family"), id(fd, "person")];
  const step1 = `${PAGE}/invite?book=${family}`;
  const step2 = `${step1}&person=${person}&step=2`;
  const { s, by } = await gate(fd, ROD_FRESH, person ? step2 : step1);
  if (!person) return back("person", step1);
  if (fd.get("ok") !== "1") return back("ok", step2);
  let made = "";
  let r: Notice | null = null;
  try {
    await s.acceptWarning(by);
    // Р5г, случай 11: книга уже в Роде — зовём в него или в «Отдельный Род»
    const rod = fd.get("rod") === "new" ? { separate: true } : { rod: id(fd, "rod") };
    made = (await s.invite(by, { anchor: person, key: String(fd.get("key") ?? ""), ...rod })).id;
  } catch (e) {
    r = refused(e, "ссылка не создана"); // i18n-ok
  }
  if (r) back(r, r === "person" ? step1 : step2);
  redirect(`${step1}&made=${made}`);
}

export async function revokeInviteAction(fd: FormData) {
  await press(fd, ROD_OWNER, "revoked", (s, by) => s.revokeInvite(by, id(fd, "invite") ?? ""));
}

/**
 * «Да, это наши». Текст предупреждения сменился после приглашения — «Понимаю» пришло вместе с ответом. Нужно выбрать Род или понять, что
 * первый Род сузится до линии предка (§8.7), — сначала экран confirm; оттуда ответ приходит с rod и second. Семью из этого Рода исключили —
 * тот же экран предлагает отдельный Род (separate, #1766).
 */
export async function confirmAction(fd: FormData) {
  const guest = id(fd, "guest") ?? "";
  const step = `${PAGE}/confirm?book=${id(fd, "family")}&guest=${guest}`;
  let ask = false;
  await press(
    fd,
    ROD_FRESH,
    "confirmed",
    async (s, by) => {
      if (fd.get("ok") === "1") await s.acceptWarning(by);
      await s.confirm(by, guest, { rod: id(fd, "rod"), secondOk: fd.get("second") === "1", separate: fd.get("separate") === "1" }).catch((e: unknown) => {
        ask = e instanceof RodError && (e.code === "choose_rod" || e.code === "second_rod" || e.code === "excluded");
        throw e;
      });
    },
    { page: fd.get("step") === "1" ? step : PAGE, after: PAGE, failed: () => (ask ? step : null) },
  );
}

/** «Не знаю этих людей» */
export async function declineAction(fd: FormData) {
  await press(fd, ROD_OWNER, "declined", (s, by) => s.decline(by, id(fd, "guest") ?? ""));
}

/** Запрос ждёт, а текст предупреждения сменился: принять новый. */
export async function acceptWarningAction(fd: FormData) {
  if (fd.get("ok") !== "1") return back("ok");
  await press(fd, ROD_OWNER, "accepted", (s, by) => s.acceptWarning(by));
}
