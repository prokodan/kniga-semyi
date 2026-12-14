"use client";
// #306: галочка «Согласен» + «Оплатить (демо)» → POST /api/families/<токен>/langs/add { lang, agree: true }.
import Link from "next/link";
import { useState } from "react";
import { useEarlyFields } from "@/components/ui/useEarlyFields";
import { buttonCls, MAIN } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import { SHOP_V3 } from "@/components/ui/v3/shop";

export function AddLangForm({ token, lang, name, price, v3 = false }: { token: string; lang: string; name: string; price: string; /** Д3c: флаг design_v3 */ v3?: boolean }) {
  const [agree, setAgree] = useState(false);
  // #1243: галочка, поставленная до гидрации, — в состояние (кнопка оплаты включается по ней)
  const early = useEarlyFields((_, value) => setAgree(value === "true"));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ queued: number } | null>(null);
  const enc = encodeURIComponent(token);

  async function pay() {
    if (!agree || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/families/${enc}/langs/add`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ lang, agree: true }),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string; queued?: number };
      if (!res.ok) throw new Error(data.message ?? "Не получилось. Попробуйте ещё раз.");
      setDone({ queued: data.queued ?? 0 });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Нет связи. Проверьте интернет и попробуйте ещё раз.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="flex flex-col gap-3">
        <section className={v3 ? SHOP_V3.cardOwned : cardCls("paper", "md", "flex flex-col gap-1", "border-jade/40")}>
          <p className="text-sm tracking-widest text-jade uppercase">Оплачено (демо) ✓</p>
          <p className={v3 ? SHOP_V3.h3 : "font-serif text-2xl"}>Язык добавлен: {name}</p>
          <p className="text-ink-soft">
            {done.queued > 0 ? `Переводим готовые главы (${done.queued}) — это займёт несколько минут.` : "Новые главы сразу будут с этим переводом."}
          </p>
        </section>
        <Link href={`/f/${enc}`} className={v3 ? SHOP_V3.primary : buttonCls("primary", "lg", `button w-full ${MAIN}`)}>
          К книге
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <label className={v3 ? "press flex min-h-14 cursor-pointer items-center gap-3 rounded-card-v3 border border-line bg-paper px-5 py-3 text-lg has-[:checked]:border-walnut" : cardCls("paper", "none", "press flex min-h-14 cursor-pointer items-center gap-3 px-4 py-3 text-lg text-ink has-[:checked]:border-ink")}>
        <input ref={early} type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className={v3 ? "size-6 shrink-0 accent-copper" : "size-5 shrink-0 accent-seal"} />
        <span>Согласен</span>
      </label>
      {error && <p className={cardCls("paper", "md", "text-danger", "border-danger/40")}>{error}</p>}
      <button data-testid="lang-pay"
        type="button"
        onClick={() => void pay()}
        disabled={!agree || busy}
        className={v3 ? SHOP_V3.primary : buttonCls("primary", "lg", `w-full ${MAIN}`)}
      >
        {busy ? "Оформляем…" : `Оплатить ${price} (демо)`}
      </button>
      <p className="text-center text-sm text-muted">Демо: деньги не списываются</p>
    </div>
  );
}
