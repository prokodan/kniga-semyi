"use server";
// Ф3: «Закрытый показ» — список аккаунтов и переключатели «Открыть всем». Право platform_manage (суперадмин) и свежий код на почту;
// запасной PIN не подходит. Сначала строка в журнале, потом правка. Правка — со сверкой: параллельная не затирается. В бот — без почты.
import { revalidatePath } from "next/cache";
import { authService } from "@/lib/auth/server";
import { appendAccessLog } from "@/lib/db/access-log";
import { authStore } from "@/lib/db/auth";
import { platformStore } from "@/lib/db/staff";
import { envLabel, sendAccessAlert } from "@/lib/privacy/server";
import { readShow } from "@/lib/show/server";
import { SHOW_KEY, SHOW_MAX, SHOW_SWITCHES, inList, withAccount, withoutAccount, type ShowRecord, type ShowSwitch } from "@/lib/show/state";
import { confirmed } from "../_lib/confirm";
import { actorRef, backWith, superAction } from "../_lib/super";
import { SWITCH_RU } from "./words";

const PATH = "/admin/show";
const str = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim() : "";
};

/** Журнал → запись со сверкой → бот. next — новое состояние из прочитанного; null — правка невозможна. */
async function change(action: string, resource: string, tell: string, next: (r: ShowRecord, by: string, at: string) => ShowRecord | null): Promise<void> {
  const { actor, ipHash } = await superAction(PATH, { action: "platform_manage" }, { fresh: true });
  const store = platformStore();
  if (!store) backWith(PATH, "err", "Хранилище суперадминки не настроено (нужен DATABASE_URL).");
  const by = actorRef(actor);
  const at = new Date().toISOString();
  let done: "ok" | "full" | "changed" | "failed" = "failed";
  try {
    const { raw, record } = await readShow();
    const to = next(record, by, at);
    if (!to) done = "full";
    else {
      await appendAccessLog({ actor_kind: "superadmin", actor_id: by, family_id: null, action, resource, reason_code: null, ticket: null, ip_hash: ipHash });
      done = (await store.swapSetting(SHOW_KEY, raw, JSON.stringify({ v: 1, ...to }), at)) ? "ok" : "changed";
    }
  } catch (e) {
    console.error("[admin/show]", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
  }
  if (done === "full") backWith(PATH, "err", `В списке уже ${SHOW_MAX} аккаунтов, больше не помещается.`);
  if (done === "changed") backWith(PATH, "err", "Список только что поменяли в другом окне. Проверьте его и повторите.");
  if (done === "failed") backWith(PATH, "err", "Не сохранилось: база не ответила. Повторите через минуту.");
  await sendAccessAlert(`👤 Закрытый показ (${envLabel()}): ${tell}`).catch(() => undefined);
  revalidatePath(PATH);
}

export async function addShowAccountAction(fd: FormData) {
  await superAction(PATH, { action: "platform_manage" }, { fresh: true }); // до поиска почты: ответ «такой аккаунт есть» — только суперадмину
  const a = authService();
  const store = authStore();
  if (!a.ok || !store) backWith(PATH, "err", "Вход по коду не настроен (AUTH_PEPPER, ACCOUNT_KEY): аккаунт не найти.");
  const enc = a.service.staffEmail(str(fd, "email"));
  if (!enc) backWith(PATH, "err", "Проверьте почту: в ней должна быть «@» и домен.");
  const account = await store.accountByHmac(enc.emailHmac);
  if (!account) backWith(PATH, "err", "Аккаунта с этой почтой нет. Пусть человек один раз войдёт на сайт, потом добавьте его.");
  await change("show_add", account.id, "аккаунт добавлен в список", (r, by, at) => withAccount(r, { id: account.id, at, by }));
  backWith(PATH, "ok", "Аккаунт в списке. Доступ открыт сразу.");
}

export async function removeShowAccountAction(fd: FormData) {
  const id = str(fd, "id");
  await change("show_remove", id.slice(0, 80), "аккаунт убран из списка", (r) => withoutAccount(r, id));
  backWith(PATH, "ok", "Аккаунта в списке нет. Доступ закрыт сразу.");
}

export async function setShowSwitchAction(fd: FormData) {
  const key = str(fd, "key") as ShowSwitch;
  const on = str(fd, "on") === "true";
  if (!SHOW_SWITCHES.includes(key)) backWith(PATH, "err", "Нет такого переключателя.");
  if (on && !confirmed(fd)) backWith(PATH, "err", "Отметьте галочку: это увидят все.");
  await change(on ? "show_open" : "show_close", key, `${SWITCH_RU[key]}: ${on ? "да" : "нет"}`, (r) => ({ ...r, [key]: on }));
  backWith(PATH, "ok", `${SWITCH_RU[key]}: ${on ? "да" : "нет"}.`);
}
