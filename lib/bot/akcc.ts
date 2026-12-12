// Т16 (13.12): /akcc — воронка теста семей АКНЦ и строка в сводке 09:00, пока идёт тест (флаг test_banner). Чистые функции
// из уже прочитанных чисел (lib/community/store.ts → OrgFunnel). Принцип приватности №1: только числа — без имён, текстов
// сообщений «Сообщить о проблеме», токенов и id книг; число книг меньше K_MIN — «<3» (как везде в боте), минуты голоса при
// меньше K_MIN ответах скрыты («—»), долей и разбивок, из которых скрытое восстанавливается вычитанием, нет.
import { PAGE_RU } from "@/lib/community/feedback";
import { FEEDBACK_PAGES, ORG_STUCK, type OrgFunnel } from "@/lib/community/store";
import { K_MIN } from "./config";
import { kCount } from "./privacy";
import { escapeHtml as e } from "./telegram";

/** Число с порогом k, уже экранированное для HTML Telegram («&lt;3»). */
const k = (n: number) => e(kCount(n));
const b = (n: number) => `<b>${k(n)}</b>`;

const fmtMin = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1)).replace(".", ",");

/** Минуты голоса: мало ответов (1…K_MIN−1) — «—», иначе по минутам можно узнать конкретную семью. */
function minutes(v: OrgFunnel["voice"]): string {
  if (v.answers <= 0) return "0";
  return v.answers < K_MIN ? "—" : fmtMin(v.minutes);
}

const NO_DATA = "База не ответила (или хранилище центра не подключено) — попробуйте позже.";

/** Ответ на /akcc. null — нет данных. */
export function akccText(f: OrgFunnel | null): string {
  const title = "<b>🧭 Тест семей АКНЦ</b>";
  if (!f) return `${title}\n${NO_DATA}`;
  if (f.books.total === 0) return `${title}\nПо ссылке центра книг ещё нет. Ссылка — в кабинете центра (/center).`;
  const feedback = FEEDBACK_PAGES.map((p) => `${e(PAGE_RU[p])} ${b(f.feedbackDay[p])}`).join(" · ");
  return [
    title,
    `📚 Книг по ссылке центра: ${b(f.books.total)} · за сутки ${b(f.books.today)}`,
    `➡️ Дошли: согласие ${b(f.consent)} · первая запись ${b(f.firstRecord)} · «Корни» готовы ${b(f.roots)}`,
    `📖 Глав готово: ${b(f.chapters)}`,
    `🎙 Ответов голосом: ${b(f.voice.answers)} · минут: <b>${e(minutes(f.voice))}</b>`,
    `🆘 «Сообщить о проблеме» за сутки: ${feedback} (тексты — только в админке)`,
    `🧊 Застряли: без первой записи &gt; ${ORG_STUCK.noRecordHours} ч — ${b(f.stuck.noFirstRecord)} · рассказ в обработке &gt; ${ORG_STUCK.processingMin} мин — ${b(f.stuck.processing)}`,
    `<i>Книги — без демо; число меньше ${K_MIN} показывается как «&lt;${K_MIN}». Считаются книги основного региона (eu).</i>`,
  ].join("\n");
}

/** Одна строка для сводки 09:00 (пока включён test_banner). null — нет данных: строка всё равно есть, чтобы тишина не выглядела «всё хорошо». */
export function akccLine(f: OrgFunnel | null): string {
  if (!f) return "🧭 Тест АКНЦ: нет данных (база не ответила) — /akcc";
  if (f.books.total === 0) return "🧭 Тест АКНЦ: книг по ссылке пока нет — /akcc";
  return (
    `🧭 Тест АКНЦ: книг ${b(f.books.total)} (за сутки ${b(f.books.today)}) · согласие ${b(f.consent)} · первая запись ${b(f.firstRecord)} · «Корни» ${b(f.roots)}` +
    ` · застряли: без записи ${b(f.stuck.noFirstRecord)}, в обработке ${b(f.stuck.processing)} — /akcc`
  );
}
