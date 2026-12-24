"use server";
// Ц3 (docs/v3/CENTERS.md §12.4): оформление центра. Право — org_brand: руководитель и команда в админском режиме, и на проверке тоже.
// Центр берётся из входа, а не из формы. Каждая правка — в журнал центра, той же транзакцией (lib/db/centers/apply).
import { redirect } from "next/navigation";
import { AuthzError, requireOrg, type OrgEntry } from "@/lib/authz/server";
import { cleanLogo, dropLogo, LOGO_MAX, putLogo, readBrand } from "@/lib/centers/brand-write";
import { orgAudit } from "@/lib/centers/events";
import { applyStore } from "@/lib/db/centers/apply";
import type { BrandNote, BrandState } from "./notes";

const PAGE = "/center/settings/brand";
const inSetup = (fd: FormData) => fd.get("setup") === "1";
const back = (note: BrandNote, fd: FormData) => `${PAGE}?r=${note}${inSetup(fd) ? "&setup=1" : ""}`;

/** Ошибка возвращается в форму — написанное остаётся; удача и потеря прав — переход. */
async function act(run: (e: OrgEntry) => Promise<BrandNote | { to: string }>): Promise<BrandState> {
  let r: Awaited<ReturnType<typeof run>>;
  try {
    r = await run(await requireOrg("org_brand"));
  } catch (e) {
    if (e instanceof AuthzError) redirect("/center");
    console.error("[centers] оформление:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    r = "err";
  }
  if (typeof r === "object") redirect(r.to);
  return { note: r };
}

export async function saveBrandAction(_: BrandState, fd: FormData): Promise<BrandState> {
  return act(async (e) => {
    const form = readBrand(fd);
    if (!form.ok) return form.error;
    const ok = await applyStore().saveBrand(e.org.id, form.patch, await orgAudit(e, "brand_saved", { stored: true }));
    return ok ? { to: inSetup(fd) ? "/center/setup" : back("saved", fd) } : "err";
  });
}

export async function uploadLogoAction(_: BrandState, fd: FormData): Promise<BrandState> {
  return act(async (e) => {
    const file = fd.get("logo");
    if (!(file instanceof File) || file.size === 0) return "logo_none";
    if (file.size > LOGO_MAX) return "logo_big";
    const clean = await cleanLogo(Buffer.from(await file.arrayBuffer()));
    if (!clean.ok) return clean.error;
    const path = await putLogo(e.org.id, clean.png);
    let was: string | null | undefined;
    try {
      was = await applyStore().setLogo(e.org.id, path, await orgAudit(e, "logo_saved", { stored: true }));
    } catch (err) {
      await dropLogo(e.org.id, path); // база не записалась — файл никому не нужен
      throw err;
    }
    await dropLogo(e.org.id, was === undefined ? path : was);
    return was === undefined ? "err" : { to: back("logo", fd) };
  });
}

export async function removeLogoAction(fd: FormData): Promise<void> {
  const r = await act(async (e) => {
    const was = await applyStore().setLogo(e.org.id, null, await orgAudit(e, "logo_removed", { stored: true }));
    if (was === undefined) return "err";
    await dropLogo(e.org.id, was);
    return { to: back("removed", fd) };
  });
  redirect(back(r.note ?? "err", fd));
}
