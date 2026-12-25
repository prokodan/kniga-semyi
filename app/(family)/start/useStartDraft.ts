"use client";
// #768: черновик /start — для StartFormV2. Восстановление — после монтирования (на сервере
// sessionStorage нет, иначе разъедется гидратация); сохранение — после того, как React применил изменение.
// #819: там же, после черновика — то, что человек напечатал до гидрации (onEarlyInput): набранное позже черновика.
// #833: и то, что отметил (onEarlyChecks): галочки и переключатели.
import { useCallback, useEffect, useRef } from "react";
import {
  blobToDataUrl,
  checkedBeforeHydration,
  selectedBeforeHydration,
  clearDrafts,
  dataUrlToBlob,
  draftKey,
  loadDraft,
  loadPhoto,
  readForm,
  saveDraft,
  savePhoto,
  typedBeforeHydration,
  type CheckFieldLike,
  type SelectFieldLike,
  type EarlyCheck,
  type StartDraft,
  type TextFieldLike,
} from "./draft";

export function useStartDraft({
  formRef,
  onRestore,
  onEarlyInput,
  onEarlyChecks,
  onReady,
  extra,
}: {
  formRef: React.RefObject<HTMLFormElement | null>;
  onRestore: (d: StartDraft, photo: Blob | null) => void;
  /** #819: текстовые поля, набранные до гидрации (имя → значение) — перенести в состояние формы */
  onEarlyInput?: (fields: Record<string, string>) => void;
  /** #833: галочки и переключатели, отмеченные до гидрации (поле, значение, состояние) — перенести в состояние формы */
  onEarlyChecks?: (checks: EarlyCheck[]) => void;
  /** #2080: форма ожила, набранное и отмеченное до этого уже перенесено */
  onReady?: () => void;
  /** то, чего нет в DOM формы (v2: правила ли семья название; #2076: ключ отправки) */
  extra?: () => Partial<Pick<StartDraft, "titleTouched" | "sent">>;
}) {
  const keyRef = useRef<string | null>(null);
  const live = useRef({ onRestore, onEarlyInput, onEarlyChecks, onReady, extra });
  useEffect(() => {
    live.current = { onRestore, onEarlyInput, onEarlyChecks, onReady, extra };
  });

  useEffect(() => {
    const key = draftKey("v2", window.location.search);
    keyRef.current = key;
    // #819: читаем DOM до любых setState — после ререндера React вернёт в поля серверные значения
    const form = formRef.current;
    // #1063: и выпадающие списки (регион) — тем же приёмом: значение выбрано до гидрации, onChange не звался
    const early = form
      ? { ...typedBeforeHydration(Array.from(form.elements) as unknown as TextFieldLike[]), ...selectedBeforeHydration(Array.from(form.elements) as unknown as SelectFieldLike[]) }
      : {};
    const earlyChecks = form ? checkedBeforeHydration(Array.from(form.elements) as unknown as CheckFieldLike[]) : [];
    const d = loadDraft(key);
    if (d) {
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
    }
    if (Object.keys(early).length > 0) live.current.onEarlyInput?.(early);
    if (earlyChecks.length > 0) live.current.onEarlyChecks?.(earlyChecks);
    live.current.onReady?.();
    if (form) form.dataset.ready = "1"; // e2e: форма ожила (гидрация прошла, набранное до неё перенесено)
  }, [formRef]);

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
