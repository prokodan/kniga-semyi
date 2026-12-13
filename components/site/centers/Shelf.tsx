// Д2c (флаг design_v3): декоративная полка первого экрана — корешки цветами бренда, две книги выдвигаются. Без цифр.
import { Card } from "@/components/ui/v3";
import styles from "./centers.module.css";

const SPINES = [
  "h-[82%] bg-seal",
  `h-[70%] bg-jade ${styles.pull}`,
  "h-[90%] bg-line",
  "h-[76%] bg-copper",
  `h-[86%] bg-gold ${styles.pullLater}`,
  "h-[72%] border border-ink-soft bg-walnut-deep",
  "h-[94%] bg-seal-dark",
  "h-[80%] bg-linen",
] as const;

export function Shelf({ label, caption }: { label: string; caption: string }) {
  return (
    <Card as="figure" tone="dark" pad="none" data-testid="center-shelf" className="flex flex-col p-5 shadow-2xl sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-x-4 text-sm text-on-dark-muted">
        <span>{label}</span>
        <span>архив с согласия семей</span>
      </div>
      <div aria-hidden="true" className="mt-10 flex h-48 items-end gap-2 border-b-10 border-ink-soft px-1">
        {SPINES.map((cls) => (
          <span key={cls} className={`flex-1 rounded-t-sm ${cls}`} />
        ))}
      </div>
      <figcaption className="mt-6 font-display text-2xl leading-snug sm:text-3xl">{caption}</figcaption>
    </Card>
  );
}
