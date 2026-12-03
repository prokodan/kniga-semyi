"use client";
// #677 D (флаг long_record): загрузка длинной записи частями. Часть готова (5 минут) — сразу грузим её в Storage и
// сообщаем серверу (POST /api/stories/parts): он расшифровывает её, пока рассказ идёт. Телефон сел или вкладку
// закрыли — эти минуты уже на сервере, а на телефоне остаётся черновик. После «Отправить» грузится только последняя
// часть (и те, что не дошли из-за связи). Флаг выключен — запись одним файлом и обычная загрузка, как раньше.
import { useCallback, useMemo, useRef } from "react";
import { recorderLimits, type RecorderLimits } from "./long";
import { postJson, uploadAudio, uploadBlob } from "./upload";
import type { RecorderOptions, Take } from "./useRecorder";

export interface UploadedTake {
  /** Путь записи (первой части) в bucket audio */
  path: string;
  /** Части длинной записи для POST /api/stories; у обычной записи — нет */
  parts?: { path: string; durationSec: number }[];
}

export function useLongRecord({ enabled, token, storytellerId }: { enabled: boolean; token: string; storytellerId: string }) {
  // загрузки частей по их файлу: дубль сбросили («Записать заново») — записи сами уходят вместе с файлами
  const early = useRef(new WeakMap<Blob, Promise<string>>());

  const onPart = useCallback<NonNullable<RecorderOptions["onPart"]>>(
    (part, index) => {
      const sent = uploadBlob({ token, storytellerId, kind: "story", blob: part.blob, mime: part.mime }).then(async (path) => {
        // расшифровка «по приходе» — помощь, а не условие: не дошло — сервер расшифрует часть вместе с остальными
        await postJson("/api/stories/parts", token, { storytellerId, path, durationSec: part.durationSec, index }).catch(() => undefined);
        return path;
      });
      sent.catch(() => undefined); // нет связи — догрузим при отправке
      early.current.set(part.blob, sent);
    },
    [storytellerId, token],
  );

  /** Отправка дубля: ждём последнюю часть (остальные уже на сервере); обычная запись — как раньше. */
  const upload = useCallback(
    async (take: Take, onProgress?: (p: number) => void): Promise<UploadedTake> => {
      const parts = take.parts;
      if (!parts || parts.length < 2) return { path: await uploadAudio({ token, storytellerId, kind: "story", take, onProgress }) };
      const last = parts.length - 1;
      const paths = await Promise.all(
        parts.map((part, i) => {
          const fresh = () => uploadBlob({ token, storytellerId, kind: "story", blob: part.blob, mime: part.mime, onProgress: i === last ? onProgress : undefined });
          const sent = early.current.get(part.blob);
          return sent ? sent.catch(fresh) : fresh();
        }),
      );
      onProgress?.(1);
      return { path: paths[0]!, parts: parts.map((p, i) => ({ path: paths[i]!, durationSec: p.durationSec })) };
    },
    [storytellerId, token],
  );

  /** Свойства для <Recorder>: с флагом — 20 минут частями по 5 и `onPart`; без — пусто (5:00, один файл). */
  const recorder = useMemo<Partial<RecorderLimits> & { onPart?: RecorderOptions["onPart"] }>(
    () => (enabled ? { ...recorderLimits(true), onPart } : {}),
    [enabled, onPart],
  );

  return { recorder, upload };
}
