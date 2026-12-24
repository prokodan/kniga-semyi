"use server";
// Р5г (флаг rod_v1, docs/v3/ROD.md §4, §6, §8.5, §10.5): ответы владельца о древе Рода — кем приходится чужой человек, «Это один
// человек?», подсказки родни, «просит убрать его», что видит Род, выход и исключение, своя ещё одна книга. Права — lib/authz (владелец;
// показ, выход, исключение и новая книга — со свежим кодом), ещё раз — lib/rod. Чужого человека принимаем, только если его видно на древе.
import { KIN_WORDS, pendingPairs } from "@/lib/account/rod-view";
import { ROD_OWNER } from "@/lib/account/rod-books";
import { hintService } from "@/lib/rod/hints";
import { personRequests, RequestError } from "@/lib/rod/requests";
import type { RodActor } from "@/lib/rod/service";
import { RodError } from "@/lib/rod/state";
import { hiddenRows, rodFaces } from "@/lib/tree/rod-layer";
import { id, PAGE, press } from "./_lib/act";
import { ROD_FRESH, type Notice } from "./_lib/server";

const q = (fd: FormData, k: string) => id(fd, k) ?? "";
const at = (page: string, fd: FormData) => `${PAGE}/${page}?book=${q(fd, "family")}&rod=${q(fd, "rod")}`;

// ---------------- кем приходится ----------------

const kinPage = (fd: FormData) => `${at("anchor", fd)}&person=${q(fd, "person")}&of=${q(fd, "of")}`;
/** Чужой человек из формы — такой, каким его видно на древе; скрытый и выдуманный одинаково «не видно». */
async function face(fd: FormData, by: RodActor) {
  const faces = await rodFaces(by.familyId, q(fd, "rod"));
  return { faces, it: faces.of({ family: q(fd, "of"), person: q(fd, "person") }) };
}

/** «Это один и тот же человек»: общий предок из приглашения соединяется сразу, остальных подтверждает вторая семья. */
export async function sameAction(fd: FormData) {
  await press(fd, ROD_OWNER, "linked", async (s, by): Promise<Notice> => {
    const [own, rod, { faces, it }] = [id(fd, "own"), q(fd, "rod"), await face(fd, by)];
    if (!own) return "person";
    if (!it) return "unseen";
    const asked = await s.anchorAsked(by, rod);
    if (asked && faces.of(asked)?.personId === it.personId) {
      await s.attachAnchor(by, rod, own);
      return "linked";
    }
    await s.proposeLink(by, rod, own, { family: it.familyId, person: it.personId });
    // книги одного владельца соединяются сразу: спрашивать некого
    const members = (await s.forBook(by.familyId)).find((r) => r.rodId === rod)?.members;
    return members?.find((m) => m.family_id === it.familyId)?.owner === by.accountId ? "linked" : "asked";
  }, { page: kinPage(fd), after: PAGE });
}

/** «Кем приходится вашему рассказчику?» */
export async function kinAction(fd: FormData) {
  await press(fd, ROD_OWNER, "kin", async (s, by): Promise<Notice> => {
    const [teller, word, { it }] = [id(fd, "teller"), String(fd.get("kin") ?? ""), await face(fd, by)];
    if (!teller || !(KIN_WORDS as readonly string[]).includes(word)) return "kinword";
    if (!it) return "unseen";
    await s.setKin(by, q(fd, "rod"), teller, { family: it.familyId, person: it.personId }, word);
    return "kin";
  }, { page: kinPage(fd), after: PAGE });
}

export async function unlinkAction(fd: FormData) {
  await press(fd, ROD_OWNER, "cut", (s, by) => s.unlink(by, q(fd, "link")), { page: kinPage(fd) });
}
export async function dropKinAction(fd: FormData) {
  await press(fd, ROD_OWNER, "cut", (s, by) => s.dropKin(by, q(fd, "claim")), { page: kinPage(fd) });
}

/** «Это один человек?» — спросила родня */
export async function pairAction(fd: FormData) {
  const yes = fd.get("answer") === "yes";
  await press(fd, ROD_OWNER, yes ? "linked" : "apart", (s, by) => (yes ? s.confirmLink(by, q(fd, "link")) : s.unlink(by, q(fd, "link"))));
}

/**
 * «Это один человек?» — спросила программа (#1804). Ответ принимаем только о паре, которую она предложила бы и сейчас: скрытый, выдуманный,
 * чужой и уже решённый — одно и то же «не видно». Вторая семья успела ответить «да» первой — её вопрос и решаем.
 */
export async function sameAskAction(fd: FormData) {
  const yes = fd.get("answer") === "yes";
  await press(fd, ROD_OWNER, yes ? "asked" : "apart", async (s, by): Promise<Notice> => {
    const [own, rodId, { faces, it }] = [q(fd, "own"), q(fd, "rod"), await face(fd, by)];
    if (!it) return "unseen";
    const to = { family: it.familyId, person: it.personId };
    if ((await faces.same()).some((p) => p.mine.personId === own && p.other.familyId === to.family && p.other.personId === to.person)) {
      await (yes ? s.proposeLink(by, rodId, own, to) : s.declineLink(by, rodId, own, to));
      return yes ? "asked" : "apart";
    }
    const rod = (await s.forBook(by.familyId)).find((r) => r.rodId === rodId);
    const theirs = rod && pendingPairs(rod, faces).find((p) => p.mine === own && p.other.familyId === to.family && p.other.personId === to.person);
    if (!theirs) return "unseen";
    await (yes ? s.confirmLink(by, theirs.id) : s.unlink(by, theirs.id));
    return yes ? "linked" : "apart";
  });
}

// ---------------- подсказки и просьбы ----------------

const gone = (e: unknown): Notice => {
  if (e instanceof RodError && e.code === "not_found") return "hint_gone";
  throw e;
};
export async function rejectHintAction(fd: FormData) {
  await press(fd, ROD_OWNER, "hint_no", (_, by) => (hintService()?.reject(by, q(fd, "hint")) ?? Promise.resolve()).then((): Notice => "hint_no", gone));
}
/** «Не получать от этой семьи» и обратно */
export async function blockHintsAction(fd: FormData) {
  const on = fd.get("on") === "1";
  await press(fd, ROD_OWNER, on ? "blocked" : "unblocked", async (_, by) => hintService()?.block(by, q(fd, "from"), on));
}

/** Задача «Человек просит убрать его»: «Скрыть от родни» или «Связаться с нами» */
export async function taskAction(fd: FormData) {
  const hide = fd.get("answer") === "hide";
  await press(fd, ROD_OWNER, hide ? "task" : "task_ours", async (_, by) => {
    try {
      await personRequests()?.decide(by, q(fd, "request"), hide ? "hide" : "contact");
    } catch (e) {
      // просьбу уже закрыли, пока экран был открыт: отвечать не на что
      if (!(e instanceof RequestError)) throw e;
    }
  });
}

// ---------------- настройки Рода ----------------

export async function modeAction(fd: FormData) {
  await press(fd, ROD_FRESH, "saved", (s, by) => s.setMode(by, q(fd, "rod"), fd.get("mode") === "all" ? "all" : "anchor_line"), { page: at("manage", fd) });
}
export async function kidsAction(fd: FormData) {
  await press(fd, ROD_OWNER, "saved", (s, by) => s.setHideChildren(by, q(fd, "rod"), fd.get("hide") === "1"), { page: at("manage", fd) });
}
export async function unhideAction(fd: FormData) {
  await press(fd, ROD_OWNER, "unhid", async (s, by) => {
    for (const row of await hiddenRows(by.familyId, q(fd, "person"))) await s.setHidden(by, row, false);
  }, { page: at("manage", fd) });
}

export async function leaveAction(fd: FormData) {
  await press(fd, ROD_FRESH, "left", (s, by) => s.leave(by, q(fd, "rod")), { page: `${at("manage", fd)}&do=leave`, after: PAGE });
}
export async function excludeAction(fd: FormData) {
  await press(fd, ROD_FRESH, "excluded", (s, by) => s.exclude(by, q(fd, "rod"), q(fd, "guest")), { page: `${at("manage", fd)}&do=exclude&guest=${q(fd, "guest")}`, after: at("manage", fd) });
}

/** Своя ещё одна книга входит в Род (случай 3): подтверждать некому, но предупреждение — о людях именно этой книги. */
export async function addBookAction(fd: FormData) {
  const [book, own, same] = [q(fd, "add"), id(fd, "own"), id(fd, "same")];
  await press(fd, ROD_FRESH, "added", async (s, by): Promise<Notice> => {
    if (fd.get("ok") !== "1") return "ok";
    if (Boolean(own) !== Boolean(same)) return "person";
    await s.acceptWarning({ accountId: by.accountId, familyId: book });
    await s.addBook(by, q(fd, "rod"), book, own && same ? { person: own, to: { family: by.familyId, person: same } } : null, { secondOk: fd.get("second") === "1" });
    return "added";
  }, { page: `${at("add", fd)}&add=${book}`, after: PAGE });
}
