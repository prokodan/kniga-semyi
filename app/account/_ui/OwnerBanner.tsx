// S1б (флаг accounts_v1, Р8): полоска над книгой, открытой по ссылке.
//   • владельца нет — «Сохраните книгу в аккаунт» → /account/claim/<токен>;
//   • владелец появился меньше 14 дней назад — «У книги появился владелец: d•••@g•••.com. Это не вы? Напишите нам»;
//   • иначе — ничего. Флаг выключен или вход не настроен — ничего (гостевой путь без флага не меняется).
// Сбой базы не ломает страницу книги: полоски просто нет.
import Link from "next/link";
import { ownerNoticeVisible } from "@/lib/auth/roles";
import { accountsOn, authService, currentAccount } from "@/lib/auth/server";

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

export async function OwnerBanner({ familyId, token }: { familyId: string; token: string }) {
  const s = await bannerState(familyId);
  if (!s) return null;
  if (s.kind === "claim") {
    return (
      <div className="mx-auto flex max-w-xl flex-col gap-2 px-5 pt-4" data-testid="owner-banner-claim">
        <div className="flex flex-col gap-3 rounded-card border border-gold bg-paper-deep p-4">
          <p className="text-ink">Сохраните книгу в аккаунт — тогда она не потеряется, даже если сообщение со ссылкой удалится.</p>
          <Link href={`/account/claim/${token}`} className="min-h-12 rounded-button bg-seal px-5 py-3 text-center font-semibold text-paper">
            Сделать меня владельцем
          </Link>
        </div>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-xl px-5 pt-4" data-testid="owner-banner-notice">
      <p className="rounded-card border border-line bg-paper-deep p-4 text-ink-soft">
        У книги появился владелец{s.masked ? `: ${s.masked}` : ""}. Это не вы? Напишите нам — разберёмся.
      </p>
    </div>
  );
}
