// S1г (флаг accounts_v1; показывать, только если googleOn() — заданы GOOGLE_CLIENT_ID и GOOGLE_CLIENT_SECRET): «Войти через
// Google». Обычная форма POST /api/auth/google/start — работает и без JS; ручка отвечает 303 на Google. claim — привязать
// книгу (/start после создания): токен ссылки уходит в теле формы (не в адрес), в cookie и к Google попадает только id книги.
// Т14 (#1169): по правилам бренда Google (developers.google.com/identity/branding-guidelines, светлая тема): белая заливка,
// обводка 1 px #747775, текст #1F1F1F (токены google-* в app/globals.css), отступы 12 px до знака, 10 px после, 12 px после
// текста; размер можно масштабировать с сохранением пропорций — у нас ≥ 48 px. Текст — «Войти через Google» (перевод разрешён
// правилами). Знак G — только официальный файл из набора Google, не рисуем сами: положить его в public/brand/ и указать путь
// в GOOGLE_G_SRC (#1169, шаг Данила в docs/LAUNCH.md §4а). Пока путь не задан — кнопка без знака, остальное по правилам.

/** Официальный знак G из набора Google (цветной, на белом, размер не меняем — 20 px); null — файла ещё нет. */
export const GOOGLE_G_SRC: string | null = null;

const button =
  "inline-flex min-h-12 w-full items-center justify-center rounded-button border border-google-stroke bg-google-fill pr-3 pl-3 text-lg font-medium text-google-text active:bg-paper-deep";

export const GOOGLE_START = "/api/auth/google/start";

export function GoogleButton({
  next,
  purpose = "login",
  token,
  label,
  testId = "auth-google",
}: {
  next: string;
  purpose?: "login" | "claim";
  /** claim: токен ссылки книги */
  token?: string;
  /** текст из словаря (I1): t("google.signIn") / t("google.confirm") */
  label: string;
  testId?: string;
}) {
  return (
    <form method="post" action={GOOGLE_START} className="flex flex-col">
      <input type="hidden" name="purpose" value={purpose} />
      <input type="hidden" name="next" value={next} />
      {token && <input type="hidden" name="token" value={token} />}
      <button type="submit" className={button} data-testid={testId}>
        <GoogleLabel text={label} />
      </button>
    </form>
  );
}

/**
 * Начать вход через Google из места, где форма не может быть вложенной (поле «Ваша почта» внутри формы /start): собрать
 * отдельную форму и отправить её. Только в браузере.
 */
export function startGoogle(next: string): void {
  const f = document.createElement("form");
  f.method = "post";
  f.action = GOOGLE_START;
  for (const [name, value] of [
    ["purpose", "login"],
    ["next", next],
  ] as const) {
    const i = document.createElement("input");
    i.type = "hidden";
    i.name = name;
    i.value = value;
    f.appendChild(i);
  }
  document.body.appendChild(f);
  f.submit();
}

export const googleButtonClass = button;

/** Содержимое кнопки: знак G (если файл есть) + текст. Отступы — по правилам бренда: 10 px между знаком и текстом. */
export function GoogleLabel({ text }: { text: string }) {
  return (
    <>
      {GOOGLE_G_SRC && (
        <img src={GOOGLE_G_SRC} alt="" aria-hidden="true" width={20} height={20} className="mr-[10px] h-5 w-5 shrink-0" data-google-g />
      )}
      <span className="truncate">{text}</span>
    </>
  );
}
