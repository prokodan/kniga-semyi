"use client";
// #572 (флаг question_voice): подпись кнопки озвучки вопроса. Пока хороший голос готовится (живой синтез уточнения,
// скачивание файла) — «Вопрос · голос готовится» с мигающей точкой, чтобы рассказчик не думал, что всё сломалось.
import { useT } from "@/lib/i18n/client";
import type { SpeechState } from "./speak";

export function ListenLabel({ speech, text, blocked, idle, v3 = false }: { speech: SpeechState; text: string | null; blocked: string; idle: string; v3?: boolean }) {
  const { t } = useT();
  if (text && speech.text === text && speech.status === "blocked") return <>{blocked}</>;
  if (text && speech.text === text && speech.status === "preparing") {
    // Д3a (флаг design_v3): на тёмном экране записи — светлая точка без мигания при «уменьшить движение», пояснение 18 px
    if (v3) {
      return (
        <span className="inline-flex items-center gap-2" aria-live="polite">
          <span aria-hidden className="inline-block size-2 rounded-full bg-copper-light motion-safe:animate-pulse" />
          {t("record.question")} <span className="text-on-dark-muted">{t("record.voicePreparing")}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-2" aria-live="polite">
        <span aria-hidden className="inline-block size-2 motion-safe:animate-pulse rounded-full bg-seal" />
        {t("record.question")} <span className="text-sm text-muted">{t("record.voicePreparing")}</span>
      </span>
    );
  }
  return <>{idle}</>;
}
