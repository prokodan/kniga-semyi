"use client";
// #414 п. 1–2: фото рассказчика на странице семьи. С флагом family_tree — то же фото, что у человека на древе (добавили
// на древе — видно и здесь), а фото / заглушка нажимаются: тот же выбор фото, что на листе древа. Без флага — как было.
import { useT } from "@/lib/i18n/client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { storytellerPhotoAction } from "./tree/actions";
import { squarePhoto } from "@/components/book/squarePhoto";

export function StorytellerPhoto({ token, name, photo, editable }: { token: string; name: string; photo: string | null; editable: boolean }) {
  const { t } = useT();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const img = photo ? (
    // eslint-disable-next-line @next/next/no-img-element -- подписанная ссылка Storage на час
    <img src={photo} alt={name} className="size-20 rounded-card object-cover" />
  ) : (
    // Д5b (флаг design_v3): заглушка как в главе v3 — плашка на льне с рамкой, буква печатью (на бумаге её было не видно)
    <div
      aria-hidden
      className="flex size-20 items-center justify-center rounded-card bg-paper font-serif text-3xl text-muted in-data-[design=v3]:border in-data-[design=v3]:border-line in-data-[design=v3]:bg-linen in-data-[design=v3]:text-seal"
    >
      {name.slice(0, 1)}
    </div>
  );
  if (!editable) return img;

  async function onFile(file: File) {
    setBusy(true);
    setNote(null);
    try {
      let blob: Blob;
      try {
        blob = await squarePhoto(file);
      } catch {
        setNote(t("photo.err.open"));
        return;
      }
      const fd = new FormData();
      fd.set("photo", blob, "photo.jpg");
      const r = await storytellerPhotoAction(token, fd);
      if (r.ok) router.refresh();
      else setNote(r.message);
    } catch {
      setNote(t("photo.err.net"));
    } finally {
      setBusy(false);
    }
  }

  /**
   * Выбор фото — временным <input type="file">, созданным по нажатию (iOS Safari открывает выбор из обработчика нажатия):
   * постоянного поля файла на странице семьи нет — его не спутать с полем файла на соседних шагах (согласие).
   */
  function choose() {
    if (busy) return;
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.addEventListener("change", () => {
      const f = input.files?.[0];
      if (f) void onFile(f);
    });
    input.click();
  }

  return (
    <div className="flex shrink-0 flex-col items-center gap-1">
      <button
        type="button"
        onClick={choose}
        disabled={busy}
        className={`relative block rounded-card ${busy ? "opacity-50" : ""}`}
        aria-label={photo ? t("photo.change") : t("photo.add")}
      >
        {img}
        <span aria-hidden className="absolute -right-1 -bottom-1 flex size-8 items-center justify-center rounded-full border border-line bg-paper text-base shadow-card">
          📷
        </span>
      </button>
      {busy && <span className="text-xs text-muted">{t("photo.saving")}</span>}
      {note && <span className="max-w-24 text-center text-xs text-danger">{note}</span>}
    </div>
  );
}
