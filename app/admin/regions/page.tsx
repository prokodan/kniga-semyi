// /admin/regions — А2г: регионы данных, только чтение. Какие регионы есть (eu сейчас; kz1, ru1 — позже), сколько семей в
// каждом (число < 3 — «<3», порог k), регион по умолчанию для новых семей по стране (region_defaults).
// А5-1 (флаг staff_v1): суперадмин меняет регион по умолчанию по стране здесь же (только активные регионы, право
// platform_manage); «перевезти семью» — кнопка в карточке семьи в /admin/families (А6). Подробно — docs/REGIONS.md.
// Ф5 (#1717, флаг regions_v1): там же — «Кому пора переезжать»: письмо семьям и переезд выбранных книг (_ui/MoveQueue.tsx).
// Вход — /admin (PIN или сотрудник кодом на почту).
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Badge, Notice, Section, btnGhostCls, inputCls } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { allowed } from "@/lib/authz/server";
import { staffOn } from "@/lib/staff/server";
import { activeRegions } from "@/lib/regions";
import { setRegionDefaultAction } from "./actions";
import { MoveQueue } from "./_ui/MoveQueue";
import { moveQueue } from "@/lib/regions/move/server";
import { getDbOrNull } from "@/lib/db";
import { countFamiliesByRegion, readRegionDefaults } from "@/lib/db/regions";
import { regionOptions } from "@/lib/family-region";
import { closedCountryTotals, countryGateOn } from "@/lib/regions/country-gate-server";
import { defaultRegionFor, defaultsMap, kCount, regionInfo } from "@/lib/regions";
import { regionsHealth } from "@/lib/regions/server";
import { dataRegion } from "@/lib/hosting";
import { isAdmin, isAdminConfigured } from "../ai/_lib/session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Где хранятся данные · админка · Книга семьи", robots: { index: false, follow: false } };

type Search = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function RegionsPage({ searchParams }: { searchParams: Search }) {
  if (!isAdminConfigured() || !(await isAdmin())) redirect("/admin");
  const sp = await searchParams;
  // А5-1: правка региона по умолчанию — суперадмин (platform_manage) при staff_v1; остальным — только просмотр
  const canEdit = staffOn() && (await allowed("staff", { action: "platform_manage" }));
  const active = activeRegions();

  // С1 (флаг country_gate_v1): новые страны в списке и счётчик экрана «пока не открылись»
  const gate = countryGateOn();
  const closed = gate ? await closedCountryTotals(30) : null;

  // Ф5 (#1717): список переезда — суперадмину, когда маршрутизация включена и есть куда везти
  const targets = canEdit && regionsHealth().routing ? active.filter((r) => r.id !== dataRegion()) : [];
  const queues = await Promise.all(targets.map(async (r) => ({ id: r.id, name: r.name, queue: await moveQueue(r.id) })));

  const db = getDbOrNull();
  const [rows, counts] = db ? await Promise.all([readRegionDefaults(db, { fresh: true }), countFamiliesByRegion(db)]) : [null, null];
  const health = regionsHealth();
  const defaults = defaultsMap(rows);
  const countOf = new Map((counts ?? []).map((c) => [c.region_id, c.families]));

  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col gap-4 px-4 py-6 sm:px-6">
      <header className="flex min-h-14 items-center justify-between gap-3 border-b border-line pb-3">
        <div>
          <p className="text-xs tracking-widest text-muted uppercase">Книга семьи · админка</p>
          <h1 className="font-serif text-2xl">Где хранятся данные</h1>
        </div>
      </header>

      {one(sp.ok) ? <Notice tone="ok">{one(sp.ok)}</Notice> : null}
      {one(sp.err) ? <Notice tone="err">{one(sp.err)}</Notice> : null}
      <Notice tone="info">
        {canEdit ? "Регион по умолчанию меняется ниже (только работающие регионы); перевоз семьи — в карточке семьи." : "Только просмотр."} Этот сайт — регион «{health.server}», площадка{" "}
        {health.hosting}; маршрутизация по региону данных {health.routing ? "включена (regions_v1)" : "выключена — всё идёт в eu"}.
      </Notice>
      {!db ? <Notice tone="err">База не настроена — счётчиков и таблицы по странам нет.</Notice> : null}
      {db && !counts ? <Notice tone="err">Колонки families.data_region ещё нет — миграция не применена.</Notice> : null}

      <Section title="Регионы" hint="Семьи без демо. Меньше трёх — «<3», чтобы по маленькому региону нельзя было узнать семью.">
        <ul className="flex flex-col gap-2">
          {health.registry.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2 last:border-b-0">
              <div className="flex flex-col">
                <span className="font-medium">{regionInfo(r.id)?.name ?? r.id}</span>
                <span className="text-sm text-muted">id: {r.id}</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge tone={r.status === "active" ? "ok" : "off"}>{r.status === "active" ? "работает" : "планируется"}</Badge>
                <Badge tone={r.configured ? "ok" : "off"}>{r.configured ? "окружение задано" : "окружения нет"}</Badge>
                <span className="min-w-16 text-right tabular-nums">{counts ? `${kCount(countOf.get(r.id) ?? 0)} сем.` : "—"}</span>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="defaults" title="Регион по умолчанию по стране" hint="Куда попадёт новая семья по стране рассказчика. Страны нет в таблице — строка «Другая страна»; регион не работает — eu.">
        <ul className="flex flex-col gap-2">
          {regionOptions(gate).map((o) => {
            const set = defaults.get(o.id);
            const effective = defaultRegionFor(o.id, defaults);
            return (
              <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2 last:border-b-0">
                <span>
                  {o.label} <span className="text-sm text-muted">({o.id})</span>
                </span>
                <span className="tabular-nums">
                  {effective}
                  {set && set !== effective ? <span className="text-sm text-muted"> · в таблице {set}, регион не работает</span> : null}
                  {!set && rows ? <span className="text-sm text-muted"> · строки нет</span> : null}
                </span>
                {canEdit ? (
                  <ActionForm action={setRegionDefaultAction} className="flex gap-2" data-region-form={o.id}>
                    <input type="hidden" name="country" value={o.id} />
                    <select name="region" defaultValue={effective} className={inputCls} aria-label={`Регион для ${o.label}`}>
                      {active.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.id}
                        </option>
                      ))}
                    </select>
                    <SubmitButton busy="save" className={btnGhostCls}>
                      Сохранить
                    </SubmitButton>
                  </ActionForm>
                ) : null}
              </li>
            );
          })}
        </ul>
      </Section>

      {queues.map((x) => (
        <MoveQueue key={x.id} to={x.id} name={x.name} queue={x.queue} />
      ))}

      {gate ? (
        <Section title="Экран «Пока не открылись»" hint="Сколько раз его показали за 30 дней: только страна и день, без имён, почты, телефона и IP.">
          {closed === null ? (
            <p className="text-muted">Счётчик недоступен.</p>
          ) : closed.length === 0 ? (
            <p className="text-muted">Пока ни разу.</p>
          ) : (
            <ul className="flex flex-col gap-2" data-testid="closed-countries">
              {closed.map((c) => (
                <li key={c.country} className="flex justify-between gap-2">
                  <span>{regionOptions(true).find((o) => o.id === c.country)?.label ?? c.country}</span>
                  <span className="tabular-nums">{c.shown}</span>
                </li>
              ))}
            </ul>
          )}
        </Section>
      ) : null}
    </main>
  );
}
