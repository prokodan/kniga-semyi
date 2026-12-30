"use client";
// #2010: волна голоса, цитаты и сцена главной идут, только пока их часть страницы на экране. Без JS идут всегда, как раньше.
import { useEffect } from "react";

export function PauseOffscreen() {
  useEffect(() => {
    const parts = document.querySelectorAll<HTMLElement>("[data-motion-area]");
    const io = new IntersectionObserver((seen) => {
      for (const e of seen) (e.target as HTMLElement).dataset.motionArea = e.isIntersecting ? "on" : "off";
    });
    parts.forEach((p) => io.observe(p));
    return () => io.disconnect();
  }, []);
  return null;
}
