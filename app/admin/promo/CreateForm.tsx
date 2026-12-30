"use client";
// Л1f: «Новая кампания» — минимум полей, умолчания решений 16.12 (кампания — 50 использований и 30 дней; личный и подарок —
// одно использование). Личные коды и подарки показываются один раз — после создания, здесь же.
import { useState } from "react";
import { btnCls, btnGhostCls, inputCls } from "@/components/admin/ui";
import { ActionForm, RepeatKey, SubmitButton, useAnswer } from "@/components/ui/form";
import { useLast } from "@/components/admin/useLast";
import { createPromoAction, type CreatePromoState } from "./actions";

const label = "flex flex-col gap-1 text-sm";
const check = "flex min-h-12 items-center gap-3";

type Props = { groups: readonly { id: string; title: string }[]; gifts: { id: string; title: string; print: boolean }[] };

export function CreateForm(props: Props) {
  const [state, form] = useAnswer<CreatePromoState | null>(createPromoAction, null);
  // отказ — введённое на месте; получилось — поля пустые и ключ новый: второе нажатие не выпустит ещё один набор
  const made = useLast(state?.ok ? state.id : null);
  const [copied, setCopied] = useState<string | null>(null);

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(text);
    } catch {
      setCopied(null);
    }
  };

  return (
    <ActionForm {...form} keep className="flex flex-col gap-3" data-testid="promo-create">
      <Fields key={made} {...props} />

      <SubmitButton busy="create" className={btnCls}>
        Создать
      </SubmitButton>

      {state && (
        <div role="status" className={`flex flex-col gap-2 rounded-card border p-3 ${state.ok ? "border-success" : "border-danger"}`} data-testid="promo-created">
          <p className={state.ok ? "text-success" : "text-danger"}>{state.message}</p>
          {state.campaignCode && (
            <p className="flex flex-wrap items-center gap-2">
              Код: <span className="font-mono text-lg">{state.campaignCode}</span>
              <button type="button" className={btnGhostCls} onClick={() => void copy(state.link ?? "")}>
                {copied === state.link ? "Ссылка скопирована ✓" : "Скопировать ссылку"}
              </button>
            </p>
          )}
          {state.codes && state.codes.length > 0 && (
            <>
              <ul className="flex flex-col gap-1 font-mono text-lg" data-testid="promo-codes">
                {state.codes.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
              <button type="button" className={btnGhostCls} onClick={() => void copy(state.codes!.join("\n"))}>
                {copied === state.codes!.join("\n") ? "Скопировано ✓" : "Скопировать коды"}
              </button>
              {state.mailed ? <p className="text-sm text-muted">Первый код отправлен письмом.</p> : null}
            </>
          )}
        </div>
      )}
    </ActionForm>
  );
}

function Fields({ groups, gifts }: Props) {
  const [kind, setKind] = useState<"campaign" | "personal" | "gift">("campaign");
  const [discountKind, setDiscountKind] = useState("pct");
  const [giftSku, setGiftSku] = useState(gifts[0]?.id ?? "");
  const [freePrint, setFreePrint] = useState(false);
  const full = kind === "gift" || discountKind === "free";
  const giftIsPrint = gifts.find((g) => g.id === giftSku)?.print ?? false;

  return (
    <>
      <RepeatKey name="repeat" />
      <fieldset className="flex flex-wrap gap-2">
        <legend className="mb-1 text-sm text-muted">Тип</legend>
        {(
          [
            ["campaign", "Кампания (один код на многих)"],
            ["personal", "Личные одноразовые"],
            ["gift", "Подарок 100 %"],
          ] as const
        ).map(([id, title]) => (
          <label key={id} className={`${check} rounded-button border px-3 ${kind === id ? "border-ink" : "border-line"}`}>
            <input type="radio" name="kind" value={id} checked={kind === id} onChange={() => setKind(id)} className="size-5 accent-seal" />
            {title}
          </label>
        ))}
      </fieldset>

      <label className={label}>
        Название (видно только в админке)
        <input name="title" required maxLength={80} className={inputCls} placeholder="Зима-2027, носители, партнёр …" />
      </label>

      {kind === "gift" ? (
        <label className={label}>
          Что дарим
          <select name="giftSku" value={giftSku} onChange={(e) => setGiftSku(e.target.value)} className={inputCls}>
            {gifts.map((g) => (
              <option key={g.id} value={g.id}>
                {g.title}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <>
          <div className="flex flex-wrap items-end gap-2">
            <label className={label}>
              Скидка
              <select name="discountKind" value={discountKind} onChange={(e) => setDiscountKind(e.target.value)} className={inputCls}>
                <option value="pct">%</option>
                <option value="kzt">₸</option>
                <option value="free">100 %</option>
              </select>
            </label>
            {discountKind !== "free" && (
              <label className={label}>
                {discountKind === "pct" ? "Сколько %" : "Сколько ₸"}
                <input name="value" inputMode="numeric" required className={inputCls} placeholder={discountKind === "pct" ? "20" : "3000"} />
              </label>
            )}
          </div>
          <fieldset className="flex flex-wrap gap-2">
            <legend className="mb-1 text-sm text-muted">На что (ничего не отмечено — на всё)</legend>
            {groups.map((g) => (
              <label key={g.id} className={`${check} rounded-button border border-line px-3`}>
                <input type="checkbox" name="skus" value={g.id} className="size-5 accent-seal" />
                {g.title}
              </label>
            ))}
          </fieldset>
        </>
      )}

      {((kind !== "gift" && full) || (kind === "gift" && giftIsPrint)) && (
        <label className={`${check} rounded-button border border-warning px-3`}>
          <input type="checkbox" name="allowFreePrint" checked={freePrint} onChange={(e) => setFreePrint(e.target.checked)} className="size-5 accent-seal" />
          <span>
            Разрешить 100 % на печать. <strong className="text-warning">Печать — живые деньги типографии и доставки</strong>: без галочки 100 % на печать не
            действует.
          </span>
        </label>
      )}

      <div className="grid gap-2 sm:grid-cols-3">
        <label className={label}>
          Срок, дней
          <input name="days" inputMode="numeric" defaultValue={kind === "campaign" ? "30" : ""} key={`d-${kind}`} className={inputCls} placeholder="без срока" />
        </label>
        <label className={label}>
          Лимит использований кода
          <input name="maxUses" inputMode="numeric" defaultValue={kind === "campaign" ? "50" : "1"} key={`u-${kind}`} className={inputCls} />
        </label>
        <label className={label}>
          Бюджет, ₸ (по желанию)
          <input name="budget" inputMode="numeric" className={inputCls} placeholder="без бюджета" />
        </label>
      </div>

      <label className={check}>
        <input type="checkbox" name="firstPurchase" className="size-5 accent-seal" />
        Только первая покупка семьи
      </label>

      {kind === "campaign" ? (
        <label className={label}>
          Код (латиница, цифры, дефис; пусто — придумаем)
          <input name="code" maxLength={24} autoCapitalize="characters" className={inputCls} placeholder="ZIMA2027" />
        </label>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          <label className={label}>
            Сколько кодов
            <input name="count" inputMode="numeric" defaultValue="1" className={inputCls} />
          </label>
          <label className={label}>
            Привязать к почте (по желанию; в базе — только хэш)
            <input name="email" type="email" autoComplete="off" className={inputCls} placeholder="name@example.com" />
          </label>
          <label className={check}>
            <input type="checkbox" name="sendMail" defaultChecked className="size-5 accent-seal" />
            Отправить код на эту почту
          </label>
          <label className={label}>
            Язык письма с кодом
            <select name="mailLang" defaultValue="ru" className={inputCls}>
              <option value="ru">Русский</option>
              <option value="en">English</option>
              <option value="kk">Қазақша</option>
              <option value="ko">한국어</option>
              <option value="uk">Українська</option>
              <option value="tr">Türkçe</option>
            </select>
          </label>
        </div>
      )}

      {full && (
        <label className={`${check} rounded-button border border-warning px-3`}>
          <input type="checkbox" name="confirm" value="yes" required className="size-5 accent-seal" />
          <span>Да, отдаём бесплатно: семья с этим кодом не платит ничего. Выключить код можно, вернуть уже оплаченное им — нет.</span>
        </label>
      )}
    </>
  );
}
