"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CV3 } from "@/components/center/v3";
import { ActionForm, SubmitButton, useAnswer } from "@/components/ui/form";
import { useT } from "@/lib/i18n/client";
import { addTabletAction, type TabletCodeState } from "./actions";

/**
 * «Добавить планшет»: код крупно, адрес, куда его ввести, и сколько он ещё живёт. Планшет подключился — список обновится сам.
 * direct — центры ещё не открыты всем (Ф3): в адресе сразу код, без него страницы подключения для планшета нет.
 */
export function AddTablet({ address, direct = false }: { address: string; direct?: boolean }) {
  const { t } = useT();
  const router = useRouter();
  const [state, form] = useAnswer<TabletCodeState>(addTabletAction, {});
  const [now, setNow] = useState(0);
  const live = state.until !== undefined && now < state.until;

  useEffect(() => {
    if (!state.until) return;
    const tick = () => setNow(Date.now());
    tick();
    const clock = setInterval(tick, 1000);
    const list = setInterval(() => Date.now() < state.until! && router.refresh(), 5000);
    return () => {
      clearInterval(clock);
      clearInterval(list);
    };
  }, [state.until, router]);

  const left = state.until ? Math.max(0, Math.ceil((state.until - (now || state.until)) / 60_000)) : 0;
  return (
    <section className={CV3.card} aria-labelledby="tablet-add">
      <h2 id="tablet-add" className={CV3.h2}>
        {t("ki.tab.add")}
      </h2>
      {state.code && live ? (
        <div role="status" className="flex flex-col gap-2">
          <p className="text-lg text-walnut">{t("ki.tab.code.where", { address: direct ? `${address}/connect?c=${state.code.replace(/\s/g, "")}` : address })}</p>
          <p className="font-display text-5xl font-bold tracking-widest text-walnut" data-testid="tablet-code">
            {state.code}
          </p>
          <p className="text-body-v3 text-ink-soft">{t("ki.tab.code.until", { n: left || 10 })}</p>
        </div>
      ) : (
        <>
          {state.code && now > 0 && <p className="text-walnut">{t("ki.tab.code.gone")}</p>}
          <ActionForm {...form} className="flex flex-col gap-4 sm:max-w-md">
            <label className="flex flex-col gap-2 text-walnut">
              {t("ki.tab.name")}
              <input name="name" maxLength={60} autoComplete="off" placeholder={t("ki.tab.name.ph")} className={CV3.input} />
            </label>
            <SubmitButton busy="create" className={`${CV3.btn} self-start`}>
              {t("ki.tab.add")}
            </SubmitButton>
            <p className="text-body-v3 text-ink-soft">{t("ki.tab.add.text")}</p>
          </ActionForm>
        </>
      )}
      {state.error && (
        <p role="alert" className={CV3.error}>
          {t("ki.err")}
        </p>
      )}
    </section>
  );
}
