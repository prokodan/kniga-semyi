// Д4a (флаг design_v3): строка бренда киоска v3 — memoroots на тёмном (макет source/Kiosk.html) и раздел после точки.
// Только при флаге: без него на киоске прежний заголовок страницы.
import Image from "next/image";
import styles from "./KioskV3.module.css";

/** Знак memoroots светлый: 4809 × 924 (public/brand/memoroots-wordmark-light.svg). */
export function KioskBrandV3({ sub }: { sub: string }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1" data-kiosk-brand>
      <Image src="/brand/memoroots-wordmark-light.svg" alt="memoroots" width={4809} height={924} unoptimized priority className="h-auto w-40 sm:w-44" />
      <span className="text-elder text-on-dark-muted">· {sub}</span>
    </div>
  );
}

/** Тёплое свечение сверху экрана — декор (aria-hidden), под содержимым. */
export function KioskGlowV3() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className={styles.glow} />
    </div>
  );
}
