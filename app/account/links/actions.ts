"use server";
// Р3в (флаг family_tree, docs/v3/ROD.md §3.2, §6): ответы владельца — «Да, один» / «Нет, разные», связь руками и «Разъединить».
// Чьи это книги и люди, проверяет lib/tree/family-layer.ts по аккаунту вошедшего: присланным id не верим. В лог — без имён.
import { redirect } from "next/navigation";
import { accountsOn, currentAccount, requireAccount } from "@/lib/auth/server";
import { flag } from "@/lib/flags";
import { spellEverywhere, type SpellResult } from "@/lib/spelling/everywhere";
import { answerSamePerson, isPersonId, separatePerson, type LinkAnswer } from "@/lib/tree/family-layer";
import type { PersonRef } from "@/lib/tree/layers";

const PAGE = "/account/links";
const said = (e: unknown) => (e instanceof Error ? e.message.slice(0, 120) : "ошибка"); // i18n-ok: только в лог

/** Человек из формы: книга и id; что-то не id — null */
function person(fd: FormData, side: "a" | "b"): PersonRef | null {
  const [familyId, personId] = [`family_${side}`, `person_${side}`].map((k) => String(fd.get(k) ?? ""));
  return isPersonId(familyId) && isPersonId(personId) ? { familyId: familyId.toLowerCase(), personId: personId.toLowerCase() } : null;
}

async function viewer() {
  if (!accountsOn() || !flag("family_tree")) redirect("/account");
  return requireAccount(PAGE);
}

/** «Да, один» / «Нет, разные» на вопрос; со страницы выбора (pick) — «Это один человек». */
export async function answerAction(fd: FormData) {
  const me = await viewer();
  const [a, b] = [person(fd, "a"), person(fd, "b")];
  const same = fd.get("answer") !== "no";
  const picked = fd.get("pick") === "1";
  let r: "yes" | "no" | "conflict" | "fail" | "pick" = "fail";
  if (!a || !b || a.familyId === b.familyId) r = picked ? "pick" : "fail";
  else {
    const answer = await answerSamePerson(me, a, b, same).catch((e: unknown): LinkAnswer | null => (console.warn(`[family-tree] ответ не записан — ${said(e)}`), null));
    if (answer === "ok") r = same ? "yes" : "no";
    else if (answer === "conflict") r = "conflict";
  }
  const back = picked && r !== "yes" && a && b ? `&pick=1&a=${a.familyId}&b=${b.familyId}` : picked && r !== "yes" ? "&pick=1" : "";
  redirect(`${PAGE}?r=${r}${back}`);
}

/** «Разъединить» на странице. */
export async function separateAction(fd: FormData) {
  const me = await viewer();
  const p = person(fd, "a");
  const answer = p ? await separatePerson(me, p).catch((e: unknown) => (console.warn(`[family-tree] не разъединили — ${said(e)}`), null)) : null;
  redirect(`${PAGE}?r=${answer === "ok" ? "split" : "fail"}`);
}

/** «Разъединить» на карточке древа (слой «семья»): ответ — без перехода. */
export async function separateInTree(p: PersonRef): Promise<LinkAnswer> {
  if (!accountsOn() || !flag("family_tree")) return "forbidden";
  const me = await currentAccount();
  if (!me || !isPersonId(p?.familyId) || !isPersonId(p?.personId)) return "forbidden";
  return separatePerson(me, { familyId: p.familyId.toLowerCase(), personId: p.personId.toLowerCase() });
}

/** Р4б (флаг family_names): «Писать так во всех моих книгах» на карточке древа. name — имя, которое владелец видел на экране. */
export async function spellInTree(p: PersonRef, name: string): Promise<SpellResult> {
  if (!accountsOn() || !flag("family_names") || !flag("family_tree")) return { kind: "forbidden" };
  const me = await currentAccount();
  if (!me || !isPersonId(p?.familyId) || !isPersonId(p?.personId) || typeof name !== "string") return { kind: "forbidden" };
  return spellEverywhere(me, { familyId: p.familyId.toLowerCase(), personId: p.personId.toLowerCase() }, name);
}
