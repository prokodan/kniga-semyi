"use client";
// Ц5: «Новый человек» на планшете центра — карточка рассказчика, потом вопросы StartFlow, потом один запрос на создание книги.
// Карточка остаётся в разметке спрятанной: «Назад» — кнопка и системная (#1976) — возвращает к ней со всем, что написали, и с фото.
import { useState } from "react";
import { answerIn } from "@/lib/net-error";
import type { Key } from "@/lib/i18n/dict/ru";
import { useT } from "@/lib/i18n/client";
import { chooseKioskLang } from "@/lib/centers/kiosk/lang";
import { useBackSteps } from "@/components/ui/useBackSteps";
import { useLeave } from "../center/leave";
import { ElderForm } from "../ElderForm";
import { KV3 } from "../v3";
import { StartFlow, type StartAnswers, type StartStep } from "./StartFlow";

const yes = (v: boolean) => (v ? "yes" : "no");

export function NewPerson({ region, initialName, initialBirthYear, elderId, v3 = false }: { region?: string; initialName?: string; initialBirthYear?: number | null; elderId?: string; v3?: boolean }) {
  const leave = useLeave();
  const { t, locale } = useT();
  const [person, setPerson] = useState<FormData | null>(null);
  const [left, setLeft] = useState<"ready" | "declined" | null>(null);
  const { step, go, back, rewind } = useBackSteps<StartStep>("new-person");
  if (step === null && person && !left) setPerson(null); // вернулись к карточке: дальше — только заново по «Дальше», с тем, что в ней сейчас

  /** Уходим целой страницей. Карточки и ответов этого человека не остаётся ни на экране, ни в истории вкладки. */
  async function finish(why: "ready" | "declined", to: string) {
    setLeft(why);
    await rewind();
    window.location.replace(to);
  }

  async function create(a: StartAnswers): Promise<{ familyId: string }> {
    const body = new FormData();
    for (const [k, v] of person!.entries()) body.append(k, v);
    body.set("consent", "yes"); // сюда попадают только после «Да, записывайте»
    body.set("showStaff", yes(a.showStaff));
    body.set("showScreen", yes(a.showScreen));
    if (elderId) body.set("elderId", elderId);
    const res = await fetch("/api/kiosk/families", { method: "POST", body, headers: { "idempotency-key": a.idem }, signal: answerIn() }).catch(() => null);
    if (res?.status === 401) leave("/kiosk");
    const data = ((await res?.json().catch(() => null)) ?? {}) as { familyId?: string; error?: string; message?: string };
    if (!res?.ok || !data.familyId) throw new Error(data.error === "balance_empty" ? t("cb.kiosk.balance") : ((locale === "ru" && data.message) || t("cb.start.err")));
    return { familyId: data.familyId };
  }

  if (left) return left === "ready" ? <p role="status" className={v3 ? KV3.lead : "text-elder text-ink-soft"}>{t("cb.start.saving")}</p> : null;
  return (
    <>
      <div hidden={person !== null}>
        <ElderForm
          volunteers={[]}
          currentVolunteerId={null}
          v3={v3}
          region={region}
          initialName={initialName}
          initialBirthYear={initialBirthYear}
          submitLabel={t("cb.new.next")}
          onPerson={(form) => {
            setPerson(form);
            go("record");
          }}
        />
      </div>
      {person && step ? (
        <StartFlow
          elderName={String(person.get("name") ?? "").trim()}
          create={create}
          onReady={({ familyId }) => void finish("ready", `/kiosk/session/${familyId}`)}
          onDeclined={() => {
            chooseKioskLang(null);
            void finish("declined", "/kiosk/queue");
          }}
          step={step}
          onStep={go}
          onBack={back}
          v3={v3}
        />
      ) : null}
    </>
  );
}

/** Слово на языке экрана для серверной страницы: язык планшета знает провайдер киоска. */
export function Word({ k }: { k: Key }) {
  return <>{useT().t(k)}</>;
}
