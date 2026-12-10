// /admin/regions — А2г: регионы данных, только чтение. Какие регионы есть (eu сейчас; kz1, ru1 — позже), сколько семей в
// каждом (число < 3 — «<3», порог k), регион по умолчанию для новых семей по стране (region_defaults).
// Изменение — НЕ здесь: регион по умолчанию и «перевезти семью / пачку» — суперадминка (А5 / А6). Подробно — docs/REGIONS.md.
// Вход по ADMIN_PIN — та же cookie, что у /admin.
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Badge, Notice, Section } from "@/components/admin/ui";
import { getDbOrNull } from "@/lib/db";
import { countFamiliesByRegion, readRegionDefaults } from "@/lib/db/regions";
import { REGION_OPTIONS } from "@/lib/family-region";
import { defaultRegionFor, defaultsMap, kCount, regionInfo } from "@/lib/regions";
import { regionsHealth } from "@/lib/regions/server";
import { isAdmin, isAdminConfigured } from "../ai/_lib/session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Регионы · админка · Книга семьи", robots: { index: false, follow: false } };

export default async function RegionsPage() {
  if (!isAdminConfigured() || !(await isAdmin())) redirect("/admin");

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
          <h1 className="font-serif text-2xl">Регионы данных</h1>
        </div>
        <Link href="/admin" className="flex min-h-12 items-center rounded-button border border-line bg-paper px-4">
          ← Пульт
        </Link>
      </header>

      <Notice tone="info">
        Только просмотр. Регион по умолчанию и перевоз семей меняются в суперадминке (позже). Этот сайт — регион «{health.server}», площадка{" "}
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

      <Section title="Регион по умолчанию по стране" hint="Куда попадёт новая семья по стране рассказчика. Страны нет в таблице — строка «Другая страна»; регион не работает — eu.">
        <ul className="flex flex-col gap-2">
          {REGION_OPTIONS.map((o) => {
            const set = defaults.get(o.id);
            const effective = defaultRegionFor(o.id, defaults);
            return (
              <li key={o.id} className="flex items-center justify-between gap-2 border-b border-line pb-2 last:border-b-0">
                <span>
                  {o.label} <span className="text-sm text-muted">({o.id})</span>
                </span>
                <span className="tabular-nums">
                  {effective}
                  {set && set !== effective ? <span className="text-sm text-muted"> · в таблице {set}, регион не работает</span> : null}
                  {!set && rows ? <span className="text-sm text-muted"> · строки нет</span> : null}
                </span>
              </li>
            );
          })}
        </ul>
      </Section>
    </main>
  );
}
