"use client";
// #414 п. 1–2: фото рассказчика на странице семьи. С флагом family_tree — то же фото, что у человека на древе (добавили
// на древе — видно и здесь), а фото / заглушка нажимаются: тот же выбор фото, что на листе древа. Без флага — как было.
import { useRouter } from "next/navigation";
import { useState } from "react";
import { storytellerPhotoAction } from "./tree/actions";
import { squarePhoto } from "./tree/photo";

export function StorytellerPhoto({ token, name, photo, editable }: { token: string; name: string; photo: string | null; editable: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const img = photo ? (
    // eslint-disable-next-line @next/next/no-img-element -- подписанная ссылка Storage на час
    <img src={photo} alt={name} className="size-20 rounded-card object-cover" />
  ) : (
    <div aria-hidden className="flex size-20 items-center justify-center rounded-card bg-paper font-serif text-3xl text-muted">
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
        setNote("Это фото не открылось. Выберите другое (JPEG или PNG).");
        return;
      }
      const fd = new FormData();
      fd.set("photo", blob, "photo.jpg");
      const r = await storytellerPhotoAction(token, fd);
      if (r.ok) router.refresh();
      else setNote(r.message);
    } catch {
      setNote("Нет связи. Проверьте интернет и попробуйте ещё раз.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex shrink-0 flex-col items-center gap-1">
      <label className={`relative block cursor-pointer ${busy ? "opacity-50" : ""}`} aria-label={photo ? "Другое фото рассказчика" : "Добавить фото рассказчика"}>
        {img}
        <span aria-hidden className="absolute -right-1 -bottom-1 flex size-8 items-center justify-center rounded-full border border-line bg-paper text-base shadow-card">
          📷
        </span>
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          disabled={busy}
          data-testid="storyteller-photo-input"
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (f) void onFile(f);
          }}
        />
      </label>
      {busy && <span className="text-xs text-muted">Сохраняем…</span>}
      {note && <span className="max-w-24 text-center text-xs text-danger">{note}</span>}
    </div>
  );
}
