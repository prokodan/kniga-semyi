// Ц5 (флаг centers_v1, docs/v3/CENTERS.md §4.4–§4.5, §12.4): «Показ в центре» в кабинете книги. Книгу начали в центре — владелец сам решает,
// кому её там показывать, и отвечает на просьбу центра одной кнопкой. Книги не из центра и выключенный флаг — ничего.
// Рядом — место блока Ц6 «Отвязать книгу от центра».
import { ENTRY_V3 } from "@/app/_ui/entry-v3";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { bookRowOf } from "@/lib/centers/row";
import { centerOf } from "@/lib/centers/books";
import { centerForMe } from "@/lib/centers/shown";
import { orgTitle } from "@/lib/centers/title";
import { getFamilyStore } from "@/lib/db/access";
import { requireCenterBooksStore } from "@/lib/db/centers/books";
import { designV3 } from "@/lib/flags/preview";
import { getT } from "@/lib/i18n/server";
import { answerAccessAction, setCenterShowAction } from "../center-show-actions";
import { CenterDetach } from "./CenterDetach";

const LEGACY = {
  card: "flex scroll-mt-4 flex-col gap-3 rounded-card border border-line bg-paper p-5",
  h2: "font-serif text-2xl",
  soft: "text-ink-soft",
  text: "text-ink",
  item: "flex flex-col gap-2 rounded-card bg-paper-deep p-3",
  primary: "min-h-12 w-full rounded-button bg-seal px-6 py-4 text-center font-semibold text-paper active:bg-seal-dark",
  secondary: "min-h-12 w-full rounded-button border border-line bg-paper px-6 py-3 text-center text-ink",
};
const V3: typeof LEGACY = {
  card: ENTRY_V3.card,
  h2: ENTRY_V3.h3,
  soft: ENTRY_V3.soft,
  text: ENTRY_V3.text,
  item: "flex flex-col gap-2 rounded-card-v3 bg-linen p-4",
  primary: ENTRY_V3.primary,
  secondary: ENTRY_V3.secondary,
};

async function load(familyId: string) {
  try {
    const view = await getFamilyStore().getFamilyById(familyId);
    if (!view) return null;
    const row = await bookRowOf(familyId);
    const ref = centerOf(view.family, row);
    // старая книга АКНЦ без строки (row === null) у владельца — уже книга семьи: строка заведётся первым ответом (§3.5)
    if (!ref || !(await centerForMe(ref.orgId)) || (row && ref.custody !== "family")) return null;
    return { row, ref, center: (await orgTitle(ref.orgId)).name, ask: await requireCenterBooksStore().openRequest(familyId) };
  } catch (e) {
    console.error("[centers] показ в центре:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return null;
  }
}

export async function CenterShow({ familyId }: { familyId: string }) {
  const s = await load(familyId);
  if (!s) return null;
  const { t } = await getT();
  const c = (await designV3()) ? V3 : LEGACY;
  const on = { staff: s.ref.showStaff, screen: s.ref.showScreen };
  const wants = s.ask && (s.ask.wants.staff && s.ask.wants.screen ? "both" : s.ask.wants.staff ? "staff" : "screen");

  return (
    <>
      <section id="center-show" className={c.card} aria-labelledby="center-show-h" data-testid="center-show" data-staff={on.staff} data-screen={on.screen}>
        <h2 id="center-show-h" className={c.h2}>
          {t("cb.family.title")}
        </h2>
        <p className={c.soft}>{t("cb.family.lead", { center: s.center })}</p>
        {s.ask && wants ? (
          <ActionForm action={answerAccessAction} className={c.item} data-testid="center-ask">
            <input type="hidden" name="family" value={familyId} />
            <input type="hidden" name="request" value={s.ask.id} />
            <p className={`${c.text} font-semibold`}>{t("cb.family.ask", { center: s.center, what: t(`cb.family.ask.${wants}`) })}</p>
            <p className={c.soft}>{t("cb.family.ask.text")}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <SubmitButton busy="save" name="yes" value="yes" className={c.primary} data-testid="center-ask-yes">
                {t("cb.family.ask.yes")}
              </SubmitButton>
              <SubmitButton busy="save" name="yes" value="no" className={c.secondary} data-testid="center-ask-no">
                {t("cb.family.ask.no")}
              </SubmitButton>
            </div>
          </ActionForm>
        ) : null}
        {(["staff", "screen"] as const).map((w) => (
          <ActionForm key={w} action={setCenterShowAction} className={c.item} data-testid={`center-show-${w}`} data-on={on[w]}>
            <input type="hidden" name="family" value={familyId} />
            <input type="hidden" name="what" value={w} />
            <input type="hidden" name="on" value={on[w] ? "no" : "yes"} />
            <p className={`flex flex-wrap justify-between gap-x-4 ${c.text}`}>
              <span className="font-semibold">{t(`cb.show.${w}`)}</span>
              <span>{t(on[w] ? "cb.family.is.on" : "cb.family.is.off")}</span>
            </p>
            <p className={c.soft}>{t(`cb.family.${w}.text`)}</p>
            <SubmitButton busy="save" className={c.secondary} aria-label={`${t(on[w] ? "cb.family.turn.off" : "cb.family.turn.on")}: ${t(`cb.show.${w}`)}`}>
              {t(on[w] ? "cb.family.turn.off" : "cb.family.turn.on")}
            </SubmitButton>
          </ActionForm>
        ))}
        {on.staff || on.screen ? <p className={c.soft}>{t("cb.family.off.text")}</p> : null}
      </section>
      <CenterDetach familyId={familyId} row={s.row} centerName={s.center} />
    </>
  );
}
