"use client";
// #2005: отказ отправки — от формы (ActionForm) к нажатой кнопке (SubmitButton).
import { createContext } from "react";
import type { FailKind } from "@/lib/net-error";

export interface FormFail {
  kind: FailKind;
  /** id нажатой SubmitButton; null — отправили не кнопкой или чужой кнопкой: отказ показывает сама форма */
  by: string | null;
}

export const FormFailContext = createContext<FormFail | null>(null);
