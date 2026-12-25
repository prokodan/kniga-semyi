// S1б (флаг accounts_v1, Р8): полоска над книгой, открытой по ссылке.
//   • владельца нет — «Сохраните книгу в аккаунт» → /account/claim/<токен>;
//   • владелец появился меньше 14 дней назад — «У книги появился владелец: d•••@g•••.com. Это не вы? Напишите нам» и адрес поддержки (#2086);
//   • иначе — ничего. Флаг выключен или вход не настроен — ничего (гостевой путь без флага не меняется).
// Сбой базы не ломает страницу книги: полоски просто нет.
// Д5b (#1218, флаг design_v3): на хабе v3 — карточка v3 (радиус 20, лён) и основная кнопка медью; тексты, ссылка и data-testid
// те же. Без флага разметка прежняя (классы LEGACY).
import { getT } from "@/lib/i18n/server";
import { buttonCls } from "@/components/ui/v3/Button";
import Link from "next/link";
import { ownerNoticeVisible } from "@/lib/auth/roles";
import { accountsOn, authService, currentAccount } from "@/lib/auth/server";
import { designV3 } from "@/lib/flags/preview";
import { SUPPORT_EMAIL } from "@/lib/mail/layout";

type BannerState = { kind: "claim" } | { kind: "notice"; masked: string | null } | null;

async function bannerState(familyId: string): Promise<BannerState> {
  if (!accountsOn()) return null;
  const a = authService();
  if (!a.ok) return null;
  try {
    const n = await a.service.ownerNotice(familyId);
    if (!n) return null;
    if (!n.hasOwner) return { kind: "claim" };
    if (!ownerNoticeVisible(n.claimedAt ? Date.parse(n.claimedAt) : null, Date.now())) return null;
    const me = await currentAccount();
    if (me && (await me.service.role(familyId, me.accountId)) === "owner") return null; // владельцу о себе не пишем
    return { kind: "notice", masked: n.masked };
  } catch (e) {
    console.error("[auth] полоска владельца:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return null;
  }
}

type BannerCls = Record<"claimWrap" | "noticeWrap" | "claim" | "claimText" | "claimCta" | "notice", string>;

const LEGACY: BannerCls = {
  claimWrap: "mx-auto flex max-w-xl flex-col gap-2 px-5 pt-4",
  noticeWrap: "mx-auto max-w-xl px-5 pt-4",
  claim: "flex flex-col gap-3 rounded-card border border-gold bg-paper-deep p-4",
  claimText: "text-ink",
  claimCta: "min-h-12 rounded-button bg-seal px-5 py-3 text-center font-semibold text-paper",
  notice: "rounded-card border border-line bg-paper-deep p-4 text-ink-soft",
};

const V3: BannerCls = {
  // поля — как у хаба v3 (BOOK_V3.main: px-5, с sm — px-8), чтобы полоска стояла вровень с книгой
  claimWrap: "mx-auto flex w-full max-w-xl flex-col gap-2 px-5 pt-6 sm:px-8",
  noticeWrap: "mx-auto w-full max-w-xl px-5 pt-6 sm:px-8",
  claim: "flex flex-col gap-4 rounded-card-v3 border border-gold/70 bg-linen p-5",
  claimText: "text-body-v3 text-walnut",
  claimCta: buttonCls("primary", "md", "light", "w-full"),
  notice: "rounded-card-v3 border border-line bg-linen p-5 text-body-v3 text-walnut",
};

export async function OwnerBanner({ familyId, token }: { familyId: string; token: string }) {
  const s = await bannerState(familyId);
  if (!s) return null;
  const { t } = await getT();
  const c = await designV3() ? V3 : LEGACY;
  if (s.kind === "claim") {
    return (
      <div className={c.claimWrap} data-testid="owner-banner-claim">
        <div className={c.claim}>
          <p className={c.claimText}>{t("banner.claim")}</p>
          <Link href={`/account/claim/${token}`} className={c.claimCta}>
            {t("banner.claim.cta")}
          </Link>
        </div>
      </div>
    );
  }
  return (
    <div className={c.noticeWrap} data-testid="owner-banner-notice">
      <div className={c.notice}>
        <p>{t("banner.notice", { masked: s.masked ? `: ${s.masked}` : "" })}</p>
        {/* #2086: «Напишите нам» — сразу куда: полоска живёт 14 дней, искать адрес некогда */}
        <a href={`mailto:${SUPPORT_EMAIL}`} className="inline-flex min-h-12 w-fit items-center text-ink underline underline-offset-4">
          {SUPPORT_EMAIL}
        </a>
      </div>
    </div>
  );
}
