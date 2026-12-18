// Неверная или обрезанная подпись QR — тёплая 404 без подробностей (не раскрываем, есть ли история).
import { ListenHeading, ListenScreen, ListenEmpty, listenT } from "@/components/ui/v3/ListenParts";
import { ListenPageStyle } from "../_v3/ListenPageStyle";
import { designV3 } from "@/lib/flags/preview";
import { getLocale } from "@/lib/i18n/server";

// Л8b (A-08): книга по неверной подписи неизвестна — языка книги нет. Л11b (#1455): язык — как у сайта (cookie ui_locale →
// Accept-Language, флаг i18n_v1); без флага — ru, как было.
export default async function ListenNotFound() {
  const t = listenT(await getLocale());
  // Д3c (флаг design_v3): тот же тёмный экран, что и у записи
  if (await designV3()) {
    return (
      <ListenScreen tagline="우리 이야기" lang="ko">
        <ListenPageStyle />
        <ListenHeading level="h1" title={t("listen.notFound.title")} />
        <ListenEmpty>{t("listen.notFound.text")}</ListenEmpty>
      </ListenScreen>
    );
  }
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 px-6 text-center">
      <p className="text-xs tracking-[0.25em] text-muted uppercase">
        {t("brand")} · <span lang="ko">우리 이야기</span>
      </p>
      <h1 className="font-serif text-3xl">{t("listen.notFound.title")}</h1>
      <p className="text-elder text-ink-soft">{t("listen.notFound.text")}</p>
    </main>
  );
}
