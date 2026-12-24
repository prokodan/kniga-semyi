"use client";
// Ц3: форма с ответом сервера, которая не теряет написанное. React очищает поля после <form action>; здесь действие уходит через
// startTransition, и при ошибке всё остаётся на месте. Без JS форма отправится обычным путём.
import { startTransition, useActionState, type FormEvent } from "react";
import type { BrandState } from "@/app/center/settings/brand/notes";

export function useKept(action: (s: BrandState, fd: FormData) => Promise<BrandState>) {
  const [state, send, busy] = useActionState(action, { note: null });
  const form = {
    action: send,
    onSubmit: (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      startTransition(() => send(fd));
    },
  };
  return { note: busy ? null : state.note, busy, form };
}
