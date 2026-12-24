"use client";
// Ц7: «ссылку открыли» — после показа страницы, а не при её чтении: превью в мессенджере статус не меняет.
import { useEffect, useRef } from "react";
import { openedAction } from "./actions";

export function Opened({ kind, token }: { kind: string; token: string }) {
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    void openedAction(kind, token).catch(() => undefined);
  }, [kind, token]);
  return null;
}
