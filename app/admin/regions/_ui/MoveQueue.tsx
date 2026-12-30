// Ф5 (#1717, флаг regions_v1): «Кому пора переезжать» — книги страны, которые остались в прежнем регионе. Имён нет: обезличенная подпись,
// второе согласие, письмо и состояние прошлого переезда. Кнопки — move-actions.ts (нужен свежий код из почты).
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { Badge, Notice, Section, btnCls, btnGhostCls, fmtTime, inputCls } from "@/components/admin/ui";
import { anonLabel } from "@/lib/privacy/label";
import { pseudoSalt } from "@/lib/privacy/pseudo";
import { MOVE_STATE_RU, type MoveState } from "@/lib/regions/move-bridge";
import type { MoveQueue as Queue } from "@/lib/regions/move/server";
import { moveQueueAction } from "../move-actions";

/** #1715: без «есть» переезд ответит отказом. */
const CONSENT_RU = { given: "есть", none: "нет", withdrawn: "отозвано" } as const;

export function MoveQueue({ to, name, queue }: { to: string; name: string; queue: Queue | null }) {
  return (
    <Section
      id="move"
      title={`Кому пора переезжать: ${name}`}
      hint="Книги семей этой страны, которые ещё лежат в прежнем регионе. Сначала согласие и письмо, потом переезд — порядок в docs/KZ1_MOVE.md. За сутки — не больше трёх книг."
    >
      {!queue ? (
        <Notice tone="err">Список недоступен: нет прямого подключения к базе.</Notice>
      ) : queue.rows.length === 0 ? (
        <p className="text-muted">Все на месте — перевозить некого.</p>
      ) : (
        <ActionForm action={moveQueueAction} className="flex flex-col gap-4" data-testid="move-queue">
          <input type="hidden" name="to" value={to} />
          <ul className="flex flex-col gap-2">
            {queue.rows.map((r) => (
              <li key={r.id} className="border-b border-line pb-2 last:border-b-0">
                <label className="flex min-h-12 items-start gap-3">
                  <input type="checkbox" name="family" value={r.id} disabled={r.heldByCenter} className="mt-1 size-6 shrink-0" />
                  <span className="flex flex-col gap-1">
                    <span className="font-medium">{anonLabel(r.id, pseudoSalt())}</span>
                    <span className="text-sm text-muted">
                      второе согласие: {CONSENT_RU[r.crossBorder]} · письмо: {r.noticeAt ? fmtTime(r.noticeAt) : "не отправляли"}
                      {r.state ? ` · переезд: ${MOVE_STATE_RU[r.state as MoveState] ?? r.state}${r.reason ? ` (${r.reason})` : ""}` : ""}
                    </span>
                    {r.heldByCenter ? <Badge tone="off">книга у центра — едет вместе с ним</Badge> : null}
                  </span>
                </label>
              </li>
            ))}
          </ul>
          {queue.total > queue.rows.length ? <p className="text-sm text-muted">Показаны {queue.rows.length} из {queue.total}, старые — первыми.</p> : null}
          <label className="flex flex-col gap-1">
            <span>Когда переезд, время Алматы — для письма</span>
            <input type="datetime-local" name="at" className={inputCls} />
          </label>
          <div className="flex flex-wrap gap-2">
            <SubmitButton busy="send" name="do" value="notice" className={btnGhostCls}>
              Написать семьям
            </SubmitButton>
            <SubmitButton busy="wait" name="do" value="move" className={btnCls} disabled={queue.left === 0}>
              Перевезти выбранные
            </SubmitButton>
          </div>
          <p className="text-sm text-muted">Сегодня можно начать ещё: {queue.left}. На время копии семья не сможет записывать, читать — сможет.</p>
        </ActionForm>
      )}
    </Section>
  );
}
