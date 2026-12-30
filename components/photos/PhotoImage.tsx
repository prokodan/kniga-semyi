"use client";
// Ф1 (#2166): фото семьи на экране. Файл зашифрован и отдаётся только через сервер по ключу семьи в заголовке — адреса с токеном в <img> нет,
// поэтому снимок забирает fetch, а показывает временная ссылка этой вкладки.
import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n/client";

export function PhotoImage({ token, id, width, height, alt }: { token: string; id: string; width: number; height: number; alt: string }) {
  const { t } = useT();
  const [src, setSrc] = useState<string | null>(null);
  const [broken, setBroken] = useState(false);

  useEffect(() => {
    const stop = new AbortController();
    let url: string | null = null;
    fetch(`/api/photos/${id}?v=screen`, { headers: { "x-family-token": token }, cache: "no-store", signal: stop.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status));
        const blob = await res.blob();
        if (stop.signal.aborted) return;
        url = URL.createObjectURL(blob);
        setSrc(url);
      })
      .catch(() => {
        if (!stop.signal.aborted) setBroken(true);
      });
    return () => {
      stop.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [id, token]);

  if (broken) return <p className="rounded-card-v3 bg-linen p-5 text-body-v3 text-ink-soft">{t("ph.broken")}</p>;
  // место под снимок держим сразу: текст главы не прыгает, пока фото открывается
  return (
    <div className="mx-auto w-full overflow-hidden rounded-card-v3 bg-linen" style={{ aspectRatio: `${width} / ${height}`, maxWidth: `min(100%, calc(70vh * ${(width / height).toFixed(4)}))` }}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- временная ссылка вкладки (blob:), next/image её не оптимизирует
        <img src={src} alt={alt} width={width} height={height} data-testid="photo-image" className="size-full object-contain" />
      ) : null}
    </div>
  );
}
