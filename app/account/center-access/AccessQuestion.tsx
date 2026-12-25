// Ц5 (флаг centers_v1, docs/v3/CENTERS.md §4.5): просьба центра о доступе к старой книге без аккаунта. Письма нет — вопрос видит тот, кто
// открыл книгу по ссылке семьи. У книги с владельцем отвечает он, в своём кабинете (CenterShow), и здесь ничего нет.
import { buttonCls } from "@/components/ui/v3/Button";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { accountsOn, authService } from "@/lib/auth/server";
import { centerForMe, centersForMe } from "@/lib/centers/shown";
import { centerBooksStore, type OpenRequest } from "@/lib/db/centers/books";
import { designV3 } from "@/lib/flags/preview";
import { getT } from "@/lib/i18n/server";
import { answerByLinkAction } from "./actions";
import { isAccessNote } from "./notes";

const LEGACY = {
  wrap: "mx-auto flex max-w-xl flex-col gap-2 px-5 pt-4",
  card: "flex flex-col gap-3 rounded-card border border-gold bg-paper-deep p-4",
  text: "text-ink",
  soft: "text-ink-soft",
  yes: "min-h-12 rounded-button bg-seal px-5 py-3 text-center font-semibold text-paper",
  no: "min-h-12 rounded-button border border-line bg-paper px-5 py-3 text-center text-ink",
};
const V3: typeof LEGACY = {
  wrap: "mx-auto flex w-full max-w-xl flex-col gap-2 px-5 pt-6 sm:px-8",
  card: "flex flex-col gap-4 rounded-card-v3 border border-gold/70 bg-linen p-5",
  text: "text-body-v3 text-walnut",
  soft: "text-body-v3 text-ink-soft",
  yes: buttonCls("primary", "md", "light", "w-full"),
  no: buttonCls("secondary", "md", "light", "w-full"),
};

async function question(familyId: string): Promise<OpenRequest | null> {
  try {
    const ask = (await centerBooksStore()?.openRequest(familyId)) ?? null;
    if (!ask || !(await centerForMe(ask.orgId))) return null; // Ф3 (§20): просьбу показанного центра видит только тот, кому центры открыты
    if (!accountsOn()) return ask;
    const auth = authService();
    return auth.ok && (await auth.service.hasOwner(familyId)) ? null : ask;
  } catch (e) {
    console.error("[centers] просьба о доступе:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return null; // полоска не должна ронять книгу
  }
}

export async function AccessQuestion({ familyId, token, note }: { familyId: string; token: string; note?: string }) {
  if (!(await centersForMe())) return null;
  const ask = await question(familyId);
  const said = isAccessNote(note) ? note : null;
  if (!ask && !said) return null;
  const { t } = await getT();
  const c = (await designV3()) ? V3 : LEGACY;
  const wants = ask && (ask.wants.staff && ask.wants.screen ? "both" : ask.wants.staff ? "staff" : "screen");
  return (
    <div className={c.wrap}>
      {said ? (
        <p role={said === "err" || said === "gone" ? "alert" : "status"} className={`${c.card} ${c.text}`} data-testid="access-note" data-note={said}>
          {t(said === "err" ? "cb.family.err" : said === "gone" ? "cb.family.ask.gone" : `cb.family.ask.ok.${said}`)}
        </p>
      ) : null}
      {ask && wants ? (
        <ActionForm action={answerByLinkAction} className={c.card} data-testid="access-question">
          <input type="hidden" name="token" value={token} />
          <input type="hidden" name="request" value={ask.id} />
          <p className={`${c.text} font-semibold`}>{t("cb.family.ask", { center: ask.center, what: t(`cb.family.ask.${wants}`) })}</p>
          <p className={c.soft}>{t("cb.family.ask.text")}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <SubmitButton busy="save" name="yes" value="yes" className={c.yes} data-testid="access-yes">
              {t("cb.family.ask.yes")}
            </SubmitButton>
            <SubmitButton busy="save" name="yes" value="no" className={c.no} data-testid="access-no">
              {t("cb.family.ask.no")}
            </SubmitButton>
          </div>
        </ActionForm>
      ) : null}
    </div>
  );
}
