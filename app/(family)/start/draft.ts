// #768: черновик формы /start в sessionStorage. На iPhone (Safari, ярлык на экране, браузеры мессенджеров) политика
// с target=_blank часто открывается в той же вкладке; «Назад» — новая загрузка /start, и форма пустая. Черновик
// пишется при каждом изменении, читается при возврате и стирается после создания книги. Любая ошибка хранилища
// (приватный режим Safari, квота) — молча без черновика: форма работает как раньше.
import { LEGAL_RETURN_PREFIX } from "@/components/legal/PolicyLink";
import { parseRepeatKey, type RepeatKey } from "@/lib/start-once";

// Черновик привязан к виду формы и к адресу (?pack=, ?storyteller=… с древа): другая ссылка — свои поля заранее.

export const DRAFT_PREFIX = "kniga:start-draft:";
const PHOTO_SUFFIX = ":photo";
/** Старше — не восстанавливаем: семья ушла и вернулась на другой день. */
export const DRAFT_TTL_MS = 6 * 60 * 60 * 1000;

export interface StartDraft {
  v: 1;
  at: number;
  /** текстовые поля и выборы формы: name, storytellerName, storytellerGender, birthYear, … spoken, book */
  fields: Record<string, string>;
  /** «Кто ваша семья»: отмеченные слои; "general" — «Просто общие вопросы» */
  packs: string[];
  /** галочка согласия */
  agreed: boolean;
  /** v2: название книги правила семья (иначе — подсказка из имени) */
  titleTouched?: boolean;
  /** #2076: форму уже отправляли — ключ этой отправки: повтор после перезагрузки вернёт ту же книгу */
  sent?: RepeatKey | null;
}

/**
 * #768: адрес этой формы с её параметрами (?pack=, с древа, ?invite=) — для «Назад» с /legal, когда вкладку не закрыть:
 * вернётся та же форма, и её черновик (он привязан к адресу) восстановится. Только символы, которые пропускает
 * проверка ?from= на /legal (иначе там — главная); длинно — просто /start.
 */
export function startBackPath(q: Record<string, string | string[] | undefined>): string {
  const enc = (v: string) => encodeURIComponent(v).replace(/[!'()*~]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
  const parts = Object.entries(q).flatMap(([k, v]) => [v].flat().filter((x): x is string => typeof x === "string").map((x) => `${enc(k)}=${enc(x)}`));
  const path = parts.length ? `/start?${parts.join("&")}` : "/start";
  return path.length < 300 ? path : "/start";
}

export function draftKey(form: "v1" | "v2", search: string): string {
  return `${DRAFT_PREFIX}${form}:${withoutCountry(search)}`;
}

/** С1 (country_gate_v1): ответ шага страны (?country=, ?sure=) в ключ черновика не входит — сменили страну, набранное на месте. */
function withoutCountry(search: string): string {
  if (!/[?&](country|sure)=/.test(search)) return search;
  const rest = search
    .replace(/^\?/, "")
    .split("&")
    .filter((p) => p && !/^(country|sure)=/.test(p));
  return rest.length ? `?${rest.join("&")}` : "";
}

function store(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.sessionStorage;
  } catch {
    return null;
  }
}

/** Разобрать сохранённое; чужое / старое / битое — null. */
export function parseDraft(raw: string | null, now = Date.now()): StartDraft | null {
  if (!raw) return null;
  try {
    const d = JSON.parse(raw) as Partial<StartDraft>;
    if (d?.v !== 1 || typeof d.at !== "number" || now - d.at > DRAFT_TTL_MS || now < d.at - 60_000) return null;
    if (!d.fields || typeof d.fields !== "object" || !Array.isArray(d.packs)) return null;
    const fields: Record<string, string> = {};
    for (const [k, v] of Object.entries(d.fields)) if (typeof v === "string") fields[k] = v.slice(0, 500);
    return {
      v: 1,
      at: d.at,
      fields,
      packs: d.packs.filter((p): p is string => typeof p === "string").slice(0, 20),
      agreed: d.agreed === true,
      titleTouched: d.titleTouched === true,
      sent: parseRepeatKey(d.sent),
    };
  } catch {
    return null;
  }
}

export function loadDraft(key: string): StartDraft | null {
  try {
    return parseDraft(store()?.getItem(key) ?? null);
  } catch {
    return null;
  }
}

export function saveDraft(key: string, d: Omit<StartDraft, "v" | "at">): void {
  try {
    store()?.setItem(key, JSON.stringify({ v: 1, at: Date.now(), ...d } satisfies StartDraft));
  } catch {
    /* приватный режим / квота — без черновика */
  }
}

/** Фото отдельно (data: URL, после ужатия ~200–400 КБ); не влезло — без фото, остальное сохранено. */
export function savePhoto(key: string, dataUrl: string | null): void {
  try {
    const s = store();
    if (!s) return;
    if (dataUrl) s.setItem(key + PHOTO_SUFFIX, dataUrl);
    else s.removeItem(key + PHOTO_SUFFIX);
  } catch {
    try {
      store()?.removeItem(key + PHOTO_SUFFIX);
    } catch {
      /* ничего */
    }
  }
}

export function loadPhoto(key: string): string | null {
  try {
    const v = store()?.getItem(key + PHOTO_SUFFIX) ?? null;
    return v?.startsWith("data:image/") ? v : null;
  } catch {
    return null;
  }
}

/** После создания книги — все черновики /start этой вкладки (и других видов / адресов) и память галочки на /start. */
export function clearDrafts(): void {
  try {
    const s = store();
    if (!s) return;
    const keys: string[] = [];
    for (let i = 0; i < s.length; i++) {
      const k = s.key(i);
      if (k?.startsWith(DRAFT_PREFIX) || k?.startsWith(`${LEGAL_RETURN_PREFIX}/start`)) keys.push(k);
    }
    for (const k of keys) s.removeItem(k);
  } catch {
    /* ничего */
  }
}

/** Поле формы, как его видит typedBeforeHydration (HTMLInputElement / HTMLTextAreaElement — без DOM-типов в тестах). */
export interface TextFieldLike {
  tagName: string;
  type?: string;
  name: string;
  value: string;
  defaultValue: string;
}

const NOT_TEXT = new Set(["checkbox", "radio", "file", "hidden", "submit", "button", "reset", "image"]);

/**
 * #819: что человек успел напечатать до гидрации (медленный телефон: HTML уже на экране, JS ещё грузится).
 * React 19 при гидрации оставляет в поле то, что набрано, но onChange не зовёт — состояние формы остаётся серверным,
 * и первый же ререндер (галочка, следующее поле) перезаписывает поле серверным значением или подсказкой. Признак
 * «набрано до гидрации» — value ≠ defaultValue: defaultValue — то, что пришло с сервера (React ставит его при гидрации).
 * Только текстовые поля (input / textarea); галочки, переключатели и файлы — нет.
 */
export function typedBeforeHydration(elements: Iterable<TextFieldLike>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const el of elements) {
    const tag = el.tagName.toUpperCase();
    if (!el.name || (tag !== "INPUT" && tag !== "TEXTAREA")) continue;
    if (tag === "INPUT" && NOT_TEXT.has((el.type ?? "text").toLowerCase())) continue;
    if (el.value !== el.defaultValue) out[el.name] = el.value;
  }
  return out;
}

/** Галочка или переключатель, как их видит checkedBeforeHydration. */
export interface CheckFieldLike {
  tagName: string;
  type?: string;
  name: string;
  value: string;
  checked: boolean;
  defaultChecked: boolean;
}

/** Что человек отметил до гидрации: имя поля, его значение и итоговое состояние. */
export interface EarlyCheck {
  name: string;
  value: string;
  checked: boolean;
}

/**
 * #833: то же, что typedBeforeHydration, для галочек и переключателей (согласие, «Кто ваша семья», пол, языки). React 19 оставляет
 * `checked` в DOM, но onChange не зовёт — состояние формы серверное, и первый ререндер снимает отметку. Признак «отмечено до
 * гидрации» — checked ≠ defaultChecked (defaultChecked — то, что пришло с сервера). Переключатель — только тот, что отмечен сейчас:
 * соседний снимется сам, когда состояние получит новое значение. Без имени и не галочки / не переключатели — не берёт.
 */
export function checkedBeforeHydration(elements: Iterable<CheckFieldLike>): EarlyCheck[] {
  const out: EarlyCheck[] = [];
  for (const el of elements) {
    if (!el.name || el.tagName.toUpperCase() !== "INPUT") continue;
    const type = (el.type ?? "").toLowerCase();
    if (type !== "checkbox" && type !== "radio") continue;
    if (el.checked === el.defaultChecked) continue;
    if (type === "radio" && !el.checked) continue;
    out.push({ name: el.name, value: el.value, checked: el.checked });
  }
  return out;
}

/** Выпадающий список, как его видит selectedBeforeHydration (HTMLSelectElement — без DOM-типов в тестах). */
export interface SelectFieldLike {
  tagName: string;
  name: string;
  value: string;
  options: ArrayLike<{ value: string; selected: boolean; defaultSelected: boolean }>;
}

/**
 * #1063: то же, что typedBeforeHydration, для выпадающих списков (регион «Где живёт рассказчик?»). Значение, выбранное до гидрации,
 * React в DOM оставляет, но onChange не зовёт — состояние формы серверное, и первый ререндер возвращал бы список к серверному
 * варианту. Признак «выбрано до гидрации» — выбранный сейчас пункт не тот, что отмечен с сервера (defaultSelected). Только <select>
 * с именем и одним выбором; списки множественного выбора и пустое значение не берём.
 */
export function selectedBeforeHydration(elements: Iterable<SelectFieldLike>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const el of elements) {
    if (!el.name || el.tagName.toUpperCase() !== "SELECT") continue;
    const opts = Array.from(el.options);
    const chosen = opts.find((o) => o.selected);
    if (!chosen || chosen.defaultSelected || chosen.value === "") continue;
    // пункт, отмеченный с сервера, есть, а выбран другой — человек сменил; сервер ничего не отметил — браузер берёт первый, это не выбор
    if (!opts.some((o) => o.defaultSelected) && opts[0] === chosen) continue;
    out[el.name] = el.value;
  }
  return out;
}

/**
 * #833: «Кто ваша семья» после отметок до гидрации. current — отмеченные слои, пришедшие с сервера. «Просто общие вопросы» —
 * не слой: отмечена одна — слои пусты; отмечена вместе со слоем — слой сильнее (как в форме: общий ответ взаимоисключающ со слоями,
 * а порядок кликов до гидрации неизвестен). Слои считаются по значению, не по порядку отметок.
 */
export function applyEarlyPacks(current: readonly string[], checks: readonly EarlyCheck[]): { packs: string[]; generalPicked: boolean } {
  const set = new Set(current.filter((p) => p !== "general"));
  let general = false;
  let layerChanged = false;
  for (const c of checks) {
    if (c.name !== "packs") continue;
    if (c.value === "general") {
      general = c.checked;
      continue;
    }
    layerChanged = true;
    if (c.checked) set.add(c.value);
    else set.delete(c.value);
  }
  if (general && !(layerChanged && set.size > 0)) return { packs: [], generalPicked: true };
  return { packs: [...set], generalPicked: false };
}

/** #2080: почта владельца и «Позже» — с именем, чтобы набранное до гидрации дошло до состояния; ни в черновик, ни в POST /api/families не идут. */
export const OWNER_EMAIL = "ownerEmail";
export const EMAIL_LATER = "emailLater";
/** #2090: «Войти через Google», нажатая до гидрации, — туда же не идёт. */
export const GOOGLE_EARLY = "googleEarly";

/** Снимок формы из DOM: все поля, кроме файлов и почты владельца; packs и согласие — отдельно. */
export function readForm(form: HTMLFormElement): Pick<StartDraft, "fields" | "packs" | "agreed"> {
  const data = new FormData(form);
  const fields: Record<string, string> = {};
  for (const [k, v] of data.entries()) {
    if (typeof v !== "string" || k === "packs" || k === "consent" || k === "invite" || k === OWNER_EMAIL || k === EMAIL_LATER || k === GOOGLE_EARLY) continue;
    fields[k] = v;
  }
  return { fields, packs: data.getAll("packs").filter((p): p is string => typeof p === "string"), agreed: data.get("consent") === "1" };
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.onerror = () => rej(r.error);
    r.readAsDataURL(blob);
  });
}

/** data:image/…;base64,… → Blob (без fetch — не зависим от CSP connect-src). */
export function dataUrlToBlob(url: string): Blob {
  const [head = "", b64 = ""] = url.split(",", 2);
  const type = /^data:([^;,]+)/.exec(head)?.[1] ?? "image/jpeg";
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type });
}
