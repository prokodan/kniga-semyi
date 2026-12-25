"use client";
// #1940: картинка не открылась. Ошибка часто случается ещё до оживления страницы — onError её уже не услышит, поэтому смотрим и на сам <img>.
import { useCallback, useState } from "react";

export function useBroken(): { broken: boolean; img: { ref: (el: HTMLImageElement | null) => void; onError: () => void } } {
  const [broken, setBroken] = useState(false);
  const onError = useCallback(() => setBroken(true), []);
  const ref = useCallback((el: HTMLImageElement | null) => {
    if (el?.complete && el.naturalWidth === 0) setBroken(true);
  }, []);
  return { broken, img: { ref, onError } };
}
