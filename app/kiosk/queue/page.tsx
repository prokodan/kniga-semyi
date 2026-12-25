import Link from "next/link";
import { KioskTabs } from "@/components/kiosk/KioskTabs";
import { LogoutButton } from "@/components/kiosk/LogoutButton";
import { QueueAutoRefresh } from "@/components/kiosk/QueueAutoRefresh";
import { kGhost, kPrimary } from "@/components/kiosk/ui";
import { kioskDayStart } from "@/app/api/kiosk/_lib/pin";
import { currentVolunteerId, requireKiosk } from "@/app/api/kiosk/_lib/session";
import { getKioskStore, type QueueItem } from "@/app/api/kiosk/_lib/store";
import { cardCls } from "@/components/ui/Card";
import { groupListCls } from "@/components/ui/GroupList";
import { cardCls as cardV3 } from "@/components/ui/v3/Card";
import { TodayPeople } from "@/components/kiosk/start/TodayPeople";
import { KioskBrandV3 } from "@/components/kiosk/BrandV3";
import { DOT, KV3, type Tone } from "@/components/kiosk/v3";
import { designV3 } from "@/lib/flags/preview";
import { dayStart, knownZone } from "@/lib/centers/kiosk/day";
import { eldersForTablet } from "@/lib/centers/elders";
import { tabletEntry } from "@/lib/centers/start";
import { orgTitle } from "@/lib/centers/title";

export const dynamic = "force-dynamic";

const time = (iso: string) => new Date(iso).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Almaty" });

function StoriesBadge({ s }: { s: QueueItem["stories"] }) {
  if (s.total === 0) return <span className="text-muted">рассказов пока нет{s.skipped > 0 ? ` · пропущено ${s.skipped}` : ""}</span>;
  return (
    <span className="flex flex-wrap gap-x-4">
      <span>рассказов: {s.total}</span>
      {s.ready > 0 && <span className="text-success">✓ готово {s.ready}</span>}
      {s.working > 0 && <span className="text-warning">⏳ в работе {s.working}</span>}
      {s.failed > 0 && <span className="text-danger">⚠ ошибка {s.failed}</span>}
      {s.skipped > 0 && <span className="text-muted">пропущено {s.skipped}</span>}
    </span>
  );
}

/** Д4a: статус точкой (цвет — у точки, текст на тёмном читается) */
function Dot({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span aria-hidden className={`${KV3.dot} ${DOT[tone]}`} />
      {children}
    </span>
  );
}

function StoriesBadgeV3({ s }: { s: QueueItem["stories"] }) {
  if (s.total === 0) return <span className="text-on-dark-muted">рассказов пока нет{s.skipped > 0 ? ` · пропущено ${s.skipped}` : ""}</span>;
  return (
    <span className="flex flex-wrap gap-x-5 gap-y-1">
      <span>рассказов: {s.total}</span>
      {s.ready > 0 && <Dot tone="ok">✓ готово {s.ready}</Dot>}
      {s.working > 0 && <Dot tone="work">⏳ в работе {s.working}</Dot>}
      {s.failed > 0 && <Dot tone="bad">⚠ ошибка {s.failed}</Dot>}
      {s.skipped > 0 && <span className="text-on-dark-muted">пропущено {s.skipped}</span>}
    </span>
  );
}

// /kiosk/queue — очередь дня: старейшины за сегодня (Алматы), статусы историй. Обновляется сама.
// Ц5 (флаг centers_v1): на планшете центра — «Кого записываем?»: кого ждём сегодня (только имена), кого продолжить и «Новый человек».
export default async function KioskQueuePage() {
  const orgId = await requireKiosk();
  const org = await orgTitle(orgId);
  const store = getKioskStore();
  const tablet = await tabletEntry();
  // #1993: у планшета центра «сегодня» — по его часам, у входа по PIN — по Алматы, как было
  const since = tablet ? dayStart(new Date(), tablet.org.tz) : kioskDayStart();
  const [items, volunteerId] = await Promise.all([store.queue(orgId, since), tablet ? tablet.volunteerId : currentVolunteerId()]); // планшет: чей код открыл день
  const volunteer = volunteerId ? await store.getVolunteer(orgId, volunteerId) : null;
  const today = new Date().toLocaleDateString("ru-RU", { day: "numeric", month: "long", weekday: "long", timeZone: "Asia/Almaty" });

  if (tablet) {
    const elders = (await eldersForTablet(orgId).catch(() => [])).map(({ id, name }) => ({ id, name })); // на экран очереди — только имена
    return <TodayPeople center={org.name} now={new Date().toISOString()} tz={knownZone(tablet.org.tz)} volunteer={volunteer?.name ?? null} elders={elders} items={items} v3={await designV3()} />;
  }

  // Д4a (флаг design_v3): тёмный экран v3 — те же вкладки, кнопки и порядок, строки очереди карточками на орехе
  if (await designV3()) {
    return (
      <main className={KV3.main}>
        <QueueAutoRefresh />
        <KioskBrandV3 sub={`Книга семьи · ${org.name}`} />
        <header className={KV3.header}>
          <div className={KV3.titleBox}>
            <h1 className={KV3.h1}>Очередь дня</h1>
            <p className={KV3.soft}>
              {today}
              {volunteer ? ` · волонтёр: ${volunteer.name}` : ""}
            </p>
          </div>
          <KioskTabs current="/kiosk/queue" v3 />
          <Link href="/kiosk/new" className={`${KV3.primary} w-full sm:w-auto`}>
            + Новый старейшина
          </Link>
          <LogoutButton v3 />
        </header>

        {items.length === 0 ? (
          <p className={KV3.empty}>Сегодня пока никого. Нажмите «Новый старейшина» — запись занимает около 15 минут.</p>
        ) : (
          <ul className="flex flex-col gap-4">
            {items.map((it) => (
              <li key={it.familyId} className={cardV3("dark", "md", "flex flex-wrap items-center gap-4 sm:flex-nowrap sm:gap-6")}>
                {it.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- подписанная ссылка Storage на час
                  <img src={it.photoUrl} alt="" className="size-20 shrink-0 rounded-card-v3 object-cover sm:size-24" />
                ) : (
                  <div aria-hidden className="flex size-20 shrink-0 items-center justify-center rounded-card-v3 border border-dashed border-line-dark text-4xl text-on-dark-muted sm:size-24">
                    ☺
                  </div>
                )}
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <p className="font-display text-3xl leading-tight font-bold break-words text-paper">
                    {it.name}
                    {it.birthYear ? <span className="font-normal text-on-dark-muted"> · {it.birthYear}</span> : null}
                  </p>
                  <p className="flex flex-wrap gap-x-5 gap-y-1 text-elder text-on-dark-muted">
                    <span>{time(it.lastAt)}</span>
                    <Dot tone={it.consent ? "ok" : "work"}>{it.consent ? "✓ согласие" : "нет согласия"}</Dot>
                    <span>{it.archive ? `✓ в архив ${org.of}` : "без архива"}</span>
                    {it.volunteer && <span>волонтёр: {it.volunteer}</span>}
                  </p>
                  <div className="text-elder text-on-dark">
                    <StoriesBadgeV3 s={it.stories} />
                  </div>
                </div>
                <Link href={`/kiosk/session/${it.familyId}`} className={`${KV3.secondary} w-full sm:w-auto`}>
                  {it.stories.total + it.stories.skipped > 0 ? "Продолжить" : "Начать"}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    );
  }

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-6 sm:px-8">
      <QueueAutoRefresh />
      <header className="flex min-h-18 flex-wrap items-center gap-3 border-b border-line pb-4 sm:gap-4">
        <div className="min-w-0 flex-1 basis-full lg:basis-60">
          <h1 className="font-serif text-4xl">Очередь дня</h1>
          <p className="text-muted">
            {today}
            {volunteer ? ` · волонтёр: ${volunteer.name}` : ""}
          </p>
        </div>
        <KioskTabs current="/kiosk/queue" />
        <Link href="/kiosk/new" className={`${kPrimary} w-full sm:w-auto`}>
          + Новый старейшина
        </Link>
        <LogoutButton />
      </header>

      {items.length === 0 ? (
        <p className={cardCls("deep", "none", "p-8 text-center text-ink-soft")}>
          Сегодня пока никого. Нажмите «Новый старейшина» — запись занимает около 15 минут.
        </p>
      ) : (
        <ul className={groupListCls}>
          {items.map((it) => (
            <li key={it.familyId} className="flex flex-wrap items-center gap-4 p-4 sm:flex-nowrap sm:gap-6">
              {it.photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- подписанная ссылка Storage на час
                <img src={it.photoUrl} alt="" className="size-16 shrink-0 rounded-card object-cover sm:size-20" />
              ) : (
                <div aria-hidden className="flex size-16 shrink-0 items-center sm:size-20 justify-center rounded-card border border-dashed border-line text-4xl text-muted">
                  ☺
                </div>
              )}
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p className="font-serif text-2xl break-words">
                  {it.name}
                  {it.birthYear ? <span className="text-muted"> · {it.birthYear}</span> : null}
                </p>
                <p className="flex flex-wrap gap-x-4 text-base text-ink-soft">
                  <span>{time(it.lastAt)}</span>
                  <span className={it.consent ? "text-success" : "text-warning"}>{it.consent ? "✓ согласие" : "нет согласия"}</span>
                  <span>{it.archive ? `✓ в архив ${org.of}` : "без архива"}</span>
                  {it.volunteer && <span>волонтёр: {it.volunteer}</span>}
                </p>
                <div className="text-base">
                  <StoriesBadge s={it.stories} />
                </div>
              </div>
              <Link href={`/kiosk/session/${it.familyId}`} className={`${kGhost} w-full sm:w-auto`}>
                {it.stories.total + it.stories.skipped > 0 ? "Продолжить" : "Начать"}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
