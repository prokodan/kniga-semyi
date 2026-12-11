"use client";
// А6-1: вернуться туда, откуда увели (путь — во фрагменте адреса, только свой сайт), — сама через минуту или кнопкой.
import { useEffect } from "react";
import { Button, MAIN } from "@/components/ui";

/** Путь назад из фрагмента: только относительный путь своего сайта (не «//чужой.хост»). */
export function backPath(hash: string): string {
  let p = "/";
  try {
    p = decodeURIComponent(hash.replace(/^#/, ""));
  } catch {
    return "/";
  }
  return p.startsWith("/") && !p.startsWith("//") && !p.includes("\\") ? p : "/";
}

const goBack = () => window.location.replace(backPath(window.location.hash));

export function MovingReturn() {
  useEffect(() => {
    const t = setTimeout(goBack, 60_000);
    return () => clearTimeout(t);
  }, []);
  return (
    <Button variant="primary" size="lg" className={MAIN} onClick={goBack}>
      Проверить ещё раз
    </Button>
  );
}
