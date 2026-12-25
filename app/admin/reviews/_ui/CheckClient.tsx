"use client";
// #465: клиентские куски «Проверки перевода»: пресет ссылки (ссылка + QR + текст для WhatsApp — показываем один раз),
// кнопка «Скопировать» для любого текста (напоминание в WhatsApp).
import { useState } from "react";
import { btnCls, btnGhostCls, inputCls } from "@/components/admin/ui";
import { ActionForm, RepeatKey, SubmitButton, useAnswer } from "@/components/ui/form";
import { presetLinkAction, type PresetState } from "../../quality/now-actions";

export function CopyText({ text, label = "Скопировать", testId }: { text: string; label?: string; testId?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className={btnGhostCls}
      data-testid={testId}
      onClick={() => {
        void navigator.clipboard?.writeText(text).then(
          () => setCopied(true),
          () => setCopied(false),
        );
      }}
    >
      {copied ? "Скопировано ✓" : label}
    </button>
  );
}

/** «Напоминание для WhatsApp» одной кнопкой: текст раскрывается и сразу копируется. */
export function Reminder({ text, id }: { text: string; id: string }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        className={btnGhostCls}
        data-testid={`remind-${id.slice(0, 8)}`}
        onClick={() => {
          setOpen(true);
          void navigator.clipboard?.writeText(text).then(
            () => setCopied(true),
            () => setCopied(false),
          );
        }}
      >
        {copied ? "Скопировано ✓ — вставьте в WhatsApp" : "Напоминание для WhatsApp"}
      </button>
      {open ? (
        <p className="rounded-card bg-paper-deep p-3 text-sm whitespace-pre-wrap" data-testid="remind-text">
          {text}
        </p>
      ) : null}
    </div>
  );
}

export function PresetLink({ presets }: { presets: { id: string; label: string }[] }) {
  const [state, send] = useAnswer<PresetState>(presetLinkAction, { kind: "idle" });
  if (state.kind === "ok") {
    return (
      <div className="flex flex-col gap-3 rounded-card border border-success bg-paper p-4" data-testid="preset-created">
        <p>
          Ссылка для <b>{state.label}</b> · {state.pair} · текстов: {state.items}. Показываем один раз — скопируйте текст для WhatsApp или покажите QR.
        </p>
        <p className="font-mono text-sm break-all" data-testid="check-url">
          {state.url}
        </p>
        <div className="mx-auto w-48 text-ink" dangerouslySetInnerHTML={{ __html: state.qr }} />
        <p className="rounded-card bg-paper-deep p-3 text-sm whitespace-pre-wrap" data-testid="preset-whatsapp">
          {state.whatsapp}
        </p>
        <div className="flex flex-wrap gap-2">
          <CopyText text={state.whatsapp} label="Скопировать для WhatsApp" testId="copy-whatsapp" />
          <CopyText text={state.url} label="Только ссылку" />
          <a className={`${btnGhostCls} flex items-center`} href={state.url} target="_blank" rel="noreferrer">
            Открыть
          </a>
          <button type="button" className={btnGhostCls} onClick={() => window.location.reload()}>
            Ещё ссылку
          </button>
        </div>
      </div>
    );
  }
  return (
    <ActionForm {...send} keep className="flex flex-col gap-3">
      <RepeatKey name="repeat" />
      <label className="flex flex-col gap-1 text-sm">
        Имя носителя (сохраним только инициалы)
        <input name="reviewer" required maxLength={60} className={inputCls} placeholder="Например: Дана Ж." data-testid="preset-reviewer" />
      </label>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {presets.map((p) => (
          <SubmitButton key={p.id} busy="create" name="preset" value={p.id} className={btnCls} data-testid={`preset-${p.id}`}>
            {`Выдать: ${p.label}`}
          </SubmitButton>
        ))}
      </div>
      {state.kind === "err" ? (
        <p className="text-sm text-danger" role="alert">
          {state.message}
        </p>
      ) : null}
    </ActionForm>
  );
}
