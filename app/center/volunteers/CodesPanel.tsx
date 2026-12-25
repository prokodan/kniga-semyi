"use client";
import { useActionState } from "react";
import { CV3 } from "@/components/center/v3";
import { SubmitButton } from "@/components/ui/form";
import { useT } from "@/lib/i18n/client";
import { addVolunteerAction, newCodeAction, switchOffAction, type VolunteerCodeState } from "./actions";

export interface VolunteerRow {
  id: string;
  name: string;
  active: boolean;
  /** «24 декабря» — когда выдан код; null — кода ещё нет */
  codeSet: string | null;
}

const NONE: VolunteerCodeState = {};
const SMALL = "text-body-v3 text-ink-soft";

/** Код один раз: ушли со страницы — покажем только новый. */
function Code({ code }: { code: string }) {
  const { t } = useT();
  return (
    <div role="status" className="flex flex-col gap-1 rounded-card-v3 border border-line bg-linen px-4 py-3">
      <p className="font-display text-5xl font-bold tracking-widest text-walnut" data-testid="volunteer-code">
        {code}
      </p>
      <p className="text-walnut">{t("ki.vol.code.once")}</p>
    </div>
  );
}

function Problem({ state }: { state: VolunteerCodeState }) {
  const { t } = useT();
  return state.error ? (
    <p role="alert" className={CV3.error}>
      {t(state.error === "name" ? "ki.vol.name.short" : "ki.err")}
    </p>
  ) : null;
}

function Row({ v }: { v: VolunteerRow }) {
  const { t } = useT();
  const [made, make] = useActionState(newCodeAction, NONE);
  const [off, turnOff] = useActionState(switchOffAction, NONE);
  return (
    <li className={CV3.card} data-volunteer={v.id} data-active={v.active}>
      <p className="font-display text-2xl font-bold break-words text-walnut">{v.name}</p>
      <p className={SMALL}>{!v.active ? t("ki.vol.off.state") : v.codeSet ? t("ki.vol.code.set", { date: v.codeSet }) : t("ki.vol.code.none")}</p>
      {made.code && v.active && <Code code={made.code} />}
      <Problem state={made.error ? made : off} />
      <div className="flex flex-wrap items-start gap-3">
        <form action={make}>
          <input type="hidden" name="id" value={v.id} />
          <SubmitButton busy="create" className={CV3.ghost}>
            {t(!v.active ? "ki.vol.on" : v.codeSet ? "ki.vol.code.new" : "ki.vol.code.give")}
          </SubmitButton>
        </form>
        {v.active && (
          <details>
            <summary className="flex min-h-12 cursor-pointer items-center px-2 text-danger underline underline-offset-4">{t("ki.vol.off")}</summary>
            <form action={turnOff} className="flex max-w-md flex-col gap-3 pt-2">
              <input type="hidden" name="id" value={v.id} />
              <p className="text-walnut">{t("ki.vol.off.text")}</p>
              <SubmitButton busy="wait" className="min-h-12 self-start rounded-button border border-danger px-5 font-semibold text-danger">
                {t("ki.vol.off.yes")}
              </SubmitButton>
            </form>
          </details>
        )}
      </div>
    </li>
  );
}

export function CodesPanel({ volunteers }: { volunteers: VolunteerRow[] }) {
  const { t } = useT();
  const [added, add] = useActionState(addVolunteerAction, NONE);
  return (
    <>
      <section className={CV3.card} aria-labelledby="volunteer-add">
        <h2 id="volunteer-add" className={CV3.h2}>
          {t("ki.vol.add")}
        </h2>
        <form action={add} className="flex flex-col gap-4 sm:max-w-md">
          <label className="flex flex-col gap-2 text-walnut">
            {t("ki.vol.name")}
            <input name="name" required minLength={2} maxLength={80} autoComplete="off" className={CV3.input} />
          </label>
          <SubmitButton busy="add" className={`${CV3.btn} self-start`}>
            {t("ki.vol.add")}
          </SubmitButton>
          <p className={SMALL}>{t("ki.vol.add.text")}</p>
        </form>
        {added.code && <Code code={added.code} />}
        <Problem state={added} />
      </section>
      {volunteers.length === 0 ? (
        <p className={CV3.empty}>{t("ki.vol.empty")}</p>
      ) : (
        <ul className="flex flex-col gap-3" data-testid="volunteer-list">
          {volunteers.map((v) => (
            <Row key={v.id} v={v} />
          ))}
        </ul>
      )}
    </>
  );
}
