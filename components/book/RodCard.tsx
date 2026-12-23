"use client";
// Р5г (флаг rod_v1, docs/v3/ROD.md §6): Род на карточке древа. Свой человек — «Скрыть от Рода», «Умер, год неизвестен», подсказки родни;
// чужой — «Уточнить…» и «Кем приходится». Данные готовит страница древа: нет входа владельца или соавтора — здесь пусто.
import Link from "next/link";
import { useState } from "react";
import { buttonCls } from "@/components/ui/Button";
import { useT } from "@/lib/i18n/client";
import { HINT_MAX_CHARS } from "@/lib/tree/rod-ops";
import type { FamilyCard } from "@/lib/tree/layers";
import type { TreeNode } from "@/lib/tree/layout";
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

/** Человек из книги другой семьи: править его нельзя, подсказать можно. Просьбу «убрать» передаст и соавтор. */
export function RodForeignActions({ card, rod, canManage, canHint, busy, onAct }: { card: FamilyCard; rod: TreeRod; canManage: boolean; canHint: boolean; busy: boolean; onAct: Send }) {
  const { t } = useT();
  const [open, setOpen] = useState<"hint" | "remove" | null>(null);
  const [text, setText] = useState("");
  const theirs = card.books.filter((b) => !rod.mine.includes(b.familyId));
  const at = theirs.find((b) => b.familyId === card.from) ?? theirs[0];
  if (!at) return null;
  const cancel = (
    <button type="button" className={secondary} disabled={busy} onClick={() => setOpen(null)}>
      {t("tree.cancel")}
    </button>
  );
  return (
    <div className="flex flex-col gap-3" data-testid="rod-foreign">
      {canManage && rod.kinHref && (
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

/** Пунктир «родня»: этих людей соединял кто-то, кого в древе Рода нет. Подпись — рядом с линией, для диктора — на самой карточке. */
export function RodDashes({ dashed, centre }: { dashed: { a: string; b: string }[]; centre: (id: string) => { x: number; y: number } | null }) {
  const { t } = useT();
  return dashed.map(({ a, b }) => {
    const [p, q] = [centre(a), centre(b)];
    if (!p || !q) return null;
    return (
      <g key={`${a} ${b}`} data-testid="rod-dash">
        <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} className="stroke-muted" strokeWidth={2} strokeDasharray="2 8" strokeLinecap="round" />
        <text x={(p.x + q.x) / 2} y={(p.y + q.y) / 2 - 6} textAnchor="middle" className="fill-ink-soft text-[11px]">
          {t("rt.kin")}
        </text>
      </g>
    );
  });
}
