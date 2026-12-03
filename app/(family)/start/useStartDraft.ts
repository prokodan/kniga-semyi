"use client";
// #768: черновик /start — общий для StartForm и StartFormV2. Восстановление — после монтирования (на сервере
// sessionStorage нет, иначе разъедется гидратация); сохранение — после того, как React применил изменение.
import { useCallback, useEffect, useRef } from "react";
import { blobToDataUrl, clearDrafts, dataUrlToBlob, draftKey, loadDraft, loadPhoto, readForm, saveDraft, savePhoto, type StartDraft } from "./draft";

export function useStartDraft({
  kind,
  formRef,
  onRestore,
  extra,
}: {
  kind: "v1" | "v2";
  formRef: React.RefObject<HTMLFormElement | null>;
  onRestore: (d: StartDraft, photo: Blob | null) => void;
  /** то, чего нет в DOM формы (v2: правила ли семья название) */
  extra?: () => Partial<Pick<StartDraft, "titleTouched">>;
}) {
  const keyRef = useRef<string | null>(null);
  const live = useRef({ onRestore, extra });
  useEffect(() => {
    live.current = { onRestore, extra };
  });

  useEffect(() => {
    const key = draftKey(kind, window.location.search);
    keyRef.current = key;
    const d = loadDraft(key);
    if (!d) return;
    let photo: Blob | null = null;
    const p = loadPhoto(key);
    if (p) {
      try {
        photo = dataUrlToBlob(p);
      } catch {
        photo = null;
      }
    }
    live.current.onRestore(d, photo);
  }, [kind]);

  /** Вызывать на каждое изменение формы: снимок берём, когда React уже применил новое состояние. */
  const save = useCallback(() => {
    setTimeout(() => {
      const key = keyRef.current;
      const form = formRef.current;
      if (!key || !form) return;
      saveDraft(key, { ...readForm(form), ...live.current.extra?.() });
    }, 0);
  }, [formRef]);

  const keepPhoto = useCallback((blob: Blob | null) => {
    const key = keyRef.current;
    if (!key) return;
    if (!blob) return savePhoto(key, null);
    blobToDataUrl(blob).then(
      (url) => savePhoto(key, url),
      () => savePhoto(key, null),
    );
  }, []);

  return { save, keepPhoto, clear: clearDrafts };
}
