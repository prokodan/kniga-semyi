"use client";
// Карточка старейшины: имя, годы, место, фото с камеры планшета, кто из волонтёров ведёт запись.
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { FailNote, SlowNote } from "@/components/ui/form";
import { useT } from "@/lib/i18n/client";
import { kField, kGhost, kLabel, kPrimary } from "./ui";
import { KV3 } from "./v3";
import { buttonCls } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import { errorText } from "@/lib/net-error";
import { repeatHeaders, repeatKeyFor, type RepeatKey } from "@/lib/start-once";

const MAX_SIDE = 1280;

/** Ужать снимок до JPEG ≤ 1280 px — камера планшета отдаёт 3–8 МБ. */
async function shrinkPhoto(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode();
    const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.85));
    if (!blob) throw new Error("toBlob");
    return blob;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** #728: «Пол рассказчика» — одно нажатие, по желанию. Д4a: v3 — выбранный светлым на тёмном. */
function GenderField({ v3 = false }: { v3?: boolean }) {
  const { t } = useT();
  const [value, setValue] = useState<"f" | "m" | "">("");
  const cls = (on: boolean) =>
    v3
      ? `${KV3.choice} ${on ? KV3.choiceOn : KV3.choiceOff}`
      : `flex min-h-16 flex-1 cursor-pointer items-center justify-center rounded-button border px-4 text-elder ${on ? "border-ink bg-paper font-semibold text-ink" : "border-line bg-paper text-ink-soft"}`;
  const opt = (v: "f" | "m", text: string) => (
    <label className={cls(value === v)}>
      <input type="radio" name="storytellerGender" value={v} checked={value === v} onChange={() => setValue(v)} className="sr-only" />
      {value === v ? `✓ ${text}` : text}
    </label>
  );
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className={v3 ? "mb-2 text-elder text-on-dark" : "mb-2 text-ink-soft"}>{t("cb.person.gender")}</legend>
      <div className="flex gap-3">
        {opt("f", t("start.gender.f"))}
        {opt("m", t("start.gender.m"))}
      </div>
    </fieldset>
  );
}

export function ElderForm({
  volunteers,
  currentVolunteerId,
  v3 = false,
  region,
  onPerson,
  initialName,
  initialBirthYear,
  submitLabel,
}: {
  volunteers: { id: string; name: string }[];
  currentVolunteerId: string | null;
  /** Д4a (флаг design_v3): тёмный киоск — те же поля, кнопки и порядок, другой вид */
  v3?: boolean;
  /** С1 (флаг country_gate_v1): ответ «Где живёт рассказчик?» — уходит скрытым полем */
  region?: string;
  /** Ц5 (планшет центра): карточку никуда не отправляем, а отдаём вопросам StartFlow; волонтёр известен по открытому дню */
  onPerson?: (form: FormData) => void;
  /** Имя из списка «Ждём сегодня» */
  initialName?: string;
  /** Ц9: год рождения из древа первой книги */
  initialBirthYear?: number | null;
  submitLabel?: string;
}) {
  const router = useRouter();
  const { t } = useT();
  const [volunteerId, setVolunteerId] = useState<string | null>(
    currentVolunteerId && volunteers.some((v) => v.id === currentVolunteerId) ? currentVolunteerId : null,
  );
  const [newVolunteer, setNewVolunteer] = useState(volunteers.length === 0);
  const [photo, setPhoto] = useState<{ blob: Blob; preview: string } | null>(null);
  const [photoNote, setPhotoNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // #2076: ключ этой карточки — повтор после потерянного ответа вернёт ту же карточку, а не вторую
  const sent = useRef<RepeatKey | null>(null);

  async function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    setPhotoNote(null);
    if (!file) return;
    try {
      const blob = await shrinkPhoto(file);
      setPhoto({ blob, preview: URL.createObjectURL(blob) });
    } catch {
      if (file.type.startsWith("image/") && file.size <= 3.5 * 1024 * 1024) setPhoto({ blob: file, preview: URL.createObjectURL(file) });
      else setPhotoNote(t("cb.person.photo.bad"));
    }
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = new FormData(e.currentTarget);
    form.delete("photoFile");
    if (photo) form.set("photo", photo.blob, "photo.jpg");
    if (onPerson) {
      onPerson(form);
      return;
    }
    if (newVolunteer) form.delete("volunteerId");
    else if (volunteerId) form.set("volunteerId", volunteerId);
    if (!newVolunteer && !volunteerId) {
      setError("Выберите, кто из волонтёров ведёт запись");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      sent.current = repeatKeyFor(sent.current, String(form.get("name") ?? ""));
      const res = await fetch("/api/kiosk/families", { method: "POST", headers: repeatHeaders(sent.current), body: form });
      const data = (await res.json().catch(() => ({}))) as { url?: string; message?: string; error?: string };
      if (res.status === 401) return router.replace("/kiosk");
      if (data.error === "key_used") sent.current = null;
      if (!res.ok || !data.url) throw new Error(data.message ?? "Не получилось сохранить карточку. Попробуйте ещё раз.");
      sent.current = null;
      router.push(data.url);
    } catch (err) {
      setError(errorText(err, t("ki.err.net"), "Не получилось сохранить карточку. Попробуйте ещё раз."));
      setBusy(false);
    }
  }

  // Д4a: классы — по виду (v3 или прежний); разметка без флага та же
  const field = v3 ? KV3.field : kField;
  const label = v3 ? KV3.label : kLabel;
  const primary = v3 ? KV3.primary : kPrimary;
  const ghost = v3 ? KV3.secondary : kGhost;
  return (
    <form onSubmit={(e) => void onSubmit(e)} className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      {region && <input type="hidden" name="region" value={region} />}
      <div className="flex flex-col gap-5">
        <label className={label}>
          {t("cb.person.name")}
          <input name="name" required maxLength={120} defaultValue={initialName} className={field} placeholder={t("cb.person.name.ph")} autoComplete="off" />
        </label>
        <div className="grid grid-cols-2 gap-4">
          <label className={label}>
            {t("start.birthYear")}
            <input name="birthYear" inputMode="numeric" pattern="(19|20)[0-9]{2}" maxLength={4} defaultValue={initialBirthYear ?? undefined} className={field} placeholder="1941" />
          </label>
          <label className={label}>
            {t("start.birthPlace")}
            <input name="birthPlace" maxLength={160} className={field} placeholder="Уштобе" />
          </label>
        </div>
        {/* #728: поле пола рассказчика (чат 2C-7: у всех) */}
        <GenderField v3={v3} />
        <label className={label}>
          <span>
            {t("start.nameKo")} <span className={v3 ? "text-on-dark-muted" : "text-muted"}>{t("cb.person.ko.opt")}</span>
          </span>
          <input name="nameKo" maxLength={120} className={field} placeholder="김마리아" lang="ko" />
        </label>

        {onPerson ? null : (
          <fieldset className={v3 ? KV3.card : cardCls("deep", "md", "flex flex-col gap-3")}>
            <legend className={v3 ? "px-1 text-elder text-paper" : "px-1 text-elder text-ink"}>Кто ведёт запись</legend>
            {!newVolunteer && (
              <div className="flex flex-wrap gap-3">
                {volunteers.map((v) => (
                  <button
                    key={v.id}
                    data-testid="kiosk-volunteer"
                    type="button"
                    aria-pressed={volunteerId === v.id}
                    onClick={() => setVolunteerId(v.id)}
                    className={volunteerId === v.id ? primary : ghost}
                  >
                    {volunteerId === v.id ? "✓ " : ""}
                    {v.name}
                  </button>
                ))}
                <button type="button" onClick={() => setNewVolunteer(true)} className={ghost}>
                  + Я новый волонтёр
                </button>
              </div>
            )}
            {newVolunteer && (
              <div className="flex flex-col gap-3">
                <input name="volunteerName" required minLength={2} maxLength={80} className={field} placeholder="Ваше имя" autoComplete="off" />
                {volunteers.length > 0 && (
                  <button type="button" onClick={() => setNewVolunteer(false)} className={v3 ? `${KV3.quiet} self-start underline` : buttonCls("quiet", "kiosk", "self-start underline")}>
                    Выбрать из списка
                  </button>
                )}
              </div>
            )}
          </fieldset>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <div
          className={
            v3
              ? "mx-auto flex aspect-square w-full max-w-60 items-center justify-center overflow-hidden rounded-card-v3 border border-dashed border-line-dark bg-walnut-soft lg:max-w-none"
              : "mx-auto flex aspect-square w-full max-w-60 items-center lg:max-w-none justify-center overflow-hidden rounded-card border border-dashed border-line bg-paper-deep"
          }
        >
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element -- локальное превью blob:, next/image не нужен
            <img src={photo.preview} alt={t("cb.person.photo.alt")} className="size-full object-cover" />
          ) : (
            <span aria-hidden className={v3 ? "text-7xl text-on-dark-muted" : "text-7xl text-muted"}>
              ☺
            </span>
          )}
        </div>
        <label className={`${ghost} cursor-pointer`}>
          📷 {t(photo ? "cb.person.photo.again" : "cb.person.photo")}
          <input name="photoFile" type="file" accept="image/*" capture="user" className="hidden" onChange={(e) => void onPhoto(e)} />
        </label>
        {photoNote && <p className={v3 ? "text-elder text-copper-light" : "text-warning"}>{photoNote}</p>}
        <p className={v3 ? KV3.soft : "text-sm text-muted"}>{t("cb.person.photo.text")}</p>
      </div>

      {error && <FailNote text={error} className={v3 ? `${KV3.error} lg:col-span-2` : cardCls("paper", "md", "text-elder text-danger lg:col-span-2", "border-danger/40")} />}
      <SlowNote busy={busy} className={`${v3 ? KV3.soft : "text-elder text-ink-soft"} lg:col-span-2`} />
      <button type="submit" disabled={busy} aria-busy={busy || undefined} className={`${primary} lg:col-span-2`}>
        {busy ? "Сохраняем…" : (submitLabel ?? "Дальше — согласие и запись")}
      </button>
    </form>
  );
}
