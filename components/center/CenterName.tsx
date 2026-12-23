"use client";
// Ц1: название центра для клиентских экранов кабинета и киоска — кладут layout-ы, чтобы не тянуть его через все компоненты.
import { createContext, useContext, type ReactNode } from "react";
import { NO_TITLE, type CenterTitle } from "@/lib/centers/name";

const Name = createContext<CenterTitle>(NO_TITLE);

export function CenterNameProvider({ value, children }: { value: CenterTitle; children: ReactNode }) {
  return <Name.Provider value={value}>{children}</Name.Provider>;
}

export const useCenterName = (): CenterTitle => useContext(Name);

/** «АКНЦ · 알마티 고려인 센터» — название и, если есть, оно же на языке общины. */
export function CenterNameLine({ value }: { value: CenterTitle }) {
  return (
    <>
      {value.name}
      {value.native ? (
        <>
          {" "}
          · <span lang={value.native.lang}>{value.native.text}</span>
        </>
      ) : null}
    </>
  );
}
