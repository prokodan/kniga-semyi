"use server";
// Ц9 (docs/v3/CENTERS.md §9): взять доп за единицу баланса и начать озвучку. Право org_money — только руководитель; центр — из входа, книга —
// только своя (loadBook). Строку журнала «взят доп» хранилище пишет той же транзакцией, что и списание.
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { requestOrigin } from "@/lib/auth/server";
import { AuthzError, requireOrg, type OrgEntry } from "@/lib/authz/server";
import { orgAudit } from "@/lib/centers/events";
import { retryNarration, startNarration, takeExtra } from "@/lib/centers/extras";
import { loadBook, type BookItem } from "@/lib/centers/list";
import { isPaidKind, type ExtraNote } from "./notes";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const origin = async () => requestOrigin(await headers()) ?? "";

async function act(fd: FormData, kind: string, run: (e: OrgEntry, book: BookItem) => Promise<ExtraNote>): Promise<never> {
  const familyId = str(fd, "book");
  if (!UUID.test(familyId)) redirect("/center/books");
  let to: string | null = null;
  let r: ExtraNote = "err";
  try {
    const e = await requireOrg("org_money");
    const book = await loadBook(e.org.id, familyId);
    r = book ? await run(e, book) : "closed";
  } catch (e) {
    if (e instanceof AuthzError) to = "/center";
    else console.error("[centers] доп:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
  }
  // без галочки возвращаем к тому же языку
  const lang = str(fd, "lang");
  redirect(to ?? `/center/books/${familyId}/extras/${kind}?r=${r}${r === "agree" && /^[a-z]{2}$/.test(lang) ? `&lang=${lang}` : ""}`);
}

export async function takeExtraAction(fd: FormData): Promise<void> {
  const kind = str(fd, "kind");
  if (!isPaidKind(kind)) redirect("/center/books");
  await act(fd, kind, async (e, book) => takeExtra(e.org.id, book, { kind, lang: str(fd, "lang"), agreed: fd.has("agreed"), origin: await origin() }, await orgAudit(e, "extra_taken", { stored: true })));
}

const CHECKS = ["chapters", "people", "places", "dates"];

export async function startNarrationAction(fd: FormData): Promise<void> {
  await act(fd, "audio", async (e, book) => {
    const id = str(fd, "id");
    if (!UUID.test(id)) return "closed";
    if (!CHECKS.every((k) => fd.has(`ok_${k}`))) return "check";
    await orgAudit(e, "narration_started", { ref: `book:${book.row?.id ?? book.familyId}` });
    return startNarration(book, id, await origin());
  });
}

/** #1859: сборка записи сорвалась — центр повторяет её сам, единица баланса не тратится. */
export async function retryNarrationAction(fd: FormData): Promise<void> {
  await act(fd, "audio", async (_, book) => {
    const id = str(fd, "id");
    return UUID.test(id) ? retryNarration(book, id, await origin()) : "closed";
  });
}
