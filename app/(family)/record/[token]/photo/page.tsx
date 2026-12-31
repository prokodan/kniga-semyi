// Ф2 (#2169, флаг photo_story_v1): /record/<токен>/photo — рассказ по снимку, ещё до записи главы: фото → глава → «Расскажите, что на этом
// снимке?» → голос. ?block= — глава, о которой сейчас спрашивает интервью. Права — как у записи: ссылка с правом записи и согласие рассказчика.
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getT } from "@/lib/i18n/server";
import { canWriteHere } from "@/lib/authz/server";
import { crossBorderAsk, crossBorderBlocks, recordingAllowed } from "@/lib/consent";
import { getFamilyByToken } from "@/lib/db/access";
import { flagFor } from "@/lib/source-flag";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { shortFamilyId } from "@/lib/observability/scrub";
import { ClientFamily } from "@/app/_ui/ClientFamily";
import { RecordBook } from "@/components/account-nav/BookFrame";
import { atCenter } from "@/lib/centers/row";
import { openBlocks, photoStoryFor, waitingPhotos } from "@/lib/photos/story/server";
import { storyLocaleFor } from "@/lib/welcome/server";
import { LinkNotFound } from "../../../_ui/LinkNotFound";
import { StoryLocale } from "../StoryLocale";
import { PhotoStoryFlow } from "./PhotoStoryFlow";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("ps.title"), robots: { index: false, follow: false } };
}

export default async function PhotoStoryPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ block?: string }> }) {
  const [{ token }, sp] = await Promise.all([params, searchParams]);
  await toFamilyRegion(token, `/record/${token}/photo`);
  const view = await getFamilyByToken(token);
  if (!view || !view.storyteller) return <LinkNotFound token={token} />;
  if (!photoStoryFor(view.family) || (await atCenter(view.family))) notFound();
  // читатель книги не записывает — его место на странице книги
  if (!(await canWriteHere(token, view.family.id))) redirect(`/f/${token}`);
  const st = view.storyteller;
  // #1715 (флаг consent_v3): без согласия на передачу за рубеж рассказ не расшифровать — сначала экран согласия
  if (!(await recordingAllowed(view, st)) || crossBorderBlocks(await crossBorderAsk(view.family))) redirect(`/consent/${token}?next=record`);
  const [waiting, blocks] = await Promise.all([waitingPhotos(view.family.id), openBlocks(view.family)]);
  const ctx = { familyId: view.family.id, labs: view.family.labs ?? null, source: view.family.source };
  return (
    <>
      <ClientFamily id={shortFamilyId(view.family.id)} />
      <RecordBook token={token}>
        <StoryLocale locale={storyLocaleFor(view)}>
          <PhotoStoryFlow
            token={token}
            storytellerId={st.id}
            waiting={waiting}
            blocks={blocks}
            asked={blocks.find((b) => b === sp.block) ?? null}
            fromInterview={Boolean(sp.block)}
            autoSend={flagFor("send_on_done", ctx)}
          />
        </StoryLocale>
      </RecordBook>
    </>
  );
}
