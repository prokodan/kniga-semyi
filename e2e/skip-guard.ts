// Р0 (#1760): сторож пропусков. Девять голосовых тестов пропускали сами себя (`project.name !== "iphone"` после переезда в
// iphone-voice), а job оставался зелёным. Теперь в CI прогон падает, если тест пропущен, а его нет в списке ниже.
//
// Пропуск разрешён, только когда тот же тест идёт в ДРУГОМ проекте (runsIn): например, снимки снимаем один раз, на iPhone.
// Добавить строку можно, лишь назвав этот проект; что он сам себя там не пропускает, проверяет scripts/e2e-skip-guard.test.ts.
// Строка, под которую больше ничего не подходит, — тоже ошибка: иначе по ней молча пройдёт будущий пропуск.
import type { FullConfig, FullResult, Reporter, Suite, TestCase } from "@playwright/test/reporter";

export interface AllowedSkip {
  /** проект, где тест пропущен */
  project: string;
  /** файл в e2e/ */
  file: string;
  /** какие тесты файла (по «describe › название») */
  title: RegExp;
  /** проект, где эти же тесты идут */
  runsIn: string;
  why: string;
}

const pixelOnce = (file: string, title: RegExp, why = "снимки и длинный путь — один раз, на iPhone"): AllowedSkip => ({ project: "pixel", file, title, runsIn: "iphone", why });
const START_V3 = "start_v3 включён только на втором сайте (e2e/env.ts)";

export const ALLOWED_SKIPS: readonly AllowedSkip[] = [
  pixelOnce("d2-screens.family.spec.ts", /^D2 снимки › (хаб книги|запись|киоск)$/),
  pixelOnce("e1-screens.family.spec.ts", /^E1 снимки › (глава и голос по QR|книга и оплата)$/),
  pixelOnce("editions-ui.family.spec.ts", /^версии книги: «Корни» → стена/),
  pixelOnce("interview-walk.family.spec.ts", /^интервью «дедушки» от \/start до «Слов внукам»/),
  pixelOnce("pdf-v3.family.spec.ts", /^PDF v3: снимки страниц/),
  pixelOnce("photo-pdf.family.spec.ts", /^Ф3: фото главы в PDF › добавили фото/, "файл PDF от телефона не зависит"),
  pixelOnce("review-checks.family.spec.ts", /^экраны \/review 2\.0/),
  pixelOnce("rukr-chapter-screens.family.spec.ts", /^RU \+ KR: (глава и \/listen|словарь имён)/),
  pixelOnce("rukr-screens.family.spec.ts", /^RU \+ KR: снимки/),
  pixelOnce("start-draft.family.spec.ts", /^\/start: политика в той же вкладке/, "поведение вкладки Safari"),
  pixelOnce("tales.family.spec.ts", /^две сказки — две страницы/, "семьи теста общие — только один браузер"),
  { project: "pixel", file: "question-voice.family.spec.ts", title: /^(#593: (Slow 3G|отклик сразу после ответа)|#630 \(б\))/, runsIn: "iphone-voice", why: "голос iPhone Safari" },
  { project: "pixel", file: "voice-sync.family.spec.ts", title: /^(библиотека с откликами|синтез готовится|текст долго не приходит|журнал: )/, runsIn: "iphone-voice", why: "голос iPhone Safari" },
  { project: "saas", file: "start-any-lang-saas.journey.spec.ts", title: /› книга [a-z,]+: лист/, runsIn: "saas-supabase-js", why: START_V3 },
  { project: "saas", file: "start-traditions-saas.journey.spec.ts", title: /^А5: традиции предлагаем/, runsIn: "saas-supabase-js", why: START_V3 },
  { project: "saas", file: "start-v3-saas.journey.spec.ts", title: /^Л1c: (общая ссылка|ссылка АКНЦ|prefers-reduced-motion)/, runsIn: "saas-supabase-js", why: START_V3 },
  { project: "saas-supabase-js", file: "google-login.journey.spec.ts", title: /^(S1г: «Войти через Google» → Google|Т15 \(#1170\): |#2090: )/, runsIn: "saas", why: "GOOGLE_* заданы только основному сайту" },
  { project: "tablet-android", file: "kiosk-tablet.spec.ts", title: /^планшет ipad-/, runsIn: "tablet-ipad", why: "размеры iPad — в WebKit" },
  { project: "tablet-ipad", file: "kiosk-tablet.spec.ts", title: /^планшет android-/, runsIn: "tablet-android", why: "размеры Android — в Chromium" },
];

/** Тест, как его видит сторож. */
export interface GuardedTest {
  project: string;
  file: string;
  title: string;
  skipped: boolean;
  /** причина из test.skip(…); нет — тест не дошёл до запуска */
  reason?: string;
}

const matches = (a: AllowedSkip, t: GuardedTest) => a.project === t.project && a.file === t.file && a.title.test(t.title);

/** Что не так с пропусками прогона; пусто — всё в порядке. */
export function skipProblems(tests: readonly GuardedTest[], allowed: readonly AllowedSkip[] = ALLOWED_SKIPS): string[] {
  const out: string[] = [];
  for (const t of tests) {
    if (t.skipped && !allowed.some((a) => matches(a, t))) out.push(`пропущен [${t.project}] ${t.file} › ${t.title}${t.reason ? ` — «${t.reason}»` : ""}`);
  }
  const projects = new Set(tests.map((t) => t.project));
  for (const a of allowed) {
    if (!projects.has(a.project)) continue; // проект в этом прогоне не выбран
    const mine = tests.filter((t) => matches(a, t));
    if (!mine.length) out.push(`лишнее разрешение: [${a.project}] ${a.file} ${a.title} — таких тестов нет`);
    for (const t of mine) if (!t.skipped) out.push(`лишнее разрешение: [${a.project}] ${a.file} › ${t.title} — тест идёт, пропускать не нужно`);
  }
  return out;
}

const seen = (t: TestCase): GuardedTest => {
  const [, project = "", file = "", ...title] = t.titlePath();
  return { project, file: file.split(/[\\/]/).pop()!, title: title.join(" › "), skipped: t.outcome() === "skipped", reason: t.annotations.find((a) => a.type === "skip" || a.type === "fixme")?.description };
};

/** Репортер Playwright (подключён в playwright.config.ts для CI): итог «passed» с неразрешённым пропуском → «failed». */
export default class SkipGuard implements Reporter {
  private root: Suite | null = null;

  onBegin(_config: FullConfig, suite: Suite) {
    this.root = suite;
  }

  async onEnd(result: FullResult) {
    // прогон и так красный: за упавшим тестом «не дошли» остальные — это не пропуски
    if (result.status !== "passed" || !this.root) return;
    const tests = this.root.allTests().map(seen);
    const problems = skipProblems(tests);
    console.log(`\nСторож пропусков: выполнено ${tests.filter((t) => !t.skipped).length}, пропущено ${tests.filter((t) => t.skipped).length}, замечаний ${problems.length}`);
    if (!problems.length) return;
    for (const p of problems) console.log(`${process.env.GITHUB_ACTIONS ? "::error::" : ""}Сторож пропусков: ${p}`);
    console.log("Как быть: включить тест или назвать проект, где он идёт, — e2e/skip-guard.ts (ALLOWED_SKIPS)");
    return { status: "failed" as const };
  }

  printsToStdio() {
    return false;
  }
}
