"use client";
// Ф1 (#2166, флаг book_photos_v1): фото главы — добавить, заменить, убрать, подписать. Одно фото печатается; добавили второе — семья выбирает,
// какое напечатать. Читатель книги (без права правки) видит снимок и подпись без кнопок.
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { BOOK_V3 } from "@/components/book/v3/classes";
import { useT } from "@/lib/i18n/client";
import { canAddPhoto, type PhotoView } from "@/lib/photos/rules";
import { AddPhoto } from "./AddPhoto";
import { photoCall } from "./api";
import { CaptionEditor } from "./CaptionEditor";
import { PhotoImage } from "./PhotoImage";

export interface PhotoBlockProps {
  token: string;
  slot: string;
  photos: PhotoView[];
  canEdit: boolean;
  /** Название главы — для подписи снимка читалке экрана */
  chapter: string;
  /** Заголовок карточки; на «Фото книги» — название главы */
  title?: string;
}

export function PhotoBlock({ token, slot, photos, canEdit, chapter, title }: PhotoBlockProps) {
  const { t } = useT();
  const router = useRouter();
  const [refreshing, start] = useTransition();
  const [editing, setEditing] = useState<string | null>(null);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const busy = working || refreshing;
  const refresh = () => start(() => router.refresh());
  const choosing = photos.length > 1;

  const act = async (id: string, init: RequestInit) => {
    setWorking(true);
    setError(null);
    const a = await photoCall(token, `/${id}`, init);
    setWorking(false);
    if (!a.ok) setError(a.message ?? t("ph.err.generic"));
    refresh();
  };
  const remove = (id: string) => {
    if (window.confirm(t("ph.removeAsk"))) void act(id, { method: "DELETE" });
  };

  return (
    <section aria-label={title ?? t("ph.title")} data-testid="photo-block" data-slot={slot} data-count={photos.length} className={BOOK_V3.card}>
      <h2 className={BOOK_V3.h3}>{title ?? t("ph.title")}</h2>
      {choosing && canEdit ? (
        <div>
          <p className="text-body-v3 font-semibold text-walnut">{t("ph.choose")}</p>
          <p className={BOOK_V3.hint}>{t("ph.chooseLead")}</p>
        </div>
      ) : null}

      {photos.map((p) => (
        <figure key={p.id} data-testid="photo" data-print={p.inPrint} className="flex flex-col gap-3 not-first-of-type:border-t not-first-of-type:border-line not-first-of-type:pt-5">
          <PhotoImage token={token} id={p.id} width={p.width} height={p.height} alt={p.caption ?? t("ph.alt", { chapter })} />
          {p.caption && editing !== p.id ? (
            <figcaption data-testid="photo-caption" className="flex flex-col gap-1 text-center wrap-anywhere">
              <span lang={p.captionLang ?? undefined} className="font-display text-xl text-walnut italic">
                {p.caption}
              </span>
              {Object.entries(p.captions).map(([lang, text]) => (
                <span key={lang} lang={lang} className="font-display text-lg text-jade">
                  {text}
                </span>
              ))}
            </figcaption>
          ) : null}
          {canEdit ? (
            <>
              {choosing && p.inPrint ? <p className="text-body-v3 font-semibold text-jade">{t("ph.inPrint")}</p> : null}
              {p.low ? (
                <p data-testid="photo-low" className={BOOK_V3.inset}>
                  {t("ph.low")}
                </p>
              ) : null}
              {editing === p.id ? (
                <CaptionEditor
                  token={token}
                  id={p.id}
                  caption={p.caption}
                  onDone={(saved) => {
                    setEditing(null);
                    if (saved) refresh();
                  }}
                />
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {choosing && !p.inPrint ? (
                    <button type="button" disabled={busy} onClick={() => void act(p.id, { method: "PATCH", body: JSON.stringify({ print: true }) })} data-testid="photo-print" className={`${BOOK_V3.primary} sm:col-span-2`}>
                      {t("ph.print")}
                    </button>
                  ) : null}
                  <button type="button" disabled={busy || editing !== null} onClick={() => setEditing(p.id)} data-testid="photo-caption-open" className={BOOK_V3.secondary}>
                    {t(p.caption ? "ph.caption.edit" : "ph.caption.add")}
                  </button>
                  <button type="button" disabled={busy} onClick={() => remove(p.id)} data-testid="photo-remove" className={BOOK_V3.secondary}>
                    {t("ph.remove")}
                  </button>
                </div>
              )}
            </>
          ) : null}
        </figure>
      ))}

      {canEdit ? (
        <>
          {photos.length === 0 ? <p className={BOOK_V3.soft}>{t("ph.lead")}</p> : null}
          {error ? (
            <p role="alert" className="text-body-v3 text-danger">
              {error}
            </p>
          ) : null}
          {canAddPhoto(photos) ? (
            <AddPhoto token={token} slot={slot} label={t(photos.length ? "ph.another" : "ph.add")} primary={photos.length === 0} onDone={refresh} />
          ) : (
            <p className={BOOK_V3.hint}>{t("ph.two")}</p>
          )}
        </>
      ) : photos.length === 0 ? (
        <p className={BOOK_V3.hint}>{t("ph.book.none")}</p>
      ) : null}
    </section>
  );
}
