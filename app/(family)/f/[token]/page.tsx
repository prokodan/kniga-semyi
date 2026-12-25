import type { Metadata } from "next";
import { getT } from "@/lib/i18n/server";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { requestOrigin } from "@/lib/book/chapter";
import { needsConsentScreen } from "@/lib/consent";
import { canWriteHere } from "@/lib/authz/server";
import { getFamilyByToken } from "@/lib/db/access";
import { healFamily } from "@/lib/pipeline/heal";
import { prepareWelcomeVoice, welcomeState } from "@/lib/welcome/server";
import { OwnerBanner } from "@/app/account/_ui/OwnerBanner";
import { AccessQuestion } from "@/app/account/center-access/AccessQuestion";
import { ReportProblem, TestBanner } from "@/components/feedback/ReportProblem";
import { LinkNotFound } from "../../_ui/LinkNotFound";
import { BookHubPage } from "./BookHubPage";
import { BookShellV3 } from "@/components/book/v3/BookShellV3";
import { AccountNav } from "@/components/account-nav/AccountNav";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { designV3For } from "@/lib/flags/preview";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("book.meta.title"), robots: { index: false, follow: false } };
}

// Главная семьи по ссылке /f/<token> — хаб книжного модуля (U1, #770). Чат 2C-7 (#922): прежней страницы без хаба
// (главы-разделы сплошным текстом, блок «Решения» на странице) больше нет — у всех хаб, глава — своей страницей.
export default async function FamilyPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ new?: string; access?: string; paid?: string }> }) {
  const { token } = await params;
  await toFamilyRegion(token, `/f/${token}`); // А2г-2: семья другого региона — 307 на его хост (REGION_HOSTS)
  const { new: isNew, access, paid } = await searchParams;
  const view = await getFamilyByToken(token);
  if (!view) return <LinkNotFound token={token} />;
  // П3 (№ 9): согласие, право писать и вид страницы друг от друга не зависят — спрашиваем вместе
  const [needsConsent, canWrite, v3] = await Promise.all([needsConsentScreen(view), canWriteHere(token, view.family.id), designV3For(view.family)]);
  // #577: семья без согласия (создана админкой / кабинетом АКНЦ / до галочки) — сначала запасной экран
  if (needsConsent) redirect(`/consent/${token}`);

  // #166: открыли страницу семьи — подтолкнуть главы, которые стоят на шаге (после ответа страницы, в after())
  healFamily(await requestOrigin(), token);

  // Чат G3 (#840): впереди приветствие рассказчика — синтез его голоса фоном уже сейчас (к нажатию «Записать первый
  // рассказ» звук готов), а ссылка разблокирует звук в жесте.
  // Т10 (#1099, флаг accounts_v1): читатель — книга без записи, правок, покупок и приглашений
  const readOnly = !canWrite;
  const welcome = !readOnly && Boolean(view.storyteller) && welcomeState(view).show;
  if (welcome) after(() => prepareWelcomeVoice(view).catch(() => undefined));

  // S1б (флаг accounts_v1): «Сохраните книгу в аккаунт» / «У книги появился владелец»; без флага — null
  // Л3 (#1185): баннер «Тестовый запуск» (флаг test_banner) и «Сообщить о проблеме» внизу (флаг accounts_v1); выключены — null
  // Д3b (флаг design_v3, v3): каркас v3 (шапка семьи) и вид хаба v3; баннеры, «Сообщить о проблеме» и все действия — те же
  // #1897: в виде v3 «Тестовый запуск» и «Сохраните книгу» — под главной кнопкой, чтобы она была на первом экране; «Кому доступна
  // книга» (вопрос центра, ждёт ответа семьи) остаётся сверху. Прежний вид — порядок как был.
  const notices = (
    <>
      <TestBanner familyId={view.family.id} labs={view.family.labs} />
      <OwnerBanner familyId={view.family.id} token={token} />
    </>
  );
  const page = (
    <>
      {v3 ? null : notices}
      <AccessQuestion familyId={view.family.id} token={token} note={access} />
      <BookHubPage token={token} family={view} isNew={Boolean(isNew)} justPaid={paid === "1"} welcome={welcome} readOnly={readOnly} v3={v3} notices={v3 ? notices : null} />
      <ReportProblem page="book" token={token} />
    </>
  );
  return v3 ? <BookShellV3 nav={<AccountNav family={view.family} token={token} />}>{page}</BookShellV3> : page;
}
