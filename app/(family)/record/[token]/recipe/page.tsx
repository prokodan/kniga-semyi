// Д8b (#1263, флаг family_recipe_v2): /record/<токен>/recipe — блок «Рецепт семьи»: 3–4 вопроса голосом о блюде семьи
// (блюдо и кто готовил, что нужно, как готовили, когда), уточнение — только по недостающему, отказ — как везде, до трёх
// рецептов. Карточку раскладывает ИИ словами рассказчика (lib/book/level/recipe-extract.ts); в книге — раздел
// «Рецепты нашей семьи» после «Наказа внукам». Права — как у записи: ссылка с правом записи и согласие рассказчика.
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getT } from "@/lib/i18n/server";
import { canWriteHere } from "@/lib/authz/server";
import { crossBorderAsk, crossBorderBlocks, recordingAllowed } from "@/lib/consent";
import { getFamilyByToken } from "@/lib/db/access";
import { familyShowLangs } from "@/lib/pipeline/book-langs";
import { flagFor } from "@/lib/source-flag";
import { designV3For } from "@/lib/flags/preview";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { shortFamilyId } from "@/lib/observability/scrub";
import { ClientFamily } from "@/app/_ui/ClientFamily";
import { RecordBook } from "@/components/account-nav/BookFrame";
import { LinkNotFound } from "../../../_ui/LinkNotFound";
import { RecipeFlow } from "./RecipeFlow";
import { kkRecipeVoice, tellsInKkOnly } from "@/lib/voice/kk";
import { recipeVoiceIn, recordAskLang } from "@/lib/voice/lang-voice";
import { isRecipeAskLang } from "@/lib/interview/recipe-lang";
import { atCenter } from "@/lib/centers/row";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("rcp.meta"), robots: { index: false, follow: false } };
}

export default async function RecipePage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ start?: string }> }) {
  const [{ token }, sp] = await Promise.all([params, searchParams]);
  await toFamilyRegion(token, `/record/${token}/recipe`);
  const view = await getFamilyByToken(token);
  if (!view || !view.storyteller) return <LinkNotFound token={token} />;
  const ctx = { familyId: view.family.id, labs: view.family.labs ?? null, source: view.family.source };
  if (!flagFor("family_recipe_v2", ctx) || (await atCenter(view.family))) notFound();
  // читатель книги не записывает — его место на странице книги
  if (!(await canWriteHere(token, view.family.id))) redirect(`/f/${token}`);
  const st = view.storyteller;
  // #1715 (флаг consent_v3): книга хранится в Казахстане — без согласия на передачу за рубеж рассказ не расшифровать, сначала экран согласия
  if (!(await recordingAllowed(view, st)) || crossBorderBlocks(await crossBorderAsk(view.family))) redirect(`/consent/${token}?next=record`);
  const v3 = await designV3For(view.family);
  const showKk = flagFor("spoken_kk", ctx) && (st.spoken_langs ?? []).includes("kk");
  // Л4c (#1352): рассказ по-корейски (корё мар целиком, interview_lang_full) — корейские клипы «Рецепта семьи» (ko:recipe-…)
  const askLang = recordAskLang(st.spoken_langs, (f) => flagFor(f, ctx));
  const askKo = askLang === "ko";
  // Л5a (#1362): рассказ по-английски / по-украински (ТР4 #1544 — и по-турецки) — блок на этом языке (тексты Л4b / ТР2, клипы en:recipe-… / uk:recipe-… / tr:recipe-…)
  const nativeAsk = isRecipeAskLang(askLang) ? askLang : null;
  const kkVoice =
    showKk && tellsInKkOnly(st.spoken_langs)
      ? await kkRecipeVoice().catch(() => undefined)
      : askKo
        ? await recipeVoiceIn("ko").catch(() => undefined)
        : undefined;
  return (
    <>
      <ClientFamily id={shortFamilyId(view.family.id)} />
      <RecordBook token={token}>
        <RecipeFlow
          token={token}
          storyteller={{ id: st.id, name: st.name }}
          v3={v3}
          showKo={familyShowLangs(view.family).includes("ko")}
          showKk={showKk}
          {...(kkVoice ? { kkVoice } : {})}
          {...(nativeAsk ? { askLang: nativeAsk } : {})}
          {...(askKo ? { headKo: true } : {})}
          autoStart={sp.start === "1"}
          autoSend={flagFor("send_on_done", ctx)}
        />
      </RecordBook>
    </>
  );
}
