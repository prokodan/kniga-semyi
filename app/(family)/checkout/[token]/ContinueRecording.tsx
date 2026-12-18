"use client";
// #556 (флаг question_voice): «Продолжить запись» после оплаты из интервью. Нажатие — жест: в его обработчике
// разблокируем звук (iPhone Safari без жеста не играет), а переход на /record — клиентский (Link, документ тот же), так
// что первый вопрос звучит сам. Без флага — обычная ссылка, голос браузера как был.
import Link from "next/link";
import { primeVoice } from "../../_ui/speak";
import { useT } from "@/lib/i18n/client";

export function ContinueRecording({ href, voice, className }: { href: string; voice: boolean; className: string }) {
  const { t } = useT();
  return (
    <Link href={href} className={className} onClick={voice ? () => primeVoice() : undefined}>
      {t("record.continue")}
    </Link>
  );
}
