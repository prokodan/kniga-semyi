// Пороги перевода главы (флаг book_assembler; #494, решения Данила 02.12 по #567 — варианты «г» и «б»).
// Числа живут в спецификации ОТК — lib/otk/spec.ts → OTK_THRESHOLDS.translation (одно место для продукта и eval; меняйте
// там, а не числами в коде). Здесь — имя, под которым их читают lib/book/assemble/back.ts, translate.ts, job.ts и
// lib/book/level/review.ts.
import { OTK_THRESHOLDS } from "@/lib/otk/spec";

export const TRANSLATION_POLICY = OTK_THRESHOLDS.translation;

export type TranslationPolicy = typeof TRANSLATION_POLICY;
