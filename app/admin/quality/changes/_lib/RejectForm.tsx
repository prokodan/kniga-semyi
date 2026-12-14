"use client";
// #465: «Отклонить» во вкладке «Изменения» — с подтверждением «Отклонить PR #N?» (первый носитель: по ошибке отклонили
// #421 вместо #403). Номер PR уходит в форму полем confirm — сервер сверяет его с предложением.
import { useState } from "react";
import { useEarlyFields } from "@/components/ui/useEarlyFields";
import { btnCls, btnGhostCls, inputCls } from "@/components/admin/ui";

export function RejectForm({ id, pr, action }: { id: string; pr: number | null; action: (fd: FormData) => Promise<void> }) {
  const [choice, setChoice] = useState<"dismiss" | "reopen" | null>(null);
  const [reason, setReason] = useState("");
  // #1243: причина, набранная до гидрации, — в состояние (кнопки «Скрыть» и «Вернуть» включаются по ней)
  const early = useEarlyFields((_, value) => setReason(value));
  const name = pr ? `PR #${pr}` : `предложение ${id.slice(0, 8)}`;
  return (
    <form action={action} className="flex flex-col gap-2" data-testid="reject-form">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="confirm" value={pr ? String(pr) : id.slice(0, 8)} />
      <label className="flex flex-col gap-1 text-sm">
        Причина отклонения {name} (уйдёт комментарием в PR и в историю)
        <textarea
          ref={early}
          name="reason"
          required
          minLength={3}
          maxLength={500}
          rows={2}
          className={inputCls}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          data-testid="reject-reason"
        />
      </label>
      {choice ? (
        <div className="flex flex-col gap-2 rounded-card border border-danger p-3" role="alertdialog" aria-label={`Отклонить ${name}?`} data-testid="reject-confirm">
          <p className="font-medium">
            Отклонить {name}?{" "}
            <span className="font-normal text-ink-soft">
              {choice === "dismiss" ? "Находки будут скрыты." : "Находки вернутся в новые."} {pr ? "PR закроется с причиной." : ""}
            </span>
          </p>
          <input type="hidden" name="findings" value={choice} />
          <div className="grid grid-cols-2 gap-2">
            <button type="submit" className={btnCls} data-testid="reject-yes">
              Да, отклонить {name}
            </button>
            <button type="button" className={btnGhostCls} onClick={() => setChoice(null)} data-testid="reject-no">
              Отмена
            </button>
          </div>
        </div>
      ) : (
        <>
          <p className="text-sm text-ink-soft">Отклонить {name} — и что делать с находками:</p>
          <button type="button" className={btnGhostCls} disabled={reason.trim().length < 3} onClick={() => setChoice("dismiss")} data-testid="reject-dismiss">
            Отклонить {name}: находки неверные → скрыть
          </button>
          <button type="button" className={btnGhostCls} disabled={reason.trim().length < 3} onClick={() => setChoice("reopen")} data-testid="reject-reopen">
            Отклонить {name}: правка неудачная → находки в новые
          </button>
        </>
      )}
    </form>
  );
}
