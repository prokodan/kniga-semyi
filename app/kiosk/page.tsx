import Image from "next/image";
import { redirect } from "next/navigation";
import { PinForm } from "@/components/kiosk/PinForm";
import { KioskBrandV3 } from "@/components/kiosk/BrandV3";
import { KV3 } from "@/components/kiosk/v3";
import { isKiosk, isKioskConfigured } from "@/app/api/kiosk/_lib/session";
import { cardCls } from "@/components/ui/Card";
import { designV3 } from "@/lib/flags/preview";
import { CenterNameLine } from "@/components/center/CenterName";
import { centerTitle } from "@/lib/centers/title";

export const dynamic = "force-dynamic";

// /kiosk — вход волонтёра по PIN (KIOSK_PIN, проверка на сервере, cookie до конца дня).
// Д4a (флаг design_v3): тёмный экран v3 — memoroots, эмблема «Книга семьи», поле PIN на карточке; та же форма и проверка.
export default async function KioskPinPage() {
  if (await isKiosk()) redirect("/kiosk/queue");
  const org = await centerTitle("kiosk");
  if (await designV3()) {
    return (
      <main className={`${KV3.main} min-h-dvh`}>
        <KioskBrandV3 sub={`Киоск ${org.of}`} />
        <div className="flex flex-1 flex-col items-center justify-center gap-10 py-6 text-center">
          <div className="flex flex-col items-center gap-4">
            <Image src="/brand/kniga-semyi-emblem-light.svg" alt="" width={72} height={72} unoptimized className="size-18" />
            <p className={KV3.eyebrow}>
              <CenterNameLine value={org} />
            </p>
            <h1 className={KV3.h1}>Книга семьи</h1>
            <p className="font-display text-3xl text-on-dark" lang="ko">
              가족의 책
            </p>
          </div>
          {isKioskConfigured() ? (
            <div className={`${KV3.card} w-full max-w-md`}>
              <PinForm v3 />
            </div>
          ) : (
            <p className={KV3.empty}>Киоск пока выключен: администратору нужно задать KIOSK_PIN.</p>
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
    </main>
  );
}
