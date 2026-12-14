"use client";
// #1243 (приём Д5a): набранное до гидрации. Медленный телефон или планшет: HTML формы уже на экране, скрипты ещё грузятся, человек
// пишет в поле. React 19 при гидрации оставляет текст в DOM, но onChange не зовёт — состояние остаётся прежним (пустым), и кнопка
// с `disabled={!value.trim()}` не включается, пока поле не изменят ещё раз. Хук один раз, при появлении элемента (гидрация),
// находит поля, которые изменили до неё, и отдаёт их значения в состояние формы.
//
// «Изменено до гидрации» — значение в DOM ≠ значению по умолчанию: на гидрации React ставит defaultValue из состояния, а набранное
// не трогает; для галочек — checked ≠ defaultChecked, для списков — выбранный пункт ≠ отмеченному на сервере. Поле, появившееся
// уже после гидрации, всегда совпадает со своим defaultValue и хук его не касается.
//
// Использование — ref на форму (или любой контейнер, где поля) и `name` у каждого поля, которое надо поймать:
//   const early = useEarlyFields((name, value) => setForm((f) => ({ ...f, [name]: value })));
//   <form ref={early}> <input name="name" value={form.name} onChange=… /> </form>
// Если ref стоит на самом поле (одно поле, например PIN), `name` не нужен — в apply придёт пустое имя.
// Галочки приходят как "true" / "false". Радио-группы и file не трогаем (у /start для них свои приёмы: draft.ts, #833).
import { useCallback, useEffect, useRef } from "react";

export type EarlyApply = (name: string, value: string, el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement) => void;

type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

const SKIP_INPUT = new Set(["hidden", "file", "radio", "submit", "button", "reset", "image"]);

/** Что в поле изменили до гидрации: строка значения или null, если не менялось. Чистая функция — проверяется unit-тестом. */
export function earlyValue(el: Field): string | null {
  const tag = el.tagName.toLowerCase();
  if (tag === "select") {
    const select = el as HTMLSelectElement;
    const changed = Array.from(select.options).some((o) => o.selected !== o.defaultSelected);
    return changed ? select.value : null;
  }
  if (tag === "textarea") return el.value !== (el as HTMLTextAreaElement).defaultValue ? el.value : null;
  const input = el as HTMLInputElement;
  if (SKIP_INPUT.has(input.type)) return null;
  if (input.type === "checkbox") return input.checked !== input.defaultChecked ? String(input.checked) : null;
  return input.value !== input.defaultValue ? input.value : null;
}

/** Обойти поля контейнера (и сам контейнер, если он поле) и отдать изменённые до гидрации. */
export function applyEarlyFields(root: Element, apply: EarlyApply) {
  const fields: Field[] = root.matches("input, textarea, select") ? [root as Field] : Array.from(root.querySelectorAll<Field>("input[name], textarea[name], select[name]"));
  for (const el of fields) {
    if ((!el.name && el !== root) || el.disabled) continue;
    const typed = earlyValue(el);
    if (typed !== null) apply(el.name, typed, el);
  }
}

/**
 * Ref-колбэк для формы или поля: срабатывает один раз при появлении элемента в DOM (на гидрации — с тем, что успели набрать).
 * `apply` держим в ref, чтобы колбэк оставался одним и тем же и не вызывался на каждом рендере.
 */
export function useEarlyFields<E extends Element = HTMLElement>(apply: EarlyApply): (el: E | null) => void {
  const live = useRef(apply);
  useEffect(() => {
    live.current = apply;
  });
  return useCallback((el: E | null) => {
    if (el) applyEarlyFields(el, (n, v, f) => live.current(n, v, f));
  }, []);
}
