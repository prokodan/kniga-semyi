import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PinForm } from "@/components/kiosk/PinForm";
import { KioskBrandV3 } from "@/components/kiosk/BrandV3";
import { KioskHome } from "@/components/kiosk/center/KioskHome";
import { KioskGone } from "@/components/kiosk/center/KioskGone";
import { KV3 } from "@/components/kiosk/v3";
import { isKiosk, isKioskConfigured } from "@/app/api/kiosk/_lib/session";
import { cardCls } from "@/components/ui/Card";
import { designV3 } from "@/lib/flags/preview";
import { CenterNameLine } from "@/components/center/CenterName";
import { pinLoginOpen } from "@/lib/authz/center-actor";
import { AKNC } from "@/lib/centers/ids";
import { kioskT } from "@/lib/centers/kiosk/brand";
import { kioskNow, kioskOrg, lockedToShow } from "@/lib/centers/kiosk/tablet";
import { NO_TITLE } from "@/lib/centers/name";
import { centersOn } from "@/lib/centers/on";
import { orgTitle } from "@/lib/centers/title";
import { requireTabletStore } from "@/lib/db/centers/kiosk";

export const dynamic = "force-dynamic";

// /kiosk — вход волонтёра по PIN (KIOSK_PIN, проверка на сервере, cookie до конца дня).
// Д4a (флаг design_v3): тёмный экран v3 — memoroots, эмблема «Книга семьи», поле PIN на карточке; та же форма и проверка.
// Ц4 (флаг centers_v1): планшет центра и вошедшие по PIN видят главный экран — «Записать рассказ», «Показ», «Чтение»; отключённый планшет —
// что он отключён, без названия центра и имён; ничей — «Подключить планшет» и, пока у АКНЦ открыт общий вход, форму PIN.
export default async function KioskPinPage() {
  const centers = centersOn();
  const k = await kioskNow();
  if (centers) {
    // идёт «Показ» или «Чтение»: главный экран — только после кода
    if (k.kind === "tablet" ? k.mode !== "work" : lockedToShow(k)) redirect("/kiosk/code");
    if (k.kind === "tablet") {
      const day = k.overdue ? null : k.day;
      const volunteer = day ? ((await requireTabletStore().volunteers(k.orgId)).find((v) => v.id === day.volunteerId)?.name ?? null) : null;
      return <KioskHome record={day ? "/kiosk/queue" : "/kiosk/code"} day={day ? { volunteer } : null} />;
    }
    if (k.kind === "pin") return <KioskHome record="/kiosk/queue" day={null} />;
    if (k.kind === "revoked") return <KioskGone pin={k.orgId === AKNC && isKioskConfigured() && (await pinLoginOpen())} />;
  } else if (await isKiosk()) redirect("/kiosk/queue");
  const { orgId } = await kioskOrg();
  const org = orgId ? await orgTitle(orgId) : NO_TITLE;
  const { t } = await kioskT(orgId);
  const connect = centers ? (
    <Link href="/kiosk/connect" data-testid="kiosk-connect" className={KV3.secondary}>
      {t("ki.connect.link")}
    </Link>
  ) : null;
  if (await designV3()) {
    return (
      <main className={`${KV3.main} min-h-dvh`}>
        <KioskBrandV3 sub={orgId ? `Киоск ${org.of}` : t("ki.connect.sub")} />
        <div className="flex flex-1 flex-col items-center justify-center gap-10 py-6 text-center">
          <div className="flex flex-col items-center gap-4">
            <Image src="/brand/kniga-semyi-emblem-light.svg" alt="" width={72} height={72} unoptimized className="size-18" />
            {orgId && (
              <p className={KV3.eyebrow}>
                <CenterNameLine value={org} />
              </p>
            )}
            <h1 className={KV3.h1}>Книга семьи</h1>
            {orgId && (
              <p className="font-display text-3xl text-on-dark" lang="ko">
                가족의 책
              </p>
            )}
          </div>
          {!orgId && centers ? null : isKioskConfigured() ? (
            <div className={`${KV3.card} w-full max-w-md`}>
              <PinForm v3 />
            </div>
          ) : (
            <p className={KV3.empty}>Киоск пока выключен: администратору нужно задать KIOSK_PIN.</p>
          )}
          {connect && (
            <div className="flex flex-col items-center gap-3">
              {connect}
              <p className={KV3.soft}>{t("ki.connect.how")}</p>
            </div>
          )}
        </div>
      </main>
    );
  }
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col items-center justify-center gap-8 px-5 text-center sm:px-8">
      <div className="flex flex-col gap-2">
        <p className="tracking-widest text-muted uppercase">{org.native ? `${org.name} · ${org.native.text}` : org.name}</p>
        <h1 className="font-serif text-5xl">Книга семьи</h1>
        <p className="text-ink-soft" lang="ko">
          가족의 책
        </p>
      </div>
      {isKioskConfigured() ? (
        <PinForm />
      ) : (
        <p className={cardCls("deep", "lg", "text-ink-soft")}>Киоск пока выключен: администратору нужно задать KIOSK_PIN.</p>
      )}
      {connect}
    </main>
  );
}
