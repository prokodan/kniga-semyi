"use client";
// Ц4: «Выйти» внизу «Показа» и «Чтения» и экран без книг (нет сети или показывать пока нечего).
import styles from "@/components/kiosk/KioskV3.module.css";
import { useKiosk } from "@/components/kiosk/KioskContext";
import { useT } from "@/lib/i18n/client";
import { CenterMark, MadeWith } from "./parts";

export function ExitLink({ className = "absolute bottom-3 left-1/2 -translate-x-1/2" }: { className?: string }) {
  const { t } = useT();
  return (
    <a
      href="/kiosk/code"
      data-testid="kiosk-mode-exit"
      onPointerDown={(e) => e.stopPropagation()}
      className={`${className} inline-flex min-h-16 min-w-16 items-center justify-center rounded-button px-6 text-elder text-on-dark-muted underline-offset-4 hover:underline`}
    >
      {t("ki.exit")}
    </a>
  );
}

export function NoBooks({ text }: { text: string | null }) {
  const { greeting } = useKiosk();
  const { t } = useT();
  return (
    <main className="fixed inset-0 flex flex-col items-center justify-center gap-10 bg-walnut-deep px-8 pb-24 text-center" data-testid="kiosk-no-books">
      <div aria-hidden className={styles.idleGlow} />
      <div className={styles.float}>
        <CenterMark size="xl" />
      </div>
      <p className="relative text-kiosk text-on-dark">{text ?? greeting ?? t("ki.home.hello")}</p>
      <div className="relative">
        <MadeWith />
      </div>
      <ExitLink />
    </main>
  );
}
