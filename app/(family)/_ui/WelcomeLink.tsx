"use client";
// Чат G3 (флаг welcome_intro, #840): «Записать первый рассказ», когда впереди приветствие рассказчика. Нажатие — жест:
// разблокируем звук прямо в обработчике (primeVoice — тот же элемент аудио, что у вопросов), переход клиентский — и голос
// приветствия на iPhone Safari стартует сам. Без приветствия страница рисует обычную ссылку, как раньше.
import Link from "next/link";
import type { ComponentProps } from "react";
import { primeVoice } from "./speak";

export function WelcomeLink({ onClick, ...rest }: ComponentProps<typeof Link>) {
  return (
    <Link
      {...rest}
      onClick={(e) => {
        primeVoice();
        onClick?.(e);
      }}
    />
  );
}
