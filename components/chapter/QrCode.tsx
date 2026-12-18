import { qrSvg, qrSvgFile } from "@/lib/book/qr";
import { LANG_UI, secondLang } from "@/lib/pipeline/langs";
import { DEFAULT_BOOK_LANGS, type BookLang } from "@/lib/types";
import { listenT } from "@/components/ui/v3/ListenParts";

// QR на страницу голоса. SVG с currentColor на светлом фоне; «Скачать для слайда» — чёрно-белый SVG 1024 px.
// #294: вторая строка — на втором языке книги (RU + KR — корейская, как было); казахской пока нет (#295), только RU — нет.
export async function QrCode({ url, fileName = "qr-golos.svg", langs }: { url: string; fileName?: string; langs?: readonly BookLang[] }) {
  const second = secondLang(langs ?? DEFAULT_BOOK_LANGS);
  // Л8b (A-08, #1401): подписи — на основном языке книги (у книги с русским первым — как раньше)
  const t = listenT(langs?.[0] ?? "ru");
  const line = second ? LANG_UI[second].qr : null;
  const [svg, file] = await Promise.all([qrSvg(url), qrSvgFile(url)]);
  const href = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(file)}`;
  return (
    // #415: компактно — QR и подпись в одну строку и на телефоне (390 px)
    <section className="flex flex-row items-center gap-4 rounded-card border border-line bg-paper p-4 text-left">
      <div className="w-24 shrink-0 rounded-card bg-paper p-1 text-ink sm:w-32 [&_svg]:block [&_svg]:h-auto [&_svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} />
      <div className="flex min-w-0 flex-col gap-1">
        <p className="font-serif text-lg leading-snug">{t("qr.lead")}</p>
        {line && (
          <p className="text-sm text-ink-soft" lang={second ?? undefined}>
            {line}
          </p>
        )}
        <div className="flex flex-wrap gap-x-4">
          <a href={url} className="inline-flex min-h-12 items-center text-seal underline underline-offset-4">
            {t("qr.open")}
          </a>
          <a href={href} download={fileName} className="inline-flex min-h-12 items-center text-ink-soft underline underline-offset-4">
            {t("qr.download")}
          </a>
        </div>
      </div>
    </section>
  );
}
