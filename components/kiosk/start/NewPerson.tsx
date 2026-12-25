"use client";
// Ц5: «Новый человек» на планшете центра — карточка рассказчика, потом вопросы StartFlow, потом один запрос на создание книги.
// Карточка остаётся в разметке спрятанной: «Назад» возвращает к ней со всем, что написали, и с фото.
import { useState } from "react";
import { answerIn } from "@/lib/net-error";
import type { Key } from "@/lib/i18n/dict/ru";
import { useT } from "@/lib/i18n/client";
import { useLeave } from "../center/leave";
import { ElderForm } from "../ElderForm";
import { StartFlow, type StartAnswers } from "./StartFlow";

const yes = (v: boolean) => (v ? "yes" : "no");

export function NewPerson({ region, initialName, initialBirthYear, elderId, v3 = false }: { region?: string; initialName?: string; initialBirthYear?: number | null; elderId?: string; v3?: boolean }) {
  const leave = useLeave();
  const { t, locale } = useT();
  const [person, setPerson] = useState<FormData | null>(null);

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

  return (
    <>
      <div hidden={person !== null}>
        <ElderForm volunteers={[]} currentVolunteerId={null} v3={v3} region={region} initialName={initialName} initialBirthYear={initialBirthYear} submitLabel={t("cb.new.next")} onPerson={setPerson} />
      </div>
      {person ? (
        <StartFlow
          elderName={String(person.get("name") ?? "").trim()}
          create={create}
          onReady={({ familyId }) => window.location.replace(`/kiosk/session/${familyId}`)} // целой страницей: «Назад» не вернёт к чужой карточке
          onCancel={(declined) => (declined ? leave("/kiosk/queue", { forgetLang: true }) : setPerson(null))}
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
