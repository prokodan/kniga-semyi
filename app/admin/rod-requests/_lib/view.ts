// Р5е: как показать просьбу оператору. Чистые функции. Имени человека здесь нет: оператор видит номер просьбы и короткий id книги.
import { PERSON_REQUEST } from "@/lib/rod/limits";
import type { PersonRequest } from "@/lib/types";

const DAY = 24 * 3600_000;

export interface RequestView {
  title: string;
  hint: string;
  /** Крайний день ответа просившему — ориентир 30 дней, пока срок не назвал юрист */
  answerBy: string;
  late: boolean;
  canAnswer: boolean;
  canClose: boolean;
  /** #2001: сразу к форме доступа этой семьи — только тому, кто может открыть данные */
  access: string | null;
}

/** #2001: открыть данные семьи может только суперадмин, поэтому оператору подсказка называет, что передать и кому. */
const contact = (r: PersonRequest, canOpen: boolean) =>
  canOpen
    ? "Свяжитесь с владельцем. Почта и телефон — в данных семьи: откройте их на час с причиной."
    : `Свяжитесь с владельцем. Почту и телефон открывает суперадмин: передайте ему номер просьбы ${r.id.slice(0, 8)}.`;

export function requestView(r: PersonRequest, now: Date, o: { canOpen: boolean }): RequestView {
  const answerBy = new Date(Date.parse(r.created_at) + PERSON_REQUEST.answerMs).toISOString();
  const [title, hint] =
    r.state === "open"
      ? ["Ждём владельца книги", "У владельца неделя. Письмо ему уходит само, вмешиваться не нужно."]
      : r.state === "hidden"
        ? ["Владелец оставил человека скрытым от родни", "Осталось ответить просившему, если он нам писал."]
        : r.state === "removed"
          ? ["Владелец удалил человека из древа", "Осталось ответить просившему, если он нам писал."]
          : r.state === "operator" && !r.person_id
            ? ["Записи о человеке в книге больше нет", "Проверьте у владельца, что её удалили, а не объединили с другой."]
            : r.state === "operator" && !r.decided_at
              ? ["Владелец не ответил за неделю", contact(r, o.canOpen)]
              : ["Владелец просит связаться с ним", contact(r, o.canOpen)];
  return {
    title: title!,
    hint: hint!,
    answerBy,
    late: !r.answered_at && now.getTime() > Date.parse(answerBy),
    canAnswer: r.state !== "closed" && !r.answered_at,
    canClose: r.state !== "closed" && r.state !== "open",
    access: o.canOpen && r.state === "operator" && r.person_id ? `/admin/access?family=${r.family_id}` : null,
  };
}

/** Сначала то, что ждёт нас, потом по сроку ответа */
export function sortRequests<T extends PersonRequest>(rows: readonly T[]): T[] {
  const ours = (r: PersonRequest) => (r.state === "open" ? 1 : 0);
  return [...rows].sort((a, b) => ours(a) - ours(b) || a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id));
}

export const daysLeft = (iso: string, now: Date) => Math.ceil((Date.parse(iso) - now.getTime()) / DAY);
