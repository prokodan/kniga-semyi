"use client";
// #2051: id последнего созданного. Отказ после удачи его не сбрасывает — на нём держатся key полей и ключ повтора: новое создали — поля
// пустые и ключ новый, отказали — всё на месте, повтор остаётся повтором.
import { useState } from "react";

export function useLast(id: string | null | undefined): string {
  const [last, setLast] = useState("");
  if (id && id !== last) setLast(id);
  return id || last;
}
