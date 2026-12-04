"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ConsentCheck, ConsentHint } from "@/components/legal/ConsentCheck";
import { START_DEFAULT_PACKS } from "@/lib/interview/start-choices";
import type { StartDraft } from "./draft";
import { FamilyChoices, type FamilyChoicesState } from "./FamilyChoices";
import { useStartDraft } from "./useStartDraft";

const MAX_SIDE = 1280;

/** Ужать фото в браузере до JPEG ≤ 1280 px (~200–400 КБ) — iPhone отдаёт HEIC по 3–5 МБ. */
export async function shrinkPhoto(file: File): Promise<Blob> {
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

export const field = "w-full rounded-card border border-line bg-paper px-4 py-3 text-lg text-ink placeholder:text-muted focus:border-ink focus:outline-none";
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

/** #415 (флаг storyteller_gender): «Укажите пол рассказчика» — одно нажатие, кнопки ≥ 48 px. #768: `value` — снаружи (черновик). */
export function GenderChoice({ initial, value: outer, onChange }: { initial?: "f" | "m"; value?: "f" | "m" | ""; onChange?: (v: "f" | "m") => void }) {
  const [inner, setInner] = useState<"f" | "m" | "">(initial ?? "");
  const value = outer ?? inner;
  const setValue = (v: "f" | "m") => (onChange ? onChange(v) : setInner(v));
  const opt = (v: "f" | "m", text: string) => (
    <label
      className={`flex min-h-12 flex-1 cursor-pointer items-center justify-center rounded-button border px-4 py-3 text-lg ${value === v ? "border-ink bg-paper font-semibold text-ink" : "border-line bg-paper text-ink-soft"}`}
    >
      <input type="radio" name="storytellerGender" value={v} checked={value === v} onChange={() => setValue(v)} className="sr-only" />
      {text}
    </label>
  );
  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="mb-1.5 text-ink-soft">Укажите пол рассказчика</legend>
      <div className="flex gap-3">
        {opt("f", "Женщина")}
        {opt("m", "Мужчина")}
      </div>
      <p className="text-sm text-muted">Чтобы в книге было «её голосом» или «его голосом».</p>
    </fieldset>
  );
}

/** #768: пол из черновика — только f / m */
export function genderOf(v: string | undefined): "f" | "m" | "" {
  return v === "f" || v === "m" ? v : "";
}

/** #233: анкета «Кто ваша семья?» — только с флагом culture_packs (null — формы нет, семья получает умолчания). */
/** #301: `choices.initialPacks` — отмечено заранее по точке входа ([] — общая ссылка). #306: `langChangeOn` — флаг lang_change. */
export function StartForm({
  prefill = {},
  choices = null,
  genderOn = false,
  consentOn = false,
  from = "/start",
}: {
  prefill?: StartPrefill;
  /** #415: флаг storyteller_gender — поле пола рассказчика */
  genderOn?: boolean;
  /** #577: флаг consent_v2 — галочка согласия, без неё книгу не создать */
  consentOn?: boolean;
  /** #768: адрес этой формы с параметрами — для «Назад» с документа */
  from?: string;
  choices?: {
    kkOn: boolean;
    spokenKkOn?: boolean;
    langChangeOn?: boolean;
    initialPacks?: string[];
    /** #341: с древа — язык рассказа и языки книги этой семьи (id вариантов); нет / чужое — по пакетам, как было */
    initialSpoken?: string | null;
    initialBook?: string | null;
  } | null;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [photo, setPhoto] = useState<{ blob: Blob; preview: string } | null>(null);
  const [photoNote, setPhotoNote] = useState<string | null>(null);
  // #233: «Имя по-корейски» — без анкеты (флаг выключен) всегда, с анкетой — когда выбраны корё-сарам
  const [packs, setPacks] = useState<string[]>(choices?.initialPacks ?? START_DEFAULT_PACKS);
  const showKo = !choices || packs.includes("koryo");

  // #768: поля — в состоянии, чтобы черновик (sessionStorage) вернул их после «Назад» с политики
  const [vals, setVals] = useState<Record<string, string>>({
    name: prefill.name ?? "",
    storytellerName: prefill.storytellerName ?? "",
    birthYear: prefill.birthYear ?? "",
    birthPlace: prefill.birthPlace ?? "",
    storytellerNameKo: prefill.storytellerNameKo ?? "",
    giftDate: "",
  });
  const [gender, setGender] = useState<"f" | "m" | "">(prefill.gender ?? "");
  // FamilyChoices держит выбор у себя: из черновика — новым экземпляром с восстановленным выбором
  const [restored, setRestored] = useState<{ n: number; state: FamilyChoicesState } | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const draft = useStartDraft({
    kind: "v1",
    formRef,
    onRestore(d: StartDraft, blob) {
      setVals((v) => {
        const next = { ...v };
        for (const k of Object.keys(next)) if (typeof d.fields[k] === "string") next[k] = d.fields[k];
        return next;
      });
      if (d.fields.storytellerGender !== undefined) setGender(genderOf(d.fields.storytellerGender));
      setAgreed(d.agreed);
      if (choices) {
        const layers = d.packs.filter((p) => p !== "general");
        setPacks(layers);
        setRestored((r) => ({
          n: (r?.n ?? 0) + 1,
          state: { packs: layers, generalPicked: d.packs.includes("general"), spoken: d.fields.spoken ?? null, book: d.fields.book ?? null },
        }));
      }
      if (blob) setPhoto({ blob, preview: URL.createObjectURL(blob) });
    },
    // #819: набрано до гидрации (медленный телефон) — в состояние, иначе первый ререндер вернёт пустые поля
    onEarlyInput(f) {
      setVals((v) => {
        const next = { ...v };
        for (const k of Object.keys(next)) if (typeof f[k] === "string") next[k] = f[k];
        return next;
      });
    },
  });
  const bind = (k: string) => ({
    name: k,
    value: vals[k] ?? "",
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setVals((v) => ({ ...v, [k]: e.target.value })),
  });

  async function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setPhotoNote(null);
    if (!file) return;
    try {
      const blob = await shrinkPhoto(file);
      setPhoto({ blob, preview: URL.createObjectURL(blob) });
      draft.keepPhoto(blob);
    } catch {
      if (file.size <= 3.5 * 1024 * 1024 && file.type.startsWith("image/")) {
        setPhoto({ blob: file, preview: URL.createObjectURL(file) });
        draft.keepPhoto(file);
      } else {
        setPhoto(null);
        draft.keepPhoto(null);
        setPhotoNote("Это фото не получилось открыть. Можно выбрать другое или добавить позже.");
      }
    }
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    form.delete("photoFile");
    if (photo) form.set("photo", photo.blob, "photo.jpg");
    try {
      const res = await fetch("/api/families", { method: "POST", body: form });
      const data = (await res.json().catch(() => ({}))) as { url?: string; message?: string };
      if (!res.ok || !data.url) throw new Error(data.message ?? "Не получилось создать книгу. Попробуйте ещё раз.");
      draft.clear();
      router.push(`${data.url}?new=1`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не получилось создать книгу. Попробуйте ещё раз.");
      setBusy(false);
    }
  }

  return (
    <form ref={formRef} onSubmit={(e) => void onSubmit(e)} onChange={draft.save} className="flex flex-col gap-5">
      <label className={label}>
        Как назовём книгу?
        <input {...bind("name")} required maxLength={120} className={field} placeholder="Например: Книга нашей семьи" autoComplete="off" />
      </label>

      <fieldset className="flex flex-col gap-4 rounded-card bg-paper-deep p-4">
        <legend className="px-1 font-serif text-xl text-ink">Кто будет рассказывать</legend>
        <label className={label}>
          Имя, как зовут в семье
          <input {...bind("storytellerName")} required maxLength={120} className={field} placeholder="Как вы его или её называете" autoComplete="off" />
        </label>
        {genderOn && <GenderChoice value={gender} onChange={setGender} />}
        <div className="flex flex-col gap-4">
          <label className={label}>
            Год рождения
            <input {...bind("birthYear")} inputMode="numeric" pattern="(19|20)[0-9]{2}" maxLength={4} className={field} placeholder="Например, 1950" />
          </label>
          <label className={label}>
            Где родились
            <input {...bind("birthPlace")} maxLength={160} className={field} placeholder="Город или село" />
          </label>
        </div>
        {showKo && (
          <label className={label}>
            Имя по-корейски <span className="text-sm text-muted">(если есть, можно пропустить)</span>
            <input {...bind("storytellerNameKo")} maxLength={120} className={field} placeholder="Хангылем, если знаете" lang="ko" />
          </label>
        )}
        <div className="flex items-center gap-4">
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element -- локальное превью blob:, next/image не нужен
            <img src={photo.preview} alt="Фото рассказчика" className="size-20 rounded-card object-cover" />
          ) : (
            <div aria-hidden className="flex size-20 items-center justify-center rounded-card border border-dashed border-line text-3xl text-muted">
              ☺
            </div>
          )}
          <label className="flex min-h-12 flex-1 cursor-pointer items-center justify-center rounded-button border border-line bg-paper px-4 py-3 text-center">
            {photo ? "Другое фото" : "Добавить фото"}
            <input name="photoFile" type="file" accept="image/*" className="hidden" onChange={(e) => void onPhoto(e)} />
          </label>
        </div>
        {photoNote && <p className="text-sm text-warning">{photoNote}</p>}
      </fieldset>

      {choices && (
        <FamilyChoices
          key={restored?.n ?? 0}
          restored={restored?.state}
          kkOn={choices.kkOn}
          spokenKkOn={choices.spokenKkOn}
          langChangeOn={choices.langChangeOn}
          initialPacks={choices.initialPacks}
          initialSpoken={choices.initialSpoken}
          initialBook={choices.initialBook}
          onPacks={setPacks}
        />
      )}

      <label className={label}>
        Когда хотите подарить книгу? <span className="text-sm text-muted">(можно пропустить)</span>
        <input {...bind("giftDate")} type="date" className={field} />
      </label>

      {error && <p className="rounded-card border border-danger/40 bg-paper p-4 text-danger">{error}</p>}

      {/* #577 (флаг consent_v2): галочка согласия; без неё «Создать книгу» недоступна */}
      {consentOn && <ConsentCheck checked={agreed} onChange={setAgreed} from={from} gender={genderOn ? gender : null} />}

      <button
        type="submit"
        disabled={busy || (consentOn && !agreed)}
        aria-describedby={consentOn && !agreed ? "consent-hint" : undefined}
        className="min-h-12 rounded-button bg-seal px-6 py-4 text-elder font-semibold text-paper active:bg-seal-dark disabled:opacity-60"
      >
        {busy ? "Создаём книгу…" : "Создать книгу"}
      </button>
      {consentOn && !agreed && <ConsentHint id="consent-hint" />}
    </form>
  );
}
