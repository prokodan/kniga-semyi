"use client";
// А6-1: вернуться туда, откуда увели (путь — во фрагменте адреса, только свой сайт), — сама через минуту или кнопкой.
import { useEffect } from "react";
import { Button, MAIN } from "@/components/ui";
import { useT } from "@/lib/i18n/client";

/** Путь назад из фрагмента: только относительный путь своего сайта (не «//чужой.хост»). */
export function backPath(hash: string): string {
  let p = "/";
  try {
    p = decodeURIComponent(hash.replace(/^#/, ""));
  } catch {
    return "/";
  }
  // #1942: браузер молча выбрасывает из адреса табуляцию и переводы строки — путь с ними проверяем не тот, по которому уйдём
  if (/[\x00-\x1f\x7f]/.test(p)) return "/";
  return p.startsWith("/") && !p.startsWith("//") && !p.includes("\\") ? p : "/";
}

const goBack = () => window.location.replace(backPath(window.location.hash));

export function MovingReturn() {
  const { t } = useT();
  useEffect(() => {
    const timer = setTimeout(goBack, 60_000);
    return () => clearTimeout(timer);
  }, []);
  return (
    <Button variant="primary" size="lg" className={MAIN} onClick={goBack}>
      {t("acc.moving.again")}
    </Button>
  );
}
