"use client";
// Ц4 (§12.3 «Отключён»): планшет отключили в кабинете. Ни названия центра, ни имён. Недослушанная запись осталась на планшете — говорим об
// этом: она откроется в той же книге, когда планшет снова подключат к тому же центру.
import Link from "next/link";
import { useEffect, useState } from "react";
import { hasDraft } from "@/components/recorder/draft";
import { KioskBrandV3 } from "@/components/kiosk/BrandV3";
import { PinForm } from "@/components/kiosk/PinForm";
import { KV3 } from "@/components/kiosk/v3";
import { TABLET_DRAFT } from "@/lib/centers/kiosk/pass";
import { useT } from "@/lib/i18n/client";

/** pin — планшет был у АКНЦ, а общий PIN ещё открыт (§6): войти можно и по нему. */
export function KioskGone({ pin = false }: { pin?: boolean }) {
  const { t } = useT();
  const [kept, setKept] = useState(false);
  useEffect(() => {
    void hasDraft(TABLET_DRAFT).then(setKept);
  }, []);
  return (
    <main className={`${KV3.main} min-h-dvh`} data-testid="kiosk-gone">
      <KioskBrandV3 sub={t("ki.connect.sub")} />
      <div className="mx-auto flex max-w-3xl flex-1 flex-col items-center justify-center gap-8 py-6 text-center">
        <h1 className={KV3.h1}>{t("ki.gone.title")}</h1>
        <p className={KV3.big}>{t("ki.gone.text")}</p>
        {kept && (
          <p className={KV3.empty} data-testid="kiosk-kept">
            {t("ki.gone.kept")}
          </p>
        )}
        <Link href="/kiosk/connect" data-testid="kiosk-connect" className={KV3.primary}>
          {t("ki.gone.connect")}
        </Link>
        {pin && (
          <div className={`${KV3.card} w-full max-w-md`}>
            <PinForm v3 />
          </div>
        )}
      </div>
    </main>
  );
}
