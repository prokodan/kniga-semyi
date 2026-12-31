"use server";
// П2 (docs/v3/PRINT.md §3.5): цена обоюдно. Типография предлагает, принимает, отклоняет, отвечает своей ценой, отзывает своё. Партнёр и валюта —
// из входа; чужой тариф порт П1 не найдёт (not_found → 404). Наших денег и настроек здесь нет.
import { notFound, redirect } from "next/navigation";
import { authService } from "@/lib/auth/server";
import { AuthzError, requirePartner, type PartnerEntry } from "@/lib/authz/server";
import { isPartnerId } from "@/lib/print/partners";
import { readStart, readTerms } from "@/lib/print/partner/tariff-form";
import { printTariffs, type PrintTariffs, type TariffRefusal } from "@/lib/print/price/settings";
import { HOME_COUNTRY, isPrintKind, type PrintKind } from "@/lib/print/types";
import type { TariffNote, TermsState } from "./notes";

const PAGE = "/print/tariff";
const COMMENT_MAX = 500;
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const comment = (fd: FormData) => str(fd, "comment").slice(0, COMMENT_MAX) || undefined;
const countryOf = (fd: FormData) => (/^[A-Z]{2}$/.test(str(fd, "country")) ? str(fd, "country") : HOME_COUNTRY);

/** Кто предложил — видят обе стороны и в истории навсегда: почта под маской, как в списке сотрудников. */
async function author(e: PartnerEntry): Promise<string | null> {
  const auth = authService();
  return auth.ok && e.actor.accountId ? await auth.service.maskedEmail(e.actor.accountId).catch(() => null) : null;
}

const back = (kind: PrintKind | null, country: string, r?: TariffNote): string => `${PAGE}?${new URLSearchParams({ kind: kind ?? "standard", country, ...(r ? { r } : {}) })}`;
/** Отказ порта → что сказать. own — кнопки такой не было: предложение своё. */
const noteOf = (code: Exclude<TariffRefusal, "not_found">): TariffNote => (code === "own" ? "denied" : code);

type Out = TariffNote | "missing";
async function act(fd: FormData, run: (e: PartnerEntry, port: PrintTariffs) => Promise<Out>): Promise<never> {
  const kind = isPrintKind(str(fd, "kind")) ? (str(fd, "kind") as PrintKind) : null;
  let out: Out = "err";
  try {
    const e = await requirePartner("print_offer");
    const port = printTariffs();
    if (port) out = await run(e, port);
  } catch (e) {
    if (e instanceof AuthzError) {
      if (e.verdict !== "forbidden") redirect("/print");
      out = "denied";
    } else console.error("[print] тариф:", e instanceof Error ? e.name : "ошибка");
  }
  if (out === "missing") notFound();
  redirect(back(kind, countryOf(fd), out));
}

export async function acceptOfferAction(fd: FormData): Promise<void> {
  await act(fd, async (e, port) => {
    const id = str(fd, "id");
    if (!isPartnerId(id)) return "missing";
    const validFrom = readStart(str(fd, "from"), new Date());
    if (!validFrom) return "date";
    const r = await port.answer({ id, partnerId: e.partner.id, side: "partner", author: await author(e), answer: "accept", validFrom });
    return r.ok ? "accepted" : r.code === "not_found" ? "missing" : noteOf(r.code);
  });
}

export async function declineOfferAction(fd: FormData): Promise<void> {
  await act(fd, async (e, port) => {
    const id = str(fd, "id");
    if (!isPartnerId(id)) return "missing";
    const r = await port.answer({ id, partnerId: e.partner.id, side: "partner", author: await author(e), answer: "decline", comment: comment(fd) });
    return r.ok ? "declined" : r.code === "not_found" ? "missing" : noteOf(r.code);
  });
}

export async function withdrawOfferAction(fd: FormData): Promise<void> {
  await act(fd, async (e, port) => {
    const id = str(fd, "id");
    if (!isPartnerId(id)) return "missing";
    return (await port.withdraw({ id, partnerId: e.partner.id, side: "partner" })) ? "withdrawn" : "decided";
  });
}

/** Новая цена или ответ своей ценой (reply — id предложения). Ошибка в поле не стирает остальное: форма остаётся на экране. */
export async function proposeAction(_prev: TermsState, fd: FormData): Promise<TermsState> {
  const kind = str(fd, "kind");
  const country = countryOf(fd);
  const reply = str(fd, "reply");
  if (!isPrintKind(kind) || (reply && !isPartnerId(reply))) return { note: "err" };
  try {
    const e = await requirePartner("print_offer");
    const port = printTariffs();
    if (!port) return { note: "err" };
    const ref = { partnerId: e.partner.id, country, kind };
    const base = reply ? ((await port.history(e.partner.id, { country, kind })).find((v) => v.id === reply) ?? null) : await port.live(ref);
    if (reply && !base) return { note: "decided" };
    const read = readTerms((k) => str(fd, k), { currency: e.partner.currency, base });
    if (!read.ok) return { field: read.field };
    const by = { side: "partner" as const, author: await author(e), comment: comment(fd) };
    const r = reply
      ? await port.answer({ ...by, id: reply, partnerId: e.partner.id, answer: "counter", terms: read.terms })
      : await port.propose({ ...by, ...ref, terms: read.terms });
    if (!r.ok) return { note: r.code === "not_found" ? "decided" : noteOf(r.code) };
  } catch (e) {
    if (e instanceof AuthzError) {
      if (e.verdict !== "forbidden") redirect("/print");
      return { note: "denied" };
    }
    console.error("[print] предложение цены:", e instanceof Error ? e.name : "ошибка");
    return { note: "err" };
  }
  redirect(back(kind, country, "sent"));
}
