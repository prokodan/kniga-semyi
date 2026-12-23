"use server";
// Р5г (флаг rod_v1, docs/v3/ROD.md §4, §6): Род с карточки древа — скрыть своего человека, «умер, год неизвестен», подсказка чужой книге и
// ответ на подсказку. Ссылки книги мало: нужен вход владельца (отметку «умер» ставит и соавтор). Чей человек и можно ли — ещё раз
// lib/rod. Чужие id, скрытый и выдуманный человек отвечают одинаково.
import { AuthzError, requireMemberAction, rodActor } from "@/lib/authz/server";
import { ROD_OWNER } from "@/lib/account/rod-books";
import { apiT } from "@/lib/i18n/api";
import { hintService, HintError } from "@/lib/rod/hints";
import { rodService } from "@/lib/rod/service";
import { RodError } from "@/lib/rod/state";
import { isPersonId } from "@/lib/tree/family-layer";
import type { RodCardOp, RodCardResult } from "@/lib/tree/rod-ops";

export async function rodCardAction(token: string, input: RodCardOp): Promise<RodCardResult> {
  const t = await apiT();
  const no = (message: string): RodCardResult => ({ ok: false, message });
  try {
    const who = await rodActor(token);
    const s = rodService();
    if (!who || !s || !input || typeof input !== "object") return no(t("rt.owner"));
    const actor = await requireMemberAction(who.familyId, input.op === "deceased" ? "edit" : ROD_OWNER);
    if (actor.kind !== "member") return no(t("rt.owner"));
    const by = { accountId: actor.accountId, familyId: who.familyId };
    const on = "on" in input && input.on === true;
    switch (input.op) {
      case "hide":
        if (!isPersonId(input.person)) return no(t("rt.person"));
        await s.setHidden(by, input.person, on);
        return { ok: true, message: t(on ? "rt.hid" : "rt.unhid") };
      case "deceased":
        if (!isPersonId(input.person)) return no(t("rt.person"));
        await s.setDeceased(who.familyId, input.person, on);
        return { ok: true, message: t(on ? "rt.dead.done" : "rt.undead.done") };
      case "hint": {
        const hints = hintService();
        if (!hints || !isPersonId(input.to?.familyId) || !isPersonId(input.to.personId) || !isPersonId(input.rod)) return no(t("rt.person"));
        await hints.send(by, { to: { family: input.to.familyId, person: input.to.personId }, text: String(input.text ?? ""), rod: input.rod });
        return { ok: true, message: t("rt.hint.sent") };
      }
      case "hint.answer": {
        const hints = hintService();
        if (!hints || !isPersonId(input.id)) return no(t("rt.hint.gone"));
        if (input.ok === true) await hints.accept(by, input.id);
        else await hints.reject(by, input.id);
        return { ok: true, message: t(input.ok === true ? "rt.hint.taken" : "rt.hint.rejected") };
      }
      default:
        return no(t("tree.act.bad"));
    }
  } catch (e) {
    if (e instanceof AuthzError) return no(t("rt.owner"));
    if (e instanceof HintError) return no(t(e.code === "text" ? "rt.hint.bad" : "rt.hint.closed"));
    if (e instanceof RodError) return no(t(e.code === "not_owner" ? "rt.owner" : e.code === "not_found" ? "rt.hint.gone" : "rt.person"));
    console.error("[rod] карточка:", e instanceof Error ? e.message.slice(0, 120) : "ошибка"); // i18n-ok
    return no(t("tree.act.fail"));
  }
}
