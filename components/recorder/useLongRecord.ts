"use client";
// #677 D: загрузка длинной записи частями. Часть готова (5 минут) — сразу грузим её в Storage и
// сообщаем серверу (POST /api/stories/parts): он расшифровывает её, пока рассказ идёт. Телефон сел или вкладку
// закрыли — эти минуты уже на сервере, а на телефоне остаётся черновик. После «Отправить» грузится только последняя
// часть (и те, что не дошли из-за связи). Чат 2C-7: флага long_record нет — так у всех.
import { useCallback, useMemo, useRef } from "react";
import { recorderLimits, type RecorderLimits } from "./long";
import { useT } from "@/lib/i18n/client";
import { uploadAudio, uploadBlob } from "./upload";
import { usePostJson } from "./usePostJson";
import { uploadOnce } from "./uploaded";
import type { RecorderOptions, Take } from "./useRecorder";

export interface UploadedTake {
  /** Путь записи (первой части) в bucket audio */
  path: string;
  /** Части длинной записи для POST /api/stories; у обычной записи — нет */
  parts?: { path: string; durationSec: number }[];
}

export function useLongRecord({ token, storytellerId, draftKey }: { token: string; storytellerId: string; draftKey?: string }) {
  const { t } = useT();
  const postJson = usePostJson();
  // загрузки частей по их файлу: дубль сбросили («Записать заново») — записи сами уходят вместе с файлами
  const early = useRef(new WeakMap<Blob, Promise<string>>());

  const onPart = useCallback<NonNullable<RecorderOptions["onPart"]>>(
    (part, index) => {
      const sent = uploadBlob({ token, storytellerId, kind: "story", blob: part.blob, mime: part.mime, t }).then(async (path) => {
        // расшифровка «по приходе» — помощь, а не условие: не дошло — сервер расшифрует часть вместе с остальными
        await postJson("/api/stories/parts", token, { storytellerId, path, durationSec: part.durationSec, index }).catch(() => undefined);
        return path;
      });
      sent.catch(() => undefined); // нет связи — догрузим при отправке
      early.current.set(part.blob, sent);
    },
    [storytellerId, token, t, postJson],
  );

  /** Отправка дубля: ждём последнюю часть (остальные уже на сервере); обычная запись — как раньше. */
  const sendAll = useCallback(
    async (take: Take, onProgress?: (p: number) => void): Promise<UploadedTake> => {
      const parts = take.parts;
      if (!parts || parts.length < 2) return { path: await uploadAudio({ token, storytellerId, kind: "story", take, t, onProgress }) };
      const last = parts.length - 1;
      const paths = await Promise.all(
        parts.map((part, i) => {
          const fresh = () => uploadBlob({ token, storytellerId, kind: "story", blob: part.blob, mime: part.mime, t, onProgress: i === last ? onProgress : undefined });
          const sent = early.current.get(part.blob);
          return sent ? sent.catch(fresh) : fresh();
        }),
      );
      onProgress?.(1);
      return { path: paths[0]!, parts: parts.map((p, i) => ({ path: paths[i]!, durationSec: p.durationSec })) };
    },
    [storytellerId, token, t],
  );
  // #816: повтор после потерянного ответа — тот же путь: по нему сервер узнаёт уже созданный рассказ
  const upload = useCallback((take: Take, onProgress?: (p: number) => void): Promise<UploadedTake> => uploadOnce(take, draftKey, () => sendAll(take, onProgress)), [draftKey, sendAll]);

  /** Свойства для <Recorder>: 20 минут частями по 5 и `onPart`. */
  const recorder = useMemo<Partial<RecorderLimits> & { onPart?: RecorderOptions["onPart"] }>(() => ({ ...recorderLimits(true), onPart }), [onPart]);

  return { recorder, upload };
}
