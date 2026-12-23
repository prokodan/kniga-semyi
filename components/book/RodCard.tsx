"use client";
// Р5г (флаг rod_v1, docs/v3/ROD.md §6): Род на карточке древа. Свой человек — «Скрыть от Рода», «Умер, год неизвестен», подсказки родни;
// чужой — «Уточнить…» и «Кем приходится». Данные готовит страница древа: нет входа владельца или соавтора — здесь пусто.
import Link from "next/link";
import { useState } from "react";
import { buttonCls } from "@/components/ui/Button";
import { useT } from "@/lib/i18n/client";
import { HINT_MAX_CHARS } from "@/lib/tree/rod-ops";
import type { FamilyCard } from "@/lib/tree/layers";
import { CARD, type TreeNode } from "@/lib/tree/layout";
import type { RodCardOp, TreeRod, TreeRodOwn } from "@/lib/tree/rod-ops";

const primary = buttonCls("primary", "md", "text-lg");
const secondary = buttonCls("secondary", "md", "text-lg");
type Send = (op: RodCardOp) => Promise<boolean>;

/** «Родня подсказывает: …» — над карточкой и над её правкой. */
export function RodHints({ n, own, busy, onAct }: { n: TreeNode; own: TreeRodOwn; busy: boolean; onAct: Send }) {
  const { t } = useT();
  return own.hints
    .filter((h) => h.personId === n.id)
    .map((h) => (
      <div key={h.id} className="flex flex-col gap-3 rounded-card border border-gold bg-paper-deep p-4" data-testid="rod-hint">
        <p className="break-words whitespace-pre-line">{t("rt.hint.says", { text: h.text })}</p>
        <div className="flex flex-wrap gap-3">
          <button type="button" className={secondary} disabled={busy} onClick={() => void onAct({ op: "hint.answer", id: h.id, ok: true })} data-testid="rod-hint-done">
            {t("rt.hint.done")}
          </button>
          <button type="button" className={secondary} disabled={busy} onClick={() => void onAct({ op: "hint.answer", id: h.id, ok: false })}>
            {t("rt.hint.reject")}
          </button>
        </div>
      </div>
    ));
}

/** Свой человек: видит ли его Род */
export function RodOwnActions({ n, own, busy, onAct }: { n: TreeNode; own: TreeRodOwn; busy: boolean; onAct: Send }) {
  const { t } = useT();
  const hidden = own.hidden.includes(n.id);
  const dead = own.deceased.includes(n.id);
  const g = n.gender ?? "n";
  return (
    <div className="flex flex-col gap-3" data-testid="rod-own">
      {hidden && (
        <p className="text-ink-soft" data-testid="rod-hidden-note">
          {t("rt.hide.note")}
        </p>
      )}
      {!n.deathYear && dead && <p className="text-ink-soft">{t(`rt.dead.${g}`)}</p>}
      <div className="flex flex-wrap gap-3">
        {own.canManage && (
          <button type="button" className={secondary} disabled={busy} onClick={() => void onAct({ op: "hide", person: n.id, on: !hidden })} data-testid="rod-hide">
            {t(hidden ? "rt.unhide" : "rt.hide")}
          </button>
        )}
        {!n.deathYear && (
          <button type="button" className={secondary} disabled={busy} onClick={() => void onAct({ op: "deceased", person: n.id, on: !dead })} data-testid="rod-deceased">
            {dead ? t("rt.undead") : t(`rt.dead.${g}`)}
          </button>
        )}
      </div>
    </div>
  );
}

/** Человек из книги другой семьи: править его нельзя, подсказать и передать просьбу «уберите меня» может владелец; соавтор только смотрит (#1798). */
export function RodForeignActions({ card, rod, canManage, canHint, busy, onAct }: { card: FamilyCard; rod: TreeRod; canManage: boolean; canHint: boolean; busy: boolean; onAct: Send }) {
  const { t } = useT();
  const [open, setOpen] = useState<"hint" | "remove" | null>(null);
  const [text, setText] = useState("");
  const theirs = card.books.filter((b) => !rod.mine.includes(b.familyId));
  const at = theirs.find((b) => b.familyId === card.from) ?? theirs[0];
  if (!at || !canManage) return null;
  const cancel = (
    <button type="button" className={secondary} disabled={busy} onClick={() => setOpen(null)}>
      {t("tree.cancel")}
    </button>
  );
  return (
    <div className="flex flex-col gap-3" data-testid="rod-foreign">
      {rod.kinHref && (
        <Link href={`${rod.kinHref}&person=${at.personId}&of=${at.familyId}`} className={`${secondary} text-center`} data-testid="rod-kin">
          {t("rt.kin.set")}
        </Link>
      )}
      {open === null && (
        <div className="flex flex-wrap gap-3">
          {canHint && (
            <button type="button" className={secondary} disabled={busy} onClick={() => setOpen("hint")} data-testid="rod-refine">
              {t("rt.hint.open")}
            </button>
          )}
          <button type="button" className={secondary} disabled={busy} onClick={() => setOpen("remove")} data-testid="rod-remove">
            {t("rt.away.ask")}
          </button>
        </div>
      )}
      {open === "hint" && (
        <form
          className="flex flex-col gap-3 rounded-card border border-line p-4"
          onSubmit={(e) => {
            e.preventDefault();
            void onAct({ op: "hint", to: { familyId: at.familyId, personId: at.personId }, text, rod: rod.rodId });
          }}
        >
          <label className="flex flex-col gap-2">
            <span className="font-serif text-xl">{t("rt.hint.q")}</span>
            <span className="text-ink-soft">{t("rt.hint.text")}</span>
            <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={HINT_MAX_CHARS} rows={4} required disabled={busy} className="w-full rounded-card border border-line bg-paper px-4 py-3 text-lg text-ink focus:border-ink focus:outline-none" data-testid="rod-hint-text" />
          </label>
          <div className="flex flex-wrap gap-3">
            <button type="submit" className={primary} disabled={busy || !text.trim()} data-testid="rod-hint-send">
              {busy ? t("tree.saving") : t("rt.hint.send")}
            </button>
            {cancel}
          </div>
        </form>
      )}
      {open === "remove" && (
        <div className="flex flex-col gap-3 rounded-card border border-line p-4" data-testid="rod-remove-sure">
          <p>{t("rt.away.sure")}</p>
          <div className="flex flex-wrap gap-3">
            <button type="button" className={primary} disabled={busy} onClick={() => void onAct({ op: "remove", to: theirs.map(({ familyId, personId }) => ({ familyId, personId })) })} data-testid="rod-remove-yes">
              {t("rt.away.yes")}
            </button>
            {cancel}
          </div>
        </div>
      )}
    </div>
  );
}

/** Пунктир «родня»: этих людей соединял кто-то, кого в древе Рода нет. Идёт от карточки к карточке, подпись — в промежутке над нижней. */
export function RodDashes({ dashed, at }: { dashed: { a: string; b: string }[]; at: (id: string) => { x: number; y: number } | undefined }) {
  const { t } = useT();
  return dashed.map(({ a, b }) => {
    const [up, low] = [at(a), at(b)].sort((m, n) => (m?.y ?? 0) - (n?.y ?? 0));
    if (!up || !low) return null;
    const [x1, x2, bottom] = [up.x + CARD.w / 2, low.x + CARD.w / 2, up.y + CARD.h];
    // один ряд — дугой под карточками; разные — от низа верхней к верху нижней
    const flat = low.y < bottom;
    const near = flat ? 0.5 : 1 - Math.min(0.5, CARD.label / (low.y - bottom));
    const [x, y] = flat ? [(x1 + x2) / 2, bottom + CARD.label] : [x1 + (x2 - x1) * near, bottom + (low.y - bottom) * near];
    return (
      <g key={`${a} ${b}`} data-testid="rod-dash">
        <path d={flat ? `M${x1} ${bottom} Q${x} ${bottom + CARD.label * 2} ${x2} ${bottom}` : `M${x1} ${bottom} L${x2} ${low.y}`} fill="none" className="stroke-muted" strokeWidth={2} strokeDasharray="2 8" strokeLinecap="round" />
        <text x={x} y={y + 4} textAnchor="middle" className="fill-ink-soft stroke-paper text-[13px]" strokeWidth={6} paintOrder="stroke">
          {t("rt.kin")}
        </text>
      </g>
    );
  });
}
