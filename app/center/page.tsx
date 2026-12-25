// /center — кабинет АКНЦ (I9): вход по PIN центра (CENTER_PIN, А1е — отдельно от ADMIN_PIN), счётчики «всего / сегодня».
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getT } from "@/lib/i18n/server";
import { Notice } from "@/components/admin/ui";
import { PinForm } from "@/components/center/PinForm";
import { CountersGrid } from "@/components/center/Readouts";
import { CenterShell } from "@/components/center/Shell";
import { isCenterAdmin, isCenterConfigured, loadCenter, requireCenter, type CenterData } from "@/app/api/center/_lib/http";
import { loadModuleViews } from "@/lib/book/view/audience";
import { viewsTotals } from "@/lib/book/view/summary";
import { InviteCard } from "@/components/center/InviteCard";
import { orgInviteSummary } from "@/lib/community/server";
import { CV3 } from "@/components/center/v3";
import { cabinetEntry } from "@/lib/centers/gate";
import { cabinetShown, cabinetV3 } from "@/lib/centers/look";
import { CenterHome } from "@/components/center/desk/Home";
import { CenterLogin } from "@/components/center/desk/Login";
import { movedCabinetUrl } from "@/lib/centers/moved";
import { centerMeta } from "@/lib/centers/title";

export const dynamic = "force-dynamic";
const meta = centerMeta("center", (c) => `Кабинет ${c.of} · Книга семьи`);
/** Кабинет ещё не открыт — центр не известен: экран входа общий для всех, чужим названием вкладку не подписываем. */
export const generateMetadata = async (): Promise<Metadata> => {
  const base = await meta();
  return (await cabinetShown()) && !(await cabinetEntry()) ? { ...base, title: (await getT()).t("ce.login.title") } : base;
};

type Search = Promise<Record<string, string | string[] | undefined>>;

// Д4a (флаг design_v3): вид v3 (каркас — CenterShell, карточки и кнопки — v3); данные и действия те же.
export default async function CenterPage({ searchParams }: { searchParams: Search }) {
  const [v3, shown] = [await cabinetV3(), await cabinetShown()];
  // Ц2 (centers_v1): вход по почте и сводка сотрудника; общий PIN АКНЦ — прежняя сводка ниже
  if (shown) {
    const entry = await cabinetEntry();
    if (!entry) {
      const url = await movedCabinetUrl(); // #1819: центр этого сотрудника теперь в другом регионе
      if (url) redirect(url);
      return <CenterLogin />;
    }
    if (entry.actor.role !== "org_admin") return <CenterHome {...entry} />;
  } else if (!isCenterConfigured()) {
    return (
      <CenterShell title="Кабинет центра" signedIn={false}>
        <Notice tone="info">Кабинет выключен: задайте CENTER_PIN в Vercel → Environment Variables и сделайте redeploy.</Notice>
      </CenterShell>
    );
  }
  if (!shown && !(await isCenterAdmin())) {
    return (
      <CenterShell title="Кабинет центра" signedIn={false}>
        <p className={v3 ? "text-lg text-ink-soft" : "text-ink-soft"}>Сколько старейшин записано, сколько минут голоса сохранено и какие книги готовы.</p>
        <PinForm v3={v3} />
      </CenterShell>
    );
  }

  const orgId = await requireCenter();
  const hideDemo = (await searchParams).demo === "hide";
  let data: CenterData | null = null;
  let v2: ReturnType<typeof viewsTotals> | null = null;
  try {
    data = await loadCenter(orgId, { hideDemo });
    // U5: книга 2.0 — семьи киоска на книжном модуле (book_assembler + book_nav, lib/book/view/audience); нет — сводка как раньше
    const views = await loadModuleViews(orgId, data.families.map((f) => f.id), { audience: "center" }).catch(() => new Map());
    v2 = views.size ? viewsTotals([...views.values()]) : null;
  } catch (e) {
    console.error("[center]", e instanceof Error ? e.message : e);
  }
  // Л3 (#1185, флаг accounts_v1): ссылка-приглашение для семей и сколько книг создано по ней (только число)
  const invite = await orgInviteSummary(orgId);

  return (
    <CenterShell title="Кабинет центра" tab="home" hideDemo={hideDemo}>
      {!data ? <Notice tone="err">Не удалось прочитать данные. Обновите страницу через минуту.</Notice> : null}
      {data?.source === "memory" ? <Notice tone="info">База не настроена — показана память сервера (локальный режим).</Notice> : null}
      {data ? <CountersGrid c={data.counters} v3={v3} /> : null}
      {invite ? <InviteCard url={invite.url} total={invite.total} today={invite.today} v3={v3} /> : null}
      {v2 ? (
        <section className={v3 ? CV3.card : "rounded-card border border-line bg-paper p-4"} aria-label="Книга 2.0" data-v2-totals>
          <h2 className={v3 ? CV3.h2 : "font-serif text-xl"}>Книга 2.0</h2>
          <p className="mt-1 text-sm text-muted">Семьи киоска, у которых главы собираются из рассказов в связный текст</p>
          <p className="mt-3 text-ink-soft">
            Семей: {v2.families} · связных глав готово: {v2.chapter}
            {v2.assembling ? ` · собирается: ${v2.assembling}` : ""}
          </p>
        </section>
      ) : null}
    </CenterShell>
  );
}
