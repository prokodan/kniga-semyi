// В2b (#1485, флаг book_editions): /voices/<токен> — страница родного «Расскажите о…». Ссылку выдаёт семья
// (/f/<токен>/voices); по ней можно только записать свой голос (lib/authz: relative → voice_add): книги, историй и оплаты
// отсюда не видно. Перед записью — согласие каждого записывающего (галочка, имя, кто он человеку из книги).
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AccessError } from "@/lib/db/access";
import { AuthzError, requireVoiceLink } from "@/lib/authz/server";
import { getT } from "@/lib/i18n/server";
import { RELATIONS } from "@/lib/voices/core";
import { familyForVoices, listVoices, voiceLimit, voicesLeftFor } from "@/lib/voices/server";
import { awaitsAudiobookConsent } from "@/lib/voices/core";
import { flagFor } from "@/lib/source-flag";
import { FamilyMovingError } from "@/lib/regions/move/lock";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { VoiceRecordFlow } from "./VoiceRecordFlow";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("fv.meta"), robots: { index: false, follow: false } };
}

async function load(token: string) {
  try {
    const link = await requireVoiceLink(token);
    const view = await familyForVoices(link.familyId);
    if (!view) return null;
    const max = await voiceLimit(view.family);
    if (!max) return null;
    // П1 (#1591): записи со старым согласием (только книга) — записавший может одним нажатием разрешить и аудиокнигу;
    // отдаём только id (свои записи браузер узнаёт по ключу в localStorage, чужие кнопок не получают)
    const ab = flagFor("audiobook_v1", { familyId: view.family.id, labs: view.family.labs ?? [], source: view.family.source });
    const needAb = ab ? (await listVoices(view.family.id).catch(() => [])).filter((v) => awaitsAudiobookConsent(v.row.consent_version)).map((v) => v.row.id) : [];
    // П1 (#2064): согласие и запись на одном экране
    const oneScreen = flagFor("kin_one_screen", { familyId: view.family.id, labs: view.family.labs ?? [], source: view.family.source });
    const autoSend = flagFor("send_on_done", { familyId: view.family.id, labs: view.family.labs ?? [], source: view.family.source }); // #816
    return { storyteller: view.storyteller?.name ?? "", max, left: await voicesLeftFor(view.family), needAb, oneScreen, autoSend };
  } catch (e) {
    if (e instanceof AccessError || e instanceof AuthzError || e instanceof FamilyMovingError) return { gone: true as const };
    throw e;
  }
}

export default async function VoiceLinkPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  // ссылка родных тоже в token_index (issueVoiceLink): семья другого региона — на хост её региона
  await toFamilyRegion(token, `/voices/${token}`);
  const { t } = await getT();
  const data = await load(token);
  if (!data) notFound();
  if ("gone" in data) {
    return (
      <main className="mx-auto flex max-w-xl flex-col gap-4 px-5 py-10" data-testid="voice-link-gone">
        <h1 className="font-serif text-2xl font-semibold">{t("fv.kicker")}</h1>
        <p className="text-elder text-ink-soft">{t("fv.err.gone")}</p>
      </main>
    );
  }
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8" data-testid="voice-link">
      <header className="flex flex-col gap-2">
        <p className="text-sm tracking-wide text-ink-soft uppercase">{t("fv.kicker")}</p>
        <h1 className="font-serif text-3xl leading-tight font-semibold">{t("fv.title")}</h1>
        {data.storyteller && <p className="font-serif text-xl text-ink">{t("fv.about", { name: data.storyteller })}</p>}
        <p className="text-elder text-ink-soft">{t("fv.lead")}</p>
        <p className="text-ink-soft">{t("fv.honest")}</p>
      </header>
      <VoiceRecordFlow token={token} max={data.max} left={data.left} relations={[...RELATIONS]} needAb={data.needAb} oneScreen={data.oneScreen} autoSend={data.autoSend} />
    </main>
  );
}
