"use client";
// Общие части формы /start: ужатие фото, классы полей, выбор пола рассказчика. Форму собирает StartFormV2.
import { useState } from "react";
import { useT } from "@/lib/i18n/client";
import { useEntryV3 } from "@/app/_ui/EntryV3";
import { ENTRY_V3 } from "@/app/_ui/entry-v3";

const MAX_SIDE = 1280;

/** Ужать фото в браузере до JPEG ≤ 1280 px (~200–400 КБ) — iPhone отдаёт HEIC по 3–5 МБ. */
export async function shrinkPhoto(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode();
    const scale = Math.min(
      1,
      MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight),
    );
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((res) =>
      canvas.toBlob(res, "image/jpeg", 0.85),
    );
    if (!blob) throw new Error("toBlob");
    return blob;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export const field =
  "w-full rounded-card border border-line bg-paper px-4 py-3 text-lg text-ink placeholder:text-muted focus:border-ink focus:outline-none";
export const label = "flex flex-col gap-1.5 text-ink-soft";

export interface StartPrefill {
  name?: string;
  storytellerName?: string;
  birthYear?: string;
  storytellerNameKo?: string;
  /** #416: с древа — место рождения, если оно есть в книге */
  birthPlace?: string;
  /** #415 / #416: с древа («Записать историю жены») — пол человека */
  gender?: "f" | "m";
}

/** #415: «Укажите пол рассказчика» — одно нажатие, кнопки ≥ 48 px. #768: `value` — снаружи (черновик). */
export function GenderChoice({
  initial,
  value: outer,
  onChange,
}: {
  initial?: "f" | "m";
  value?: "f" | "m" | "";
  onChange?: (v: "f" | "m") => void;
}) {
  const { t } = useT();
  const v3 = useEntryV3(); // Д2d (флаг design_v3): вид v3, выбор тот же
  const [inner, setInner] = useState<"f" | "m" | "">(initial ?? "");
  const value = outer ?? inner;
  const setValue = (v: "f" | "m") => (onChange ? onChange(v) : setInner(v));
  const opt = (v: "f" | "m", text: string) => (
    <label
      className={
        v3
          ? `flex min-h-12 flex-1 cursor-pointer items-center justify-center rounded-button border-v3 px-4 py-3 text-lg ${value === v ? "border-copper bg-paper font-semibold text-walnut" : "border-line bg-paper text-ink-soft"}`
          : `flex min-h-12 flex-1 cursor-pointer items-center justify-center rounded-button border px-4 py-3 text-lg ${value === v ? "border-ink bg-paper font-semibold text-ink" : "border-line bg-paper text-ink-soft"}`
      }
    >
      <input
        type="radio"
        name="storytellerGender"
        value={v}
        checked={value === v}
        onChange={() => setValue(v)}
        className="sr-only"
      />
      {text}
    </label>
  );
  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="mb-1.5 text-ink-soft">{t("start.gender.legend")}</legend>
      <div className="flex gap-3">
        {opt("f", t("start.gender.f"))}
        {opt("m", t("start.gender.m"))}
      </div>
      <p className={v3 ? ENTRY_V3.hint : "text-sm text-muted"}>
        {t("start.gender.hint")}
      </p>
    </fieldset>
  );
}

/** #768: пол из черновика — только f / m */
export function genderOf(v: string | undefined): "f" | "m" | "" {
  return v === "f" || v === "m" ? v : "";
}
