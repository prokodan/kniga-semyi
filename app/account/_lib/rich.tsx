// Л11c (#1467): строка словаря с выделенной подстановкой (<b>дата</b>, <strong>код</strong>) — порядок слов решает язык,
// а не разметка: t() подставляет метки, текст режется по ним, на месте метки — готовый элемент.
import { Fragment, type ReactNode } from "react";
import type { Key, T } from "@/lib/i18n/translate";

const MARK = "\u0001";

export function rich(t: T, key: Key, vars: Record<string, string | number>, tagged: Record<string, ReactNode>): ReactNode {
  const marks = Object.fromEntries(Object.keys(tagged).map((k) => [k, `${MARK}${k}${MARK}`]));
  const parts = t(key, { ...vars, ...marks }).split(new RegExp(`${MARK}(\\w+)${MARK}`));
  // чётные куски — текст, нечётные — имя подстановки
  return parts.map((part, i) => <Fragment key={i}>{i % 2 === 1 ? tagged[part] : part}</Fragment>);
}
