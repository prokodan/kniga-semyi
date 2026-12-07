// /admin/families — наша админка «Семьи» (#201): все семьи (family и kiosk), источник, главы готово / всего,
// статус книги, цена книги (тариф + допы из demo_orders), расход ИИ, ссылки на семью, книгу и словарь имён.
// Вход — наш ADMIN_PIN (cookie та же, что у /admin и /admin/ai). Токены семей — только в ссылках этой страницы.
// #223: флаги функций — список с описанием и где включены; у семьи — переключатели families.labs.
// #587: «Киоск на v2» — переключатель (app_settings, поверх флага окружения kiosk_v2) и список KIOSK_LABS новой семьи киоска.
// Чат P4: режим семьи «v1 / v2 / новая v2» — готовый набор labs одной операцией (lib/flags/presets.ts); запись "!имя"
// выключает флаг семье поверх окружения (staging включает все флаги). У «Киоск на v2» — режим новых семей киоска.
// Чат D3: «Режим семьи по приглашению» — какой набор labs получает семья по /start?invite=… (app_settings, invite_mode).
// Чат 2A (07.12): «новая v2+» — единственная версия. Выбора режима нет (ни у семьи, ни у приглашения, ни у киоска): новые
// семьи по приглашению и в киоске — снимок v2+, в карточке семьи — только чтение «v2+» или «исключение: …» (запись «!имя»).
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { Badge, fmtUsd, Notice } from "@/components/admin/ui";
import { env } from "@/lib/env";
import { currentEnvFlags, flag, flagValues, FLAG_NAMES, FLAGS, isFlagName, isLabOff, type FlagName } from "@/lib/flags";
import { formatKzt } from "@/lib/payments/plans";
import { isAdmin, isAdminConfigured } from "../ai/_lib/session";
import { buildAdminFamilies, filterAdminFamilies, gapsLabel, labsCount, priceLabel, totals, type AdminFamily, type SourceView } from "./_lib/families";
import { clearFamilyLabOff, loadAdminFamilyRows, setFamilyLab } from "./_lib/load";
import { familyVersion, familyVersionLabel, newFamilyLabs, v2plusFlags } from "@/lib/flags/presets";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Семьи · админка · Книга семьи", robots: { index: false, follow: false } };

type Search = Promise<Record<string, string | string[] | undefined>>;

const VIEWS: { view: SourceView; label: string }[] = [
  { view: "all", label: "Все" },
  { view: "family", label: "Сами (/start)" },
  { view: "kiosk", label: "Киоск АКНЦ" },
];

const BOOK: Record<AdminFamily["book"]["status"], { label: string; tone: "ok" | "near" | "over" | "off" | "info" }> = {
  none: { label: "нет книги", tone: "off" },
  draft: { label: "черновик", tone: "info" },
  building: { label: "собирается", tone: "near" },
  ready: { label: "готова", tone: "ok" },
  failed: { label: "ошибка сборки", tone: "over" },
};

const date = (iso: string) =>
  new Intl.DateTimeFormat("ru-RU", { timeZone: "Asia/Almaty", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

const link = "flex min-h-12 items-center rounded-button border border-line bg-paper px-4 text-sm";

function href(view: SourceView, hideDemo: boolean): string {
  const q = new URLSearchParams();
  if (view !== "all") q.set("source", view);
  if (hideDemo) q.set("demo", "hide");
  const s = q.toString();
  return `/admin/families${s ? `?${s}` : ""}`;
}

const ISSUES = "https://github.com/prokodan/kniga-semyi/issues";

/** Куда вернуться после переключения: только эта страница (с её фильтрами), без чужих адресов. */
function backTo(raw: FormDataEntryValue | null, kind: "ok" | "err", message: string): never {
  const path = typeof raw === "string" && /^\/admin\/families(\?[^#]*)?$/.test(raw) ? raw : "/admin/families";
  const u = new URL(path, "http://x");
  u.searchParams.delete("ok");
  u.searchParams.delete("err");
  u.searchParams.delete("confirm"); // чат 2A: ?confirm= смены режима больше нет — старые адреса чистим
  u.searchParams.set(kind, message);
  redirect(`${u.pathname}${u.search}`);
}

/**
 * #868: одна форма на семью для всех кнопок флагов — кнопка шлёт lab = "on:имя" | "off:имя" | "clear:имя" (name/value
 * нажатой кнопки). Раньше у каждой кнопки была своя форма (≈ 35 на карточку): при 60 семьях страница весила 3 МБ и
 * 2 000 форм, ответ любого действия (режим, флаг) перерисовывался на телефоне 6–15 с — нажатие выглядело «без ответа».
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
      // чат P4: кнопка «⊘ имя — выключен семье»: снять запрет "!имя" — флаг снова решают окружение и labs
      await clearFamilyLabOff(familyId, name);
      message = `${name}: запрет снят у семьи ${familyId.slice(0, 8)} — решает окружение`;
    } else {
      const on = op === "on";
      await setFamilyLab(familyId, name, on);
      message = `${name}: ${on ? "включён" : "выключен"} семье ${familyId.slice(0, 8)}`;
    }
  } catch (e) {
    console.error("[admin/families] labs:", e instanceof Error ? e.message : e);
    backTo(ret, "err", `Не удалось изменить флаг: ${e instanceof Error ? e.message : String(e)}`);
  }
  revalidatePath("/admin/families");
  backTo(ret, "ok", message);
}

/** Чат 2A (07.12): версия одна — «новая v2+»; только чтение, переключателей нет. */
function VersionSection() {
  const invite = newFamilyLabs("family");
  const kiosk = newFamilyLabs("kiosk");
  return (
    <section className="flex flex-col gap-3 rounded-card bg-paper-deep p-4 text-sm shadow-card" aria-label="Версия" data-version-all="v2plus">
      <h2 className="flex flex-wrap items-center gap-2 font-serif text-lg">
        Версия <Badge tone="ok">v2+ — у всех</Badge>
      </h2>
      <p className="text-ink-soft">
        С 07.12 «новая v2+» — единственная версия. Её флаги ({v2plusFlags().length}) включены всем семьям по умолчанию, в том числе в проде и
        семьям без labs. Запись «!имя» в labs выключает флаг семье — тогда в карточке «исключение». Новая семья по приглашению и в киоске
        получает снимок v2+ (у киоска — без казахского, смены языков и «Сказки 2.0», как раньше). Выбора режима больше нет.
      </p>
      <p className="text-muted">Флаги новой семьи по приглашению ({invite.length}, lib/flags/presets.ts · newFamilyLabs):</p>
      <p className="font-mono" data-invite-labs>
        {invite.join(", ")}
      </p>
      <p className="text-muted">Флаги новой семьи киоска ({kiosk.length}):</p>
      <p className="font-mono" data-kiosk-labs>
        {kiosk.join(", ")}
      </p>
    </section>
  );
}

function envLabel(name: FlagName): { text: string; tone: "ok" | "off" } {
  const e = currentEnvFlags();
  if (FLAGS[name].everyone) return { text: "включён всем (everyone)", tone: "ok" };
  if (FLAGS[name].v2plus) return { text: "включён всем — v2+ («!имя» выключает семье)", tone: "ok" };
  if (e.all || e.names.has(name)) return { text: e.source === "FLAGS_ON" ? "включён окружением (FLAGS_ON)" : "включён окружением (по умолчанию не в проде)", tone: "ok" };
  return { text: "в окружении выключен — только семьи из labs", tone: "off" };
}

function FlagsSection({ counts }: { counts: Map<string, number> }) {
  return (
    <section className="flex flex-col gap-2 rounded-card border border-line bg-paper p-4 text-sm" aria-label="Флаги функций">
      <h2 className="font-serif text-lg">Флаги функций</h2>
      <p className="text-ink-soft">
        Окружение: <b>{env.vercelEnv()}</b>. Семье флаг включается кнопкой в её карточке (families.labs) — даже если в
        окружении он выключен. Запись «!имя» в labs выключает флаг семье, даже если окружение его включает (такие записи — у семей со
        старым снимком режима). Флаги v2+ включены всем по умолчанию. Как выкатывать — docs/HANDOFF.md §3 «Флаги».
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

function LabToggles({ f, returnTo }: { f: AdminFamily; returnTo: string }) {
  // #587: глобальные флаги (kiosk_v2) семьёй не включаются — кнопок для них нет
  const names = FLAG_NAMES.filter((n) => FLAGS[n].scope !== "global");
  if (names.length === 0) return null;
  // #868: одна форма на карточку, флаг и действие — в name/value нажатой кнопки (см. labAction)
  return (
    <form action={labAction} className="flex flex-wrap gap-2">
      <input type="hidden" name="family" value={f.id} />
      <input type="hidden" name="return" value={returnTo} />
      {names.map((n) => {
        // чат 2A: флаг v2+ включён семье и без записи в labs — пока нет «!имя»; «выключить» ставит «!имя» (исключение)
        const on = f.labs.includes(n) || Boolean(FLAGS[n].v2plus && !isLabOff(f.labs, n));
        // чат P4: "!имя" в labs — флаг выключен семье поверх окружения; кнопка снимает запрет
        if (!on && isLabOff(f.labs, n)) {
          return (
            <button
              key={n}
              type="submit"
              name="lab"
              value={`clear:${n}`}
              className="flex min-h-12 items-center rounded-button border border-dashed border-line bg-paper-deep px-4 text-sm text-ink-soft"
            >
              ⊘ {n} — выключен семье, снять запрет
            </button>
          );
        }
        return (
          <button
            key={n}
            type="submit"
            name="lab"
            value={`${on ? "off" : "on"}:${n}`}
            className={`flex min-h-12 items-center rounded-button border px-4 text-sm ${on ? "border-ink bg-ink text-paper" : "border-line bg-paper text-ink"}`}
          >
            {on ? `✓ ${n} — выключить семье` : `${n} — включить семье`}
          </button>
        );
      })}
    </form>
  );
}

/** Чат 2A: версия семьи — только чтение: «v2+» или «исключение: …» (флаги v2+, выключенные записью «!имя»). */
function FamilyVersionLine({ f }: { f: AdminFamily }) {
  const v = familyVersion(f.labs, f.source);
  return (
    <p className="flex flex-wrap items-center gap-2 text-sm" data-version={v.kind}>
      <span className="text-muted">Версия:</span>
      <Badge tone={v.kind === "v2plus" ? "ok" : "near"}>{familyVersionLabel(v)}</Badge>
    </p>
  );
}

function FamilyRow({ f, returnTo }: { f: AdminFamily; returnTo: string }) {
  const b = BOOK[f.book.status];
  // чат P4: какие флаги действуют у семьи на этом окружении (окружение + v2+ + labs с «!») — для проверки версии
  const values = flagValues({ familyId: f.id, labs: f.labs });
  const flagsOn = FLAG_NAMES.filter((n) => values[n] && FLAGS[n].scope !== "global");
  return (
    <li id={`family-${f.id}`} className="flex flex-col gap-2 rounded-card border border-line bg-paper p-3" data-family={f.id} data-flags-on={flagsOn.join(" ")}>
      <div className="flex flex-wrap items-center gap-2">
        <p className="min-w-0 flex-1 truncate font-medium">{f.name}</p>
        <Badge tone={b.tone}>
          книга: {b.label}
          {f.book.pages ? `, ${f.book.pages} стр.` : ""}
        </Badge>
      </div>
      <p className="flex flex-wrap gap-x-3 text-sm text-ink-soft">
        <span>{f.source === "kiosk" ? "киоск АКНЦ" : "сами (/start)"}</span>
        {f.isDemo ? <span className="text-warning">демо</span> : null}
        <span className="font-mono text-muted">{f.shortId}</span>
        <span className="text-muted">создана {date(f.createdAt)}</span>
        {/* #223: демонстрационный флаг — единственное, что он делает */}
        {flag("demo_flag", { familyId: f.id, labs: f.labs }) ? <span title="demo_flag включён">🧪</span> : null}
      </p>
      {f.labs.length > 0 ? <p className="text-sm text-ink-soft">labs: {f.labs.join(", ")}</p> : null}
      {/* #446 (флаг book_assembler): пробелы костяка — пустые обязательные пункты в начатых главах */}
      {f.gaps ? (
        <p className="text-sm text-ink-soft" data-gaps={f.gaps.length}>
          Пробелы костяка: {f.gaps.length === 0 ? <b>нет</b> : <span className="text-warning">{gapsLabel(f.gaps)}</span>}
        </p>
      ) : null}
      <p className="flex flex-wrap gap-x-3 text-sm">
        <span>
          главы: <b>{f.chapters.ready}</b> готово / {f.chapters.total} всего
        </span>
        {f.chapters.failed > 0 ? <span className="text-danger">⚠ ошибка {f.chapters.failed}</span> : null}
        {f.aiUsd > 0 ? <span className="text-ink-soft">ИИ {fmtUsd(f.aiUsd)}</span> : null}
      </p>
      <p className="text-sm">
        <span className="text-muted">Цена книги: </span>
        {f.price ? (
          <>
            <b>{priceLabel(f.price)}</b> <span className="text-muted">· {f.price.status}</span>
          </>
        ) : (
          <span className="text-muted">не выбран</span>
        )}
      </p>
      <div className="flex flex-wrap gap-2">
        <a className={link} href={f.links.family}>
          Семья и главы
        </a>
        <a className={link} href={f.links.book}>
          Книга
        </a>
        <a className={link} href={f.links.names}>
          Словарь имён
        </a>
      </div>
      <FamilyVersionLine f={f} />
      <LabToggles f={f} returnTo={returnTo} />
    </li>
  );
}

export default async function AdminFamiliesPage({ searchParams }: { searchParams: Search }) {
  if (!isAdminConfigured() || !(await isAdmin())) redirect("/admin");
  const sp = await searchParams;
  const view = (VIEWS.find((v) => v.view === sp.source)?.view ?? "all") as SourceView;
  const hideDemo = sp.demo === "hide";

  let all: AdminFamily[] | null = null;
  let memory = false;
  try {
    const r = await loadAdminFamilyRows();
    memory = r.source === "memory";
    all = buildAdminFamilies(r.rows);
  } catch (e) {
    console.error("[admin/families]", e instanceof Error ? e.message : e);
  }
  const list = all ? filterAdminFamilies(all, view, hideDemo) : [];
  const t = totals(list);
  const returnTo = href(view, hideDemo);
  const ok = typeof sp.ok === "string" ? sp.ok : null;
  const err = typeof sp.err === "string" ? sp.err : null;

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
        {VIEWS.map((v) => (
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

      <Notice tone="info">
        Только для команды: ссылки ниже содержат ключ семьи — не пересылайте их и не вставляйте в чаты, логи и PR. Кабинет центра (/center) видит
        только семьи киоска.
      </Notice>
      {ok ? <Notice tone="ok">{ok}</Notice> : null}
      {err ? <Notice tone="err">{err}</Notice> : null}
      {memory ? <Notice tone="info">База не настроена — показана память сервера (локальный режим).</Notice> : null}
      {!all ? <Notice tone="err">Не удалось прочитать семьи. Обновите страницу через минуту.</Notice> : null}

      {all ? (
        <section className="rounded-card border border-line bg-paper p-4 text-sm">
          <p>
            Семей: <b>{t.families}</b> (сами {t.family} · киоск {t.kiosk}) · готовых глав: {t.readyChapters}
          </p>
          <p>
            С выбранным тарифом: {t.withOrder} · сумма заказов: <b>{formatKzt(t.ordersKzt)}</b> <span className="text-muted">(демо, денег нет)</span>
            {t.aiUsd > 0 ? ` · ИИ ${fmtUsd(t.aiUsd)}` : ""}
          </p>
        </section>
      ) : null}

      <VersionSection />

      {all ? <FlagsSection counts={labsCount(all)} /> : null}

      {all && list.length === 0 ? <p className="rounded-card bg-paper-deep p-5 text-center text-ink-soft">Семей пока нет.</p> : null}
      {list.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {list.map((f) => (
            <FamilyRow key={f.id} f={f} returnTo={returnTo} />
          ))}
        </ul>
      ) : null}
    </main>
  );
}
