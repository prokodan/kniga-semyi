// S4 (#1167, флаг mail_lifecycle): запуск писем «по пути семьи» — для каждой книги владельца узнать, какое письмо пора слать
// (rules.ts), занять отметку (аккаунт, книга, тип) в базе, отправить через Mailer, записать событие. Чистый модуль: хранилище,
// почта, адрес и часы приходят параметрами (тесты — на заглушках; проводка к окружению — ./server.ts).
// Приватность №1: в лог — тип, короткий id книги и числа; адреса, текста и ссылок нет.
import { MailError, type MailParams, type MailTemplate } from "../port";
import { dueType, REMINDER_TYPES, TEMPLATE_OF, type BookFacts, type LifecycleType } from "./rules";

export interface ClaimToken {
  prev: { at: string; times: number } | null;
}

export interface LifecycleStore {
  candidates(o: { limit: number; familyId?: string }): Promise<BookFacts[]>;
  claim(accountId: string, familyId: string, type: LifecycleType, at: Date): Promise<ClaimToken | null>;
  release(accountId: string, familyId: string, type: LifecycleType, token: ClaimToken): Promise<void>;
}

export interface LifecycleDeps {
  store: LifecycleStore;
  /** Почта владельца (расшифрованная) для письма об этой книге; null — нет аккаунта с почтой (письмо не отправляется). */
  recipient(accountId: string, familyId: string): Promise<string | null>;
  send<T extends MailTemplate>(template: T, to: string, params: MailParams[T]): Promise<unknown>;
  /** Ссылка в кабинет книги из письма типа type (вход с возвратом в кабинет, метка письма для аналитики). */
  bookUrl(familyId: string, type: LifecycleType): string;
  /** Подписанная ссылка отписки от напоминаний; null — нет ключей (напоминание не уходит). */
  unsubscribeUrl(accountId: string): string | null;
  /** Обезличенное событие «письмо ушло» (семья — по id, в props — только код письма). */
  track(familyId: string, type: LifecycleType): Promise<unknown>;
  now(): Date;
  log(line: string): void;
}

export interface LifecycleSummary {
  /** Книг рассмотрено */
  books: number;
  /** Писем отправлено, по типам */
  sent: Partial<Record<LifecycleType, number>>;
  /** Письмо пора слать, но нельзя: нет почты / нет ключа отписки */
  skipped: number;
  /** Временный отказ почты — отметка снята, повтор при следующем запуске */
  retryLater: number;
  /** Отказ насовсем (ящика нет, письмо отклонено) — отметка остаётся, не повторяем */
  failed: number;
  /** Не успели до срока — продолжим в следующий запуск */
  cutOff: boolean;
}

export interface RunOptions {
  /** Не больше стольких писем за запуск (бюджет тика: SMTP ≈ 1 с на письмо). */
  maxSend: number;
  /** Сколько книг читать из базы. */
  readLimit: number;
  /** Момент (мс), после которого новых писем не начинаем. */
  deadline: number;
  /** Только одна книга (немедленный запуск после создания книги). */
  familyId?: string;
}

export async function runLifecycle(d: LifecycleDeps, o: RunOptions): Promise<LifecycleSummary> {
  const sum: LifecycleSummary = { books: 0, sent: {}, skipped: 0, retryLater: 0, failed: 0, cutOff: false };
  const facts = await d.store.candidates({ limit: o.readLimit, ...(o.familyId ? { familyId: o.familyId } : {}) });
  sum.books = facts.length;
  let sentTotal = 0;
  for (const f of facts) {
    const type = dueType(f, d.now().getTime());
    if (!type) continue;
    if (sentTotal >= o.maxSend || Date.now() >= o.deadline) {
      sum.cutOff = true;
      break;
    }
    // Сначала адрес и ссылки: нет почты или ключа — отметку не занимаем, ничего не теряется.
    const to = await d.recipient(f.accountId, f.familyId).catch(() => null);
    const unsub = REMINDER_TYPES.has(type) ? d.unsubscribeUrl(f.accountId) : "";
    if (!to || unsub === null) {
      sum.skipped++;
      continue;
    }
    const token = await d.store.claim(f.accountId, f.familyId, type, d.now());
    if (!token) continue; // уже отправлено (или ещё нет 14 дней) — идемпотентность
    const template = TEMPLATE_OF[type];
    const params = (REMINDER_TYPES.has(type) ? { url: d.bookUrl(f.familyId, type), unsubscribeUrl: unsub } : { url: d.bookUrl(f.familyId, type) }) as MailParams[typeof template];
    try {
      await d.send(template, to, params);
    } catch (e) {
      // временный отказ — вернуть отметку: следующий запуск попробует снова; отказ насовсем — не повторяем
      if (e instanceof MailError && e.kind !== "temporary") {
        sum.failed++;
        d.log(`[mail] lifecycle ${type} семья ${f.familyId.slice(0, 8)}: ${e.kind}`);
      } else {
        sum.retryLater++;
        await d.store.release(f.accountId, f.familyId, type, token).catch(() => undefined);
        d.log(`[mail] lifecycle ${type} семья ${f.familyId.slice(0, 8)}: ${e instanceof MailError ? e.kind : "ошибка"} — повтор позже`);
      }
      continue;
    }
    sentTotal++;
    sum.sent[type] = (sum.sent[type] ?? 0) + 1;
    await d.track(f.familyId, type).catch(() => undefined);
  }
  return sum;
}
