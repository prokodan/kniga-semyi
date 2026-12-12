// S1г (флаг accounts_v1; показывать, только если googleOn() — заданы GOOGLE_CLIENT_ID и GOOGLE_CLIENT_SECRET): «Войти через
// Google». Обычная форма POST /api/auth/google/start — работает и без JS; ручка отвечает 303 на Google. claim — привязать
// книгу (/start после создания): токен ссылки уходит в теле формы (не в адрес), в cookie и к Google попадает только id книги.
// Кнопка ≥ 48 px, вторичная (главный путь — код на почту). Логотип Google — по правилам Google, после проверки экрана
// согласия (docs/LAUNCH.md, шаг «Вход через Google»).

const button = "min-h-12 w-full rounded-button border border-line bg-paper px-6 py-3 text-elder font-semibold text-ink active:bg-paper-deep";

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
        {label}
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
