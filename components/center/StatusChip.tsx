// Ц2 (docs/v3/CENTERS.md §11): статус центра на экране — значок и слово, цвет никогда не один. Единственный компонент, который берёт слова
// ce.status.*: книга, показ, оплата, подарок, старейшина, счёт, печать, обращение, планшет, центр. Что показать, решает lib/centers/status.ts:
//   <StatusChip status={STATUS.book[bookStatus(row, progress)]} t={t} />
import type { StatusIcon, StatusView, Tone } from "@/lib/centers/status";
import type { T } from "@/lib/i18n/translate";

const TONE: Readonly<Record<Tone, string>> = { off: "text-muted", work: "text-gold", ok: "text-jade", bad: "text-danger", info: "text-ink-soft" };

/** Линии 24 × 24: свои, простые, толщина одна на все. */
const ICON: Readonly<Record<StatusIcon, string>> = {
  alert: "M12 4 2.5 20h19L12 4Zm0 6v4m0 3v.01",
  archive: "M3 5h18v4H3zM5 9v10h14V9M10 13h4",
  book: "M12 6c-2-1.5-5-2-8-1.5V19c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.5C17 4 14 4.5 12 6Zm0 0v14.5",
  bookmark: "M6 3h12v18l-6-4.5L6 21z",
  box: "M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  check: "M4 12.5 9.5 18 20 6.5",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 4v5l3.5 2",
  cross: "M6 6l12 12M18 6 6 18",
  dash: "M5 12h14",
  envelope: "M3 6h18v12H3zM3 7l9 6 9-6",
  eye: "M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Zm10-3a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
  eye_off: "M4 4l16 16M6 8c-2.5 1.7-4 4-4 4s3.5 6 10 6c1.5 0 2.8-.3 4-.8M10 6.200c.6-.1 1.3-.2 2-.2 6.5 0 10 6 10 6s-.8 1.400-2.3 2.900",
  hand: "M7 12V6a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v7-3a1.5 1.5 0 0 1 3 0v5c0 4-2.5 7-6.5 7S6.5 19 5 16l-1.5-3c1-1 2.5-.8 3.5 1",
  home: "M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6",
  hourglass: "M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9",
  link: "M10 14a4 4 0 0 0 6 .5l3-3a4 4 0 0 0-5.7-5.7L12 7M14 10a4 4 0 0 0-6-.5l-3 3a4 4 0 0 0 5.7 5.7L12 17",
  lock: "M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4",
  mic: "M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM5 11a7 7 0 0 0 14 0M12 18v3",
  paper: "M6 3h9l4 4v14H6zM15 3v4h4",
  pencil: "M4 20l1-5L16 4l4 4L9 19z",
  person_question: "M9 4a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7ZM2.5 20c.5-4 3-6 6.5-6s6 2 6.5 6M17 6.5a2 2 0 1 1 2.5 2c-.5.3-.5.8-.5 1.5M19 13v.01",
  printer: "M7 8V3h10v5M5 8h14v8h-2M7 16H5V8M7 13h10v8H7z",
  screen: "M3 5h18v11H3zM8 20h8M12 16v4",
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19",
  tablet: "M5 3h14v18H5zM11 18h2",
  unlinked: "M9 15l-1.5 1.5a3.5 3.5 0 0 1-5-5L5 9M15 9l1.5-1.5a3.5 3.5 0 0 1 5 5L19 15M4 4l16 16",
};

export function StatusChip({ status, t, className = "" }: { status: StatusView; t: T; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 text-body-v3 font-semibold ${TONE[status.tone]} ${className}`} data-status={status.key.replace(/^ce\.status\./, "")}>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="size-5 shrink-0">
        <path d={ICON[status.icon]} />
      </svg>
      {t(status.key)}
    </span>
  );
}
