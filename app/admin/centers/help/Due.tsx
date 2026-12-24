// Ц8: срок ответа центру — «ответить до …»; просрочен — словом и цветом.
import { answerBy, isLate } from "@/lib/centers/tickets";

const day = (iso: string) => new Intl.DateTimeFormat("ru", { weekday: "short", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));

export function Due({ askedAt }: { askedAt: string }) {
  const late = isLate(askedAt);
  return (
    <span className={late ? "font-semibold text-danger" : "text-ink-soft"} data-testid="ticket-due">
      {late ? "Срок прошёл: " : ""}ответить до {day(answerBy(askedAt))}
    </span>
  );
}
