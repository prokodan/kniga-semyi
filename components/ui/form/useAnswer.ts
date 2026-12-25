"use client";
// #1929: форма, которой действие отвечает состоянием («приглашение отправлено», «код не подошёл»). Вместо useActionState: обрыв связи не
// уводит на экран ошибки, причина — над кнопкой, введённое на месте.
//   const [state, form] = useAnswer(inviteAction, null);
//   <ActionForm {...form}> … <SubmitButton busy="send">…</SubmitButton></ActionForm>
import { startTransition, useActionState, useState } from "react";
import type { FormAction } from "./ActionForm";

export function useAnswer<S>(action: (prev: Awaited<S>, fd: FormData) => S | Promise<S>, initial: Awaited<S>): [Awaited<S>, { action: FormAction; send: FormAction }] {
  // первое состояние и форма без JavaScript — от useActionState; дальше отправляем сами, чтобы отказ сети достался ActionForm
  const [first, run] = useActionState<S, FormData>(action, initial);
  const [last, setLast] = useState<{ state: Awaited<S> } | null>(null);
  const state = last ? last.state : first;
  const send = async (fd: FormData) => {
    const next = await action(state, fd);
    startTransition(() => setLast({ state: next }));
  };
  return [state, { action: run, send }];
}
