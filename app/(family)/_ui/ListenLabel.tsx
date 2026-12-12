"use client";
// #572 (флаг question_voice): подпись кнопки озвучки вопроса. Пока хороший голос готовится (живой синтез уточнения,
// скачивание файла) — «Вопрос · голос готовится» с мигающей точкой, чтобы рассказчик не думал, что всё сломалось.
import { useT } from "@/lib/i18n/client";
import type { SpeechState } from "./speak";

export function ListenLabel({ speech, text, blocked, idle }: { speech: SpeechState; text: string | null; blocked: string; idle: string }) {
  const { t } = useT();
  if (text && speech.text === text && speech.status === "blocked") return <>{blocked}</>;
  if (text && speech.text === text && speech.status === "preparing") {
    return (
      <span className="inline-flex items-center gap-2" aria-live="polite">
        <span aria-hidden className="inline-block size-2 animate-pulse rounded-full bg-seal" />
        {t("record.question")} <span className="text-sm text-muted">{t("record.voicePreparing")}</span>
      </span>
    );
  }
  return <>{idle}</>;
}
