import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EntryShellV3 } from "@/app/_ui/EntryShellV3";
import { ENTRY_V3 } from "@/app/_ui/entry-v3";
import { AccountPageNav } from "@/components/account-nav/AccountPageNav";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { accountsOn, requireAccount } from "@/lib/auth/server";
import { flag } from "@/lib/flags";
import { designV3 } from "@/lib/flags/preview";
import { getT } from "@/lib/i18n/server";
import { rodService } from "@/lib/rod/service";
import { rodForMe } from "@/lib/rod/shown";
import { enterFamilyRegion } from "@/lib/voices/server";
import { dayText } from "../../_lib/labels";
import { confirmTransferAction } from "./actions";
import { SwitchAccount } from "./SwitchAccount";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: `${t("at.trp.meta")} · ${t("brand")}`, robots: { index: false, follow: false }, referrer: "same-origin" };
}

// А2 (#1667, решение Данила 20.12, флаг account_nav): страница из письма «Вам передают книгу». Открывается только после входа
// тем аккаунтом, которому передают (чужому — «ссылка для другого аккаунта», о книге ни слова). «Принять книгу» — вы владелец,
// прежний владелец — соавтор. Не подтвердили за 7 дней — передача отменена. Без флага — 404.
type Search = Promise<{ err?: string }>;

const ERR_KEY = {
  gone: "at.trp.gone",
  expired: "at.trp.expired",
  done: "at.trp.already",
  other_account: "at.trp.other",
  not_member: "at.trp.notMember",
  not_owner: "at.trp.notOwner",
} as const;
type Err = keyof typeof ERR_KEY;
const isErr = (s: string | undefined): s is Err => Boolean(s && s in ERR_KEY);

/** Книга в Роде (§8.6 ROD.md, флаг rod_v1): другие семьи видят людей её древа — новый владелец узнаёт об этом до «Принять». */
async function inRod(familyId: string): Promise<boolean> {
  const rod = (await rodForMe()) ? rodService() : null;
  if (!rod) return false;
  await enterFamilyRegion(familyId);
  return (await rod.forBook(familyId)).length > 0;
}

const LEGACY = {
  note: "rounded-card border border-line bg-paper-deep p-4 text-ink",
  error: "rounded-card border border-danger/40 bg-paper p-4 text-danger",
  text: "text-ink",
  soft: "text-ink-soft",
  primary: "min-h-12 w-full rounded-button bg-seal px-6 py-4 text-center font-semibold text-paper active:bg-seal-dark",
  link: "flex min-h-12 items-center self-start text-ink-soft underline underline-offset-4",
};
const V3: typeof LEGACY = {
  note: ENTRY_V3.note,
  error: ENTRY_V3.error,
  text: ENTRY_V3.text,
  soft: ENTRY_V3.soft,
  primary: ENTRY_V3.primary,
  link: `self-start ${ENTRY_V3.link}`,
};

export default async function TransferPage({ params, searchParams }: { params: Promise<{ secret: string }>; searchParams: Search }) {
  if (!accountsOn() || !flag("account_nav")) notFound();
  // секрет передачи из письма (не ссылка семьи: toFamilyRegion здесь не нужен — книга по id из передачи)
  const { secret: token } = await params;
  if (!/^[0-9a-f]{64}$/.test(token)) notFound();
  const here = `/account/transfer/${token}`;
  const me = await requireAccount(here);
  const sp = await searchParams;
  const { t, locale } = await getT();
  const view = await me.service.transferForToken(me, token).catch(() => ({ ok: false as const, error: "gone" as const }));
  const name = view.ok ? ((await me.service.myFamilies(me.accountId).catch(() => [])).find((b) => b.family_id === view.familyId)?.name ?? t("at.trp.book")) : null;
  const rod = view.ok && (await inRod(view.familyId).catch(() => false));
  const err: Err | null = !view.ok ? view.error : isErr(sp.err) ? sp.err : null;
  const v3 = await designV3();
  const c = v3 ? V3 : LEGACY;

  const body = (
    <>
      {err && (
        <p role="alert" className={c.error} data-testid="transfer-err" data-err={err}>
          {t(ERR_KEY[err])}
        </p>
      )}
      {view.ok ? (
        <>
          <p className={c.text} data-testid="transfer-lead">
            {view.fromMasked ? t("at.trp.lead", { email: view.fromMasked, name: name! }) : t("at.trp.leadNoName", { name: name! })}
          </p>
          <p className={c.soft}>{t("at.trp.what")}</p>
          {rod && (
            <p className={c.note} data-testid="transfer-rod">
              {t("at.trp.rod")}
            </p>
          )}
          <p className={c.note}>{t("at.trp.until", { date: dayText(view.expiresAt, locale) })}</p>
          <ActionForm action={confirmTransferAction}>
            <input type="hidden" name="token" value={token} />
            <SubmitButton busy="wait" className={c.primary} data-testid="transfer-accept">
              {t("at.trp.accept")}
            </SubmitButton>
          </ActionForm>
        </>
      ) : err === "other_account" ? (
        <SwitchAccount next={here} className={c.link} />
      ) : null}
      <Link href="/account" className={c.link}>
        {t("an.back")}
      </Link>
    </>
  );
  if (v3) {
    return (
      <EntryShellV3 aside={<AccountPageNav next="/account" />} eyebrow={t("brand")} title={t("at.trp.title")} testId="account-transfer">
        {body}
      </EntryShellV3>
    );
  }
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-10" data-testid="account-transfer">
      <header className="flex flex-col gap-2">
        <p className="text-sm tracking-widest text-muted uppercase">{t("brand")}</p>
        <h1 className="font-serif text-3xl leading-tight">{t("at.trp.title")}</h1>
      </header>
      {body}
    </main>
  );
}
