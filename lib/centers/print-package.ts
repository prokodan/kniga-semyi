import "server-only";
// П6 (флаг print_partners_v1, docs/v3/PRINT.md §7 «Центры»): печать в пакете центра. Правила и расчёт — те же, что у семьи (lib/print/price),
// область — center: режим «фиксированная» или «по тарифу», книга до packagePages страниц; комплект с аудиокнигой — плюс setExtraKzt.
// Цена по договору центра сильнее общей, но только пока нам остаётся наименьшая прибыль. Счёт — снимок строк, купленная единица — штука на
// балансе: поменялись правила — ни то, ни другое не пересчитывается. Чисел здесь нет: они в настройках печати и в прайсе центра.
import { printPartnersOn } from "@/lib/print/on";
import { printPricing } from "@/lib/print/price";
import { printRules } from "@/lib/print/price/settings";
import { HOME_COUNTRY, type PrintPages } from "@/lib/print/types";
import type { OrgPriceRow } from "@/lib/types";
import { PRINT_SKU, SET_SKU, withPackage } from "./prices";

type Row = Pick<OrgPriceRow, "sku" | "amountKzt" | "minQty" | "own">;
/** Правило пакета одно на все центры: печатаем в одной стране и одним видом. */
const PACKAGE = { scope: "center", country: HOME_COUNTRY, kind: "standard" } as const;
/** Пакет считаем по самой толстой книге, которая в него входит. */
const thickest = (total: number): PrintPages => ({ total, bw: total, color: 0, photo: 0, blank: 0 });

const warned = new Set<string>();
/** Команде — раз на экземпляр: прайс читают на каждом экране, а чинить договор надо один раз. Центр — его кодом, без имени и цен. */
function warn(orgId: string, sku: string): void {
  const key = `${orgId}:${sku}`;
  if (warned.has(key)) return;
  warned.add(key);
  console.error(`[centers] пакет печати: прибыль ниже наименьшей, не продаём (${key})`);
  void import("@/lib/privacy/server").then((m) => m.sendAccessAlert(`Печать для центров: по договору центра ${orgId} прибыль ниже наименьшей, печать ему сейчас не продаётся. Поправьте цену договора или настройки: Админка → Печать → Цены.`)).catch(() => undefined);
}

/** Строки прайса с печатью по нынешним правилам. Флаг выключен или правил нет — строки прежние. */
export async function packageRows(orgId: string, rows: Row[]): Promise<Row[]> {
  const pricing = printPartnersOn() ? printPricing() : null;
  const rule = pricing ? await printRules()?.live(PACKAGE.scope, PACKAGE.country, PACKAGE.kind) : null;
  if (!pricing || !rule?.packagePages) return rows;
  const ask = { ...PACKAGE, copies: 1, pages: [thickest(rule.packagePages)] };
  const extra = rule.setExtraKzt;

  const [now] = await pricing.preview(ask);
  const print = now?.price.state === "ok" ? now.price.firstKzt : null;

  // закрыли печать или остановили партнёра — не продаём и по договору
  const open = now?.price.state === "ok" || (now?.price.state === "review" && now.parts !== null);
  const fits = async (sku: string, kzt: number): Promise<boolean> => {
    if (!open || kzt <= 0) return false;
    const [own] = await pricing.preview({ ...ask, rule: { ...rule, mode: "fixed", fixedKzt: kzt, fixedCopyKzt: kzt } });
    const ok = (own?.parts?.profitKzt ?? -1) >= rule.minProfitKzt;
    if (!ok) warn(orgId, sku);
    return ok;
  };
  const own: Row[] = [];
  for (const r of rows) {
    if (!r.own) continue;
    if (r.sku === PRINT_SKU && (await fits(r.sku, r.amountKzt))) own.push(r);
    if (r.sku === SET_SKU && extra !== null && (await fits(r.sku, r.amountKzt - extra))) own.push(r);
  }
  return withPackage(rows, { print, set: print !== null && extra !== null ? print + extra : null }, own);
}

/** Сколько страниц входит в пакет. null — правил нет: отметку «дороже пакета» не ставим. */
export async function packagePages(): Promise<number | null> {
  return (await printRules()?.live(PACKAGE.scope, PACKAGE.country, PACKAGE.kind))?.packagePages ?? null;
}
