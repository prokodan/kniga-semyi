"use client";
// Ц6 (docs/v3/CENTERS.md §7.1, §12.3): код для семьи на экране «Готово». Крупно, одно действие: навести телефон. Забрали — экран говорит об
// этом сам. Ушли с экрана — неоткрытый код гаснет. Ссылку на планшет не отдаём: только картинку.
import { useCallback, useEffect, useRef, useState } from "react";
import { KV3 } from "@/components/kiosk/v3";
import { useT } from "@/lib/i18n/client";
import type { BookPlan } from "@/lib/types";
import { codeStateAction, hideCodeAction, showCodeAction, type CodeState } from "./actions";

export interface HandoverSlotProps {
  /** Книга, которую только что записывали. Ссылку семьи (/f/…) сюда не передаём: планшету она не нужна */
  familyId: string;
  /** «Семье сейчас» — код показывается сразу; иначе — по кнопке */
  plan: BookPlan;
  /** Экран закрывается сам, код гаснет вместе с ним */
  onDone: () => void;
}

const ASK_MS = 4000;

export function HandoverSlot({ familyId }: HandoverSlotProps) {
  const { t } = useT();
  const [code, setCode] = useState<{ id: string; svg: string } | null>(null);
  const [state, setState] = useState<CodeState | "wait" | "err">("wait");
  const shown = useRef<string | null>(null);
  const asked = useRef(false);

  const show = useCallback(async () => {
    setState("wait");
    const c = await showCodeAction(familyId).catch(() => null);
    shown.current = c?.id ?? null;
    setCode(c);
    setState(c ? "open" : "err");
  }, [familyId]);

  useEffect(() => {
    if (asked.current) return; // один раз на экран: второй код погасил бы первый
    asked.current = true;
    void show();
  }, [show]);

  // «Записать ещё»: экран сменился — код гаснет. «Закрыть» уводит со страницы целиком, там код гасит DELETE /api/kiosk/tablet
  useEffect(
    () => () => {
      if (shown.current) void hideCodeAction(familyId, shown.current).catch(() => undefined);
    },
    [familyId],
  );

  useEffect(() => {
    if (state !== "open" || !code) return;
    const id = window.setInterval(() => {
      void codeStateAction(familyId, code.id)
        .then((s) => s && s !== "open" && setState(s))
        .catch(() => undefined);
    }, ASK_MS);
    return () => window.clearInterval(id);
  }, [familyId, code, state]);

  if (state === "wait")
    return (
      <p role="status" className={KV3.soft}>
        {t("ch.kiosk.wait")}
      </p>
    );
  if (state === "err")
    return (
      <p role="alert" className={KV3.lead} data-testid="kiosk-code-err">
        {t("ch.kiosk.err")}
      </p>
    );
  if (state === "done")
    return (
      <p role="status" className={KV3.big} data-testid="kiosk-code-done">
        {t("ch.kiosk.done")}
      </p>
    );
  if (state === "gone")
    return (
      <div className="flex flex-col items-center gap-4" data-testid="kiosk-code-gone">
        <p className={KV3.lead}>{t("ch.kiosk.gone")}</p>
        <button type="button" onClick={() => void show()} className={KV3.secondary}>
          {t("ch.kiosk.again")}
        </button>
      </div>
    );
  return (
    <section className="flex flex-col items-center gap-4" aria-labelledby="kiosk-code-h" data-testid="kiosk-code">
      <h2 id="kiosk-code-h" className={KV3.h2}>
        {t("ch.kiosk.title")}
      </h2>
      <p className={KV3.lead}>{t("ch.kiosk.text")}</p>
      {/* картинку собрал сервер из своего же адреса (qrSvg) */}
      <div className="size-72 rounded-card-v3 bg-paper p-3 text-walnut-deep" dangerouslySetInnerHTML={{ __html: code!.svg }} />
      <p className={KV3.soft}>{t("ch.kiosk.once")}</p>
    </section>
  );
}
