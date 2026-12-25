// /admin/families — наша админка «Семьи» (#201): все семьи (family и kiosk), источник, главы готово / всего,
// статус книги, цена книги (тариф + допы из demo_orders; с флагом payments_v2 — из orders, с возвратом), расход ИИ, флаги семьи (#223, families.labs).
// Вход — наш ADMIN_PIN (cookie та же, что у /admin и /admin/ai).
// А1е (принцип приватности №1, 09.12): вместо имени — псевдоним бота «fam-…», ссылок с токеном нет. Имя и ссылки — у демо
// (Пак, Хан, фикстуры) и у семьи, раскрытой «Показать данные семьи» с причиной: строка access_log до показа, тревога в
// бот, грант на 15 мин (reveal-action.ts). Режимов версий (v1 / v2 / новая v2) больше нет — только флаги семьи.
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { Badge, fmtUsd, Notice } from "@/components/admin/ui";
import { env } from "@/lib/env";
import { currentEnvFlags, FLAG_NAMES, FLAGS, isFlagName, isLegalHold, type FlagName } from "@/lib/flags";
import { formatKzt } from "@/lib/payments/plans";
import { isAdmin, isAdminConfigured } from "../ai/_lib/session";
import { REVEAL_MINUTES } from "@/lib/privacy/config";
import { adminPrivacyFor, LOG_FAILED_NOTE } from "../_lib/reads";
import { buildAdminFamilies, familiesLimit, FAMILIES_PAGE, filterAdminFamilies, labsCount, pageAdminFamilies, totals, type AdminFamily, type SourceView } from "./_lib/families";
import { clearFamilyLabOff, loadAdminFamilyRows, setFamilyLab } from "./_lib/load";
import { FamilyCard } from "./_ui/FamilyCard";
import { hideFamiliesAction, revealFamilyAction } from "./reveal-action";
import { reissueFamilyAction } from "./reissue-action";
import { refundOrderAction } from "./refund-action";
import { cancelFamilyDeletionAction, deleteFamilyByRequestAction } from "./delete-action";
import { CabinetQueue } from "./_ui/CabinetQueue";
import { PrintQueue } from "./_ui/PrintQueue";
import { printDeliveredAction, printStageAction } from "./print-action";
import { audiobookRetryAction } from "./audiobook-action";
import { printQueueWithDeliveries } from "@/lib/payments/delivery-server";
import { paymentsV2, refundSecondBookOn, serverPayments } from "@/lib/payments/server";
import { cabinetStore } from "@/lib/db/cabinet";
import { flag } from "@/lib/flags";
import { allowed } from "@/lib/authz/server";
import { currentStaff, staffHasSuperadmin, staffOn } from "@/lib/staff/server";
import { activeRegions } from "@/lib/regions";
import { moveFamilyService, moveStatusLine } from "@/lib/regions/move-bridge";
import { moveFamilyAction, rollbackMoveAction } from "./move-action";
import { centersOn } from "@/lib/centers/on";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Семьи · админка · Книга семьи", robots: { index: false, follow: false } };

type Search = Promise<Record<string, string | string[] | undefined>>;

const views = (): { view: SourceView; label: string }[] => [
  { view: "all", label: "Все" },
  { view: "family", label: "Сами (/start)" },
  { view: "kiosk", label: centersOn() ? "Центры" : "Киоск АКНЦ" },
];

const link = "flex min-h-12 items-center rounded-button border border-line bg-paper px-4 text-sm";

function href(view: SourceView, hideDemo: boolean, limit = FAMILIES_PAGE): string {
  const q = new URLSearchParams();
  if (view !== "all") q.set("source", view);
  if (hideDemo) q.set("demo", "hide");
  if (limit === Number.POSITIVE_INFINITY) q.set("n", "all");
  else if (limit > FAMILIES_PAGE) q.set("n", String(limit));
  const s = q.toString();
  return `/admin/families${s ? `?${s}` : ""}`;
}

const ISSUES = "https://github.com/prokodan/kniga-semyi/issues";

/** Куда вернуться после переключения: только эта страница (с её фильтрами), без чужих адресов. */
function backTo(raw: FormDataEntryValue | null, kind: "ok" | "err", message: string, labFamily?: string): never {
  const path = typeof raw === "string" && /^\/admin\/families(\?[^#]*)?$/.test(raw) ? raw : "/admin/families";
  const u = new URL(path, "http://x");
  u.searchParams.delete("ok");
  u.searchParams.delete("err");
  u.searchParams.delete("lab");
  u.searchParams.set(kind, message);
  // #871: после действия с флагом блок флагов этой семьи остаётся открытым, а страница — на её карточке
  if (labFamily && /^[0-9a-f-]{36}$/.test(labFamily)) {
    // в адрес (а он попадает в логи запросов) — только короткий id; полный id — во фрагменте, его на сервер браузер не шлёт
    u.searchParams.set("lab", labFamily.slice(0, 8));
    redirect(`${u.pathname}${u.search}#family-${labFamily}`);
  }
  redirect(`${u.pathname}${u.search}`);
}

/**
 * #868: одна форма на семью для всех кнопок флагов — кнопка шлёт lab = "on:имя" | "off:имя" | "clear:имя" (name/value
 * нажатой кнопки). Раньше у каждой кнопки была своя форма (≈ 35 на карточку): при 60 семьях страница весила 3 МБ и
 * 2 000 форм, ответ любого действия перерисовывался на телефоне 6–15 с — нажатие выглядело «без ответа».
 */
async function labAction(fd: FormData) {
  "use server";
  const ret = fd.get("return");
  if (!(await isAdmin())) backTo(ret, "err", "Сессия истекла — введите PIN ещё раз в /admin.");
  const familyId = String(fd.get("family") ?? "");
  const m = /^(on|off|clear):(.+)$/.exec(String(fd.get("lab") ?? ""));
  const op = m?.[1];
  const name = m?.[2] ?? "";
  if (!familyId || !op || !isFlagName(name)) backTo(ret, "err", "Неизвестный флаг или семья.");
  let message: string;
  try {
    if (op === "clear") {
      // кнопка «⊘ имя — выключен семье»: снять запрет "!имя" — флаг снова решают окружение и labs
      await clearFamilyLabOff(familyId, name);
      message = `${name}: запрет снят у семьи ${familyId.slice(0, 8)} — решает окружение`;
    } else {
      const on = op === "on";
      await setFamilyLab(familyId, name, on);
      message = `${name}: ${on ? "включён" : "выключен"} семье ${familyId.slice(0, 8)}`;
    }
  } catch (e) {
    console.error("[admin/families] labs:", e instanceof Error ? e.message : e);
    backTo(ret, "err", `Не удалось изменить флаг: ${e instanceof Error ? e.message : String(e)}`, familyId);
  }
  revalidatePath("/admin/families");
  backTo(ret, "ok", message, familyId);
}

function envLabel(name: FlagName): { text: string; tone: "ok" | "off" } {
  const e = currentEnvFlags();
  if (isLegalHold(name, e)) return { text: "закрыт до письменного ответа юриста (нет ROD_LEGAL_OK): FLAGS_ON и labs не включают", tone: "off" };
  if (FLAGS[name].everyone) return { text: "включён всем (everyone)", tone: "ok" };
  if (FLAGS[name].v2plus) return { text: "включён всем по умолчанию («!имя» выключает семье; киоск и центр — по источнику)", tone: "ok" };
  if (e.all || e.names.has(name)) return { text: e.source === "FLAGS_ON" ? "включён окружением (FLAGS_ON)" : "включён окружением (по умолчанию не в проде)", tone: "ok" };
  return { text: "в окружении выключен — только семьи из labs", tone: "off" };
}

function FlagsSection({ counts }: { counts: Map<string, number> }) {
  return (
    <section className="flex flex-col gap-2 rounded-card border border-line bg-paper p-4 text-sm" aria-label="Флаги функций">
      <h2 className="font-serif text-lg">Флаги функций</h2>
      <p className="text-ink-soft">
        Окружение: <b>{env.vercelEnv()}</b>. Семье флаг включается кнопкой в её карточке (families.labs) — даже если в
        окружении он выключен. Запись «!имя» в labs выключает флаг семье, даже если окружение его включает. Флаги языков включены всем по
        умолчанию (у киоска и центра их закрывает правило по источнику). Флагов v2+ и режимов больше нет (чат 2C-7). Как выкатывать —
        docs/HANDOFF.md §3 «Флаги».
      </p>
      <ul className="flex flex-col gap-2">
        {FLAG_NAMES.map((n) => {
          const info = FLAGS[n];
          const e = envLabel(n);
          return (
            <li key={n} className="flex flex-col gap-1 rounded-card border border-line bg-paper p-3" data-flag={n}>
              <p className="flex flex-wrap items-center gap-2">
                <code className="font-mono">{n}</code>
                <Badge tone={e.tone}>{e.text}</Badge>
              </p>
              <p>{info.description}</p>
              <p className="text-muted">
                {info.scope === "global" ? "глобальный — семьёй не включается" : `семей с флагом: ${counts.get(n) ?? 0}`} · ведёт {info.owner} ·{" "}
                <a className="underline" href={`${ISSUES}/${info.issue}`}>
                  #{info.issue}
                </a>
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default async function AdminFamiliesPage({ searchParams }: { searchParams: Search }) {
  if (!isAdminConfigured() || !(await isAdmin())) redirect("/admin");
  const sp = await searchParams;
  const view = (views().find((v) => v.view === sp.source)?.view ?? "all") as SourceView;
  const hideDemo = sp.demo === "hide";

  let all: AdminFamily[] | null = null;
  let memory = false;
  const privacy = await adminPrivacyFor("families");
  try {
    const r = await loadAdminFamilyRows(privacy.revealed);
    memory = r.source === "memory";
    all = buildAdminFamilies(r.rows, privacy);
  } catch (e) {
    console.error("[admin/families]", e instanceof Error ? e.message : e);
  }
  const list = all ? filterAdminFamilies(all, view, hideDemo) : [];
  // #1064: показываем первые карточки + закреплённые (демо, открытые, семья из ?lab=); остальное — «Показать ещё»
  const limit = familiesLimit(sp.n);
  const labPrefix = typeof sp.lab === "string" && sp.lab.length === 8 ? sp.lab : null;
  const { shown, hidden } = pageAdminFamilies(list, limit, (f) => f.isDemo || f.revealed || (labPrefix !== null && f.id.startsWith(labPrefix)));
  // А5-1 (staff_v1): данные семьи — break-glass (после первого суперадмина в staff); «Перевезти семью» — суперадмину
  const staff = staffOn();
  const breakGlass = staff && (await staffHasSuperadmin());
  // кнопку видит суперадмин, вошедший кодом на почту (по запасному PIN переезд не запускается — нужен свежий код)
  const canMove = staff && (await currentStaff())?.row.role === "superadmin" && (await allowed("staff", { action: "move", family: { id: shown[0]?.id ?? "" } }));
  const mover = moveFamilyService();
  const moves = canMove && mover ? new Map(await Promise.all(shown.map(async (f) => [f.id, await mover.status(f.id).catch(() => null)] as const))) : null;
  const regions = activeRegions().map((r) => r.id);
  const t = totals(list);
  const returnTo = href(view, hideDemo, limit);
  const ok = typeof sp.ok === "string" ? sp.ok : null;
  const err = typeof sp.err === "string" ? sp.err : null;
  // S2d (флаг accounts_v1): заявки на возврат и запланированные удаления из кабинета семьи
  const cabinet = flag("accounts_v1") ? cabinetStore() : null;
  const queue = cabinet
    ? await Promise.all([cabinet.refundRequests(), cabinet.scheduledDeletions()]).catch((e: unknown) => {
        console.error("[admin/families] кабинет:", e instanceof Error ? e.message.slice(0, 120) : e);
        return null;
      })
    : null;
  // S3d (#1015, флаг payments_v2): оплаченная печать — отметки «в типографии» / «отправлено»
  const prints = paymentsV2()
    ? await printQueueWithDeliveries(serverPayments().store, 50).catch((e: unknown) => {
          console.error("[admin/families] печать:", e instanceof Error ? e.message.slice(0, 120) : e);
          return null;
        })
    : null;

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-6 sm:px-6">
      <header className="flex min-h-14 items-center justify-between gap-3 border-b border-line pb-3">
        <div>
          <p className="text-xs tracking-widest text-muted uppercase">Книга семьи · админка</p>
          <h1 className="font-serif text-2xl">Семьи</h1>
        </div>
        <nav className="flex gap-2 text-sm" aria-label="Разделы админки">
          <Link href="/admin" className={link}>
            Пульт
          </Link>
          <Link href="/admin/ai" className={link}>
            ИИ
          </Link>
        </nav>
      </header>

      <nav className="flex flex-wrap items-center gap-2 text-sm" aria-label="Источник семьи">
        {views().map((v) => (
          <Link
            key={v.view}
            href={href(v.view, hideDemo)}
            aria-current={v.view === view ? "page" : undefined}
            className={`flex min-h-12 items-center rounded-button border px-4 ${v.view === view ? "border-ink bg-ink text-paper" : "border-line bg-paper text-ink"}`}
          >
            {v.label}
          </Link>
        ))}
        <Link href={href(view, !hideDemo)} className="ml-auto flex min-h-12 items-center rounded-button border border-line bg-paper px-4 text-ink-soft">
          {hideDemo ? "☑ демо скрыты" : "☐ скрыть демо"}
        </Link>
      </nav>

      <div id="access" className="scroll-mt-4" />
      <Notice tone="info">
        Семьи — под псевдонимом (тот же «fam-…», что в боте), без имён и ссылок. Имя, ссылки и тексты одной семьи — «Показать данные семьи» с
        причиной: запись в журнал доступа и тревога в бот, открыто {REVEAL_MINUTES} мин. Ссылки семьи не пересылайте и не вставляйте в чаты,
        логи и PR. Демо (Пак, Хан) видны по имени.
      </Notice>
      {all?.some((f) => f.revealed) ? (
        <form action={hideFamiliesAction} className="flex flex-wrap items-center gap-2 text-sm">
          <input type="hidden" name="return" value={returnTo} />
          <span className="text-warning">🔓 Открыты данные семей: {all.filter((f) => f.revealed).length}</span>
          <button type="submit" className={link}>
            Скрыть сейчас
          </button>
        </form>
      ) : null}
      {privacy.logFailed ? <Notice tone="err">{LOG_FAILED_NOTE}</Notice> : null}
      {ok ? <Notice tone="ok">{ok}</Notice> : null}
      {err ? <Notice tone="err">{err}</Notice> : null}
      {memory ? <Notice tone="info">База не настроена — показана память сервера (локальный режим).</Notice> : null}
      {!all ? <Notice tone="err">Не удалось прочитать семьи. Обновите страницу через минуту.</Notice> : null}

      {all ? (
        <section id="orders" className="scroll-mt-4 rounded-card border border-line bg-paper p-4 text-sm">
          <p>
            Семей: <b>{t.families}</b> (сами {t.family} · киоск {t.kiosk}) · готовых глав: {t.readyChapters}
          </p>
          <p>
            С выбранным тарифом: {t.withOrder} · сумма заказов: <b>{formatKzt(t.ordersKzt)}</b> <span className="text-muted">(демо, денег нет)</span>
            {t.aiUsd > 0 ? ` · ИИ ${fmtUsd(t.aiUsd)}` : ""}
          </p>
        </section>
      ) : null}

      {/* Ф2: якоря меню «Операции» (/admin): #requests — заявки (возврат, удаление), #print, #orders, #access */}
      {queue ? (
        <div id="requests" className="scroll-mt-4">
          <CabinetQueue refunds={queue[0]} deletions={queue[1]} returnTo={returnTo} refundAction={refundOrderAction} cancelAction={cancelFamilyDeletionAction} />
        </div>
      ) : null}

      {prints ? (
        <div id="print" className="scroll-mt-4">
          <PrintQueue {...prints} returnTo={returnTo} stageAction={printStageAction} deliveredAction={printDeliveredAction} />
        </div>
      ) : null}

      {/* Х1 (#1567): повтор остановившейся аудиокниги поддержкой (по id семьи; возврат денег не повторяется) */}
      <section id="audiobook" className="scroll-mt-4 flex flex-col gap-2 rounded-card border border-line bg-paper p-4 text-sm" aria-label="Аудиокнига: повтор сборки">
        <h2 className="font-semibold text-ink">Аудиокнига: повторить сборку</h2>
        <form action={audiobookRetryAction} className="flex flex-wrap items-center gap-2">
          <input name="family" required placeholder="id семьи" className="min-h-12 flex-1 rounded-card border border-line bg-paper px-3" aria-label="id семьи" />
          <button type="submit" className="min-h-12 rounded-card bg-ink px-4 text-paper">Повторить</button>
        </form>
      </section>

      {all ? <FlagsSection counts={labsCount(all)} /> : null}

      {all && list.length === 0 ? <p className="rounded-card bg-paper-deep p-5 text-center text-ink-soft">Семей пока нет.</p> : null}
      {list.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {shown.map((f) => (
            <FamilyCard key={f.id} f={f} returnTo={returnTo} labsOpen={typeof sp.lab === "string" && sp.lab.length === 8 && f.id.startsWith(sp.lab)} labAction={labAction} revealAction={revealFamilyAction} reissueAction={reissueFamilyAction}
              refundAction={refundOrderAction}
              secondBook={refundSecondBookOn()}
              deleteAction={cabinet ? deleteFamilyByRequestAction : undefined}
              breakGlass={breakGlass}
              move={
                canMove
                  ? {
                      action: moveFamilyAction,
                      regions,
                      status: moveStatusLine(Boolean(mover), moves?.get(f.id) ?? null),
                      rollback: moves?.get(f.id)?.canRollback ? rollbackMoveAction : undefined,
                    }
                  : undefined
              }
            />
          ))}
        </ul>
      ) : null}
      {hidden > 0 ? (
        <nav className="flex flex-wrap items-center gap-2 text-sm" aria-label="Показать больше семей" data-more>
          <p className="text-ink-soft">
            Показано {shown.length} из {list.length}
          </p>
          <Link href={href(view, hideDemo, Number.isFinite(limit) ? limit + FAMILIES_PAGE : FAMILIES_PAGE)} className={link} scroll={false}>
            Показать ещё {Math.min(FAMILIES_PAGE, hidden)}
          </Link>
          <Link href={href(view, hideDemo, Number.POSITIVE_INFINITY)} className={link} scroll={false}>
            Показать все {list.length}
          </Link>
        </nav>
      ) : null}
    </main>
  );
}
