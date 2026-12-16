// Л1e (#1273, флаг review_v2): страница носителя v2 — серверная часть. Дизайн v3 («Голос в доме») на обёртке
// data-design="v3" (токены только внутри неё — остальной сайт не меняется). Интерфейс — на языке носителя.
import { readAnswer, sessionMinutes } from "../_lib/v2/core";
import { UI_SECTIONS, screenUrl } from "../_lib/v2/materials";
import type { OpenTask } from "../_lib/v2/store";
import { v2Strings } from "../_lib/v2/strings";
import { V2App, type V2Card } from "./V2App";

function Frame({
  lang,
  title,
  children,
}: {
  lang: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div data-design="v3" className="min-h-dvh bg-paper text-ink" lang={lang}>
      <header className="bg-walnut-deep px-4 pt-5 pb-6 text-on-dark">
        <div className="mx-auto max-w-xl">
          <p
            className="text-xs tracking-widest text-copper-light uppercase"
            lang="ru"
          >
            memoroots · Книга семьи
          </p>
          <h1 className="font-display text-3xl font-semibold">{title}</h1>
        </div>
      </header>
      <main className="mx-auto flex max-w-xl flex-col gap-4 px-4 py-5">
        {children}
      </main>
    </div>
  );
}

export async function V2Page({
  token,
  task,
}: {
  token: string;
  task: Exclude<OpenTask, { status: "none" }>;
}) {
  if (task.status !== "active") {
    const lang = task.status === "missing" ? "ru" : task.lang;
    const s = v2Strings(lang);
    return (
      <Frame lang={lang} title={s.title}>
        <section
          className="rounded-card border border-line bg-linen p-5"
          data-testid="review-closed"
        >
          <p>{task.status === "missing" ? s.invalid : s.expired}</p>
        </section>
      </Frame>
    );
  }
  const { bundle, lang, type } = task;
  const s = v2Strings(lang);
  const { libraryKeySet } = await import("@/lib/voice/library-texts");
  const { normalizeText, textKey } = await import("@/lib/voice/text");
  const keys = type === "phrases" ? libraryKeySet() : new Set<string>();
  const cards: V2Card[] = bundle.items.map((i) => {
    const f = bundle.feedback.find(
      (x) => x.item_id === i.id && x.paragraph === -1,
    );
    const screen = type === "ui" ? screenOf(i.title) : null;
    return {
      id: i.id,
      kind:
        i.kind === "phrase" ? "phrase" : i.kind === "ui_string" ? "ui" : "book",
      group: i.title ?? "",
      // у ru-задания исходник = текст — не показываем его дважды
      source:
        lang === "ru" || i.source_text === i.model_text ? "" : i.source_text,
      text: i.model_text,
      screen: screen ? screenUrl(screen) : null,
      audio:
        type === "phrases" && keys.has(textKey(normalizeText(i.model_text))),
      answer: f ? readAnswer(f.terms) : null,
      // какая карточка контрольная, в браузер не уходит (иначе её видно в данных страницы)
      skipped: Boolean(f?.skipped),
    };
  });
  return (
    <Frame lang={lang} title={s.title}>
      <V2App
        token={token}
        lang={lang}
        type={type}
        cards={cards}
        minutes={sessionMinutes(cards.length)}
        completed={Boolean(bundle.link.completed_at)}
        s={s}
      />
    </Frame>
  );
}

/** Раздел словаря (title карточки «ui:<раздел>») → скриншот экрана. */
function screenOf(group: string | null): string | null {
  const id = group?.startsWith("ui:") ? group.slice(3) : null;
  return id ? (SCREENS[id] ?? null) : null;
}

const SCREENS: Record<string, string | null> = Object.fromEntries(
  UI_SECTIONS.map((x) => [x.id, x.screen]),
);
