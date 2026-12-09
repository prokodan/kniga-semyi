// /admin/chapters — главы сборщика книги 2.0 (#447, флаг book_assembler): что собрано, что отклонено проверками и почему,
// и «пробелы» — пустые must-пункты костяка раздела (их закроет интервью, 2c). Только команда: вход — наш ADMIN_PIN.
// Токенов семей здесь нет — статус, оценки и замечания проверок.
// Волна 3a: «Уровень книги» (противоречия между главами, слова семьи без значения, связки) и проверка главы человеком —
// «Показывать рассказами» / «Всё равно показать главой» (только при отказе по связности или голосу). Чтобы решать не
// вслепую, текст главы раскрывается под «Прочитать главу» — только у глав, по которым возможно решение.
// ОТК #599 (docs/v2/QUALITY_OTK.md): «Паспорт книги» семьи — те же функции, что считают паспорт прогона eval
// (lib/otk/passport.ts), по строкам book_chapters; у главы — ответ попарного судьи (подфлаг judge_pairwise).
// #464 / #497: «Собрать главы семьи сейчас» — внутренний инструмент: все разделы семьи тем же путём, что таймер, без
// ожидания 10 минут и без окна 48 ч (тестовые семьи staging записаны раньше — таймер их уже не видит).
// А1е (принцип приватности №1): семья — псевдонимом «fam-…», рассказчик — «рассказчик»; тексты глав, подзаголовки,
// связки, замечания проверок, противоречия, слова семьи и «Книга+» — только у демо и семей, раскрытых «Показать данные
// семьи» в /admin/families (журнал доступа + тревога в бот). Числа, статусы и решения проверок видны всегда.
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Badge, btnCls, btnGhostCls, Card, fmtTime, inputCls, Notice, Section } from "@/components/admin/ui";
import { BLOCKS } from "@/content/questions/blocks";
import { COHERENCE_MIN, VOICE_MIN } from "@/lib/book/assemble/checks";
import { getBookLevel, type BookLevelView } from "@/lib/book/build";
import { conflictText } from "@/lib/book/level/conflicts";
import { needsTranslationReview, readBack, type BackFlag } from "@/lib/book/assemble/back";
import { unratedLabel } from "@/lib/book/assemble/job";
import { activeReview, canShowAnyway, canShowAsStories, canShowTranslation, isMainRow, translationHeld } from "@/lib/book/level/review";
import { bookLangs } from "@/lib/book/texts";
import { getDbOrNull } from "@/lib/db";
import { flag } from "@/lib/flags";
import { resultFromRows } from "@/lib/otk/from-rows";
import { criterionRows, langWhyText, passport, pct as sharePct, STATUS_ICON } from "@/lib/otk/passport";
import { PAIRWISE_AXES, PAIRWISE_AXIS_RU } from "@/lib/otk/result";
import type { BookChapter, BookLang } from "@/lib/types";
import { canSeeFamily, familyTitle, HIDDEN_TEXT, tellerTitle } from "@/lib/privacy/label";
import { adminPrivacy } from "../_lib/privacy";
import { isAdmin, isAdminConfigured } from "../ai/_lib/session";
import { familyOptions, type FamilyOption } from "./_lib/assemble-now";
import { assembleNowAction, reviewChapterAction } from "./actions";
import { BookPlus } from "./BookPlus";

/** Столько семей (последних по главам) показываем в блоке «Уровень книги» — у каждой свои запросы к базе. */
const LEVEL_FAMILIES = 12;

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Главы · админка · Книга семьи", robots: { index: false, follow: false } };

type Tone = "ok" | "near" | "over" | "off" | "info";
const STATUS: Record<BookChapter["status"], { label: string; tone: Tone }> = {
  assembling: { label: "собирается", tone: "near" },
  checking: { label: "ждёт оценщика", tone: "near" },
  translating: { label: "переводится", tone: "near" },
  ready: { label: "готова", tone: "ok" },
  rejected: { label: "отклонена проверками — показываем историями", tone: "over" },
  failed: { label: "не прошла — показываем историями", tone: "over" },
};

const pct = (n: unknown) => (typeof n === "number" ? `${Math.round(n * 100)} %` : "—");
const num = (n: unknown) => (typeof n === "number" ? n.toFixed(2) : "—");

export default async function ChaptersPage({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  if (!isAdminConfigured() || !(await isAdmin())) redirect("/admin");
  const sp = await searchParams;
  const db = getDbOrNull();
  let options: FamilyOption[] = [];
  let rows: BookChapter[] = [];
  let error: string | null = null;
  const names = new Map<string, string>();
  const tellers = new Map<string, string>();
  const famLangs = new Map<string, BookLang[]>();
  // А1е: кого можно показывать по содержимому — демо и раскрытые сейчас
  const privacy = await adminPrivacy();
  const openIds = new Set<string>();
  if (db) {
    const res = await db.from("book_chapters").select("*").order("updated_at", { ascending: false }).limit(200);
    if (res.error) error = res.error.message;
    rows = (res.data ?? []) as BookChapter[];
    const fam = [...new Set(rows.map((r) => r.family_id))];
    const tel = [...new Set(rows.map((r) => r.storyteller_id))];
    if (fam.length)
      for (const f of ((await db.from("families").select("id, name, book_langs, is_demo").in("id", fam)).data ?? []) as { id: string; name: string; book_langs?: BookLang[]; is_demo?: boolean }[]) {
        names.set(f.id, familyTitle(f, privacy.revealed, privacy.salt));
        if (canSeeFamily(f, privacy.revealed)) openIds.add(f.id);
        famLangs.set(f.id, bookLangs(f));
      }
    if (tel.length) for (const t of ((await db.from("storytellers").select("id, name").in("id", tel)).data ?? []) as { id: string; name: string }[]) tellers.set(t.id, t.name);
    options = await familyOptions(db, privacy).catch(() => []);
  }
  const open = (familyId: string) => openIds.has(familyId);
  const famLabel = (familyId: string) => names.get(familyId) ?? familyTitle({ id: familyId }, privacy.revealed, privacy.salt);
  const tellerOf = (r: Pick<BookChapter, "family_id" | "storyteller_id">) => tellerTitle(tellers.get(r.storyteller_id), open(r.family_id));
  // #495: главная строка главы — сборка (русская или, у главы из казахского оригинала, казахская)
  const ru = rows.filter((r) => isMainRow(r));
  // #494 / #529: переводы глав, которые стоит проверить человеку (обратный перевод нашёл major или имя не по словарю)
  const toReview = rows.filter((r) => needsTranslationReview(r));
  // волна 3a: уровень книги — по семьям с главами (последние первыми); семья без флага — null
  const levels: { id: string; level: BookLevelView }[] = [];
  for (const id of [...new Set(ru.map((r) => r.family_id))].slice(0, LEVEL_FAMILIES)) {
    const level = await getBookLevel(id);
    if (level) levels.push({ id, level });
  }
  // ОТК: паспорт книги каждого рассказчика этих семей — по тем же строкам и тем же функциям, что отчёт eval
  const passports = levels.flatMap(({ id, level }) =>
    [...new Set(ru.filter((r) => r.family_id === id).map((r) => r.storyteller_id))].map((storytellerId) => {
      const result = resultFromRows({ storytellerId, name: tellerTitle(tellers.get(storytellerId), open(id)), langs: famLangs.get(id) ?? ["ru"], rows: rows.filter((r) => r.family_id === id), level });
      const p = passport([result]);
      return { id, storytellerId, result, p, rows: criterionRows(p) };
    }),
  );
  const gaps = ru.filter((r) => r.gaps?.length);
  const blockRu = (b: string) => BLOCKS.find((x) => x.id === b)?.ru ?? b;

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-4 text-ink">
      <h1 className="text-xl font-semibold">Главы сборщика</h1>
      <p className="text-sm text-muted">
        Глава = раздел карты жизни одним связным текстом (флаг <code className="font-mono">book_assembler</code>:{" "}
        {flag("book_assembler") ? "включён в этом окружении" : "здесь выключен — только семьям из «Семьи»"}). Собирается через ~10 минут после
        готовой истории. Порог «Голоса» — {pct(VOICE_MIN)}, «Связности» — {COHERENCE_MIN}. Готовую главу семья с флагом видит на своей
        странице и в PDF (#464); отклонённую — историями, как раньше. С подфлагом <code className="font-mono">judge_pairwise</code> показ решает
        сравнение «глава против рассказов» (ОТК), а «Связность» — только подсказка, где чинить.
      </p>
      <Link href="/admin" className="flex min-h-12 items-center rounded-button border border-line bg-paper px-4 text-sm">
        ← Пульт
      </Link>
      {!db ? <Notice tone="info">База не настроена — глав нет.</Notice> : null}
      {error ? <Notice tone="err">Не удалось прочитать главы: {error}. Если миграция ещё не применена — запустите migrate.</Notice> : null}
      {sp.ok ? <Notice tone="ok">{sp.ok}</Notice> : null}
      {sp.err ? <Notice tone="err">{sp.err}</Notice> : null}

      <Section
        id="now"
        title="Собрать главы семьи сейчас"
        hint="Внутренний инструмент: все разделы с готовыми историями, все языки книги — тем же путём, что таймер, но не дожидаясь 10 минут и без окна 48 часов."
      >
        {options.length === 0 ? (
          <p className="text-sm text-muted">Семей с готовыми историями нет.</p>
        ) : (
          <form action={assembleNowAction} className="flex flex-col gap-3">
            <label className="flex flex-col gap-1 text-sm">
              Семья
              <select name="family" required defaultValue="" className={inputCls}>
                <option value="" disabled>
                  Выберите семью…
                </option>
                {options.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} · разделов {f.sections}, историй {f.stories} · {f.langs.join(" + ")} · готовых глав {f.ready}
                    {f.flagOn ? "" : " · флаг выключен"}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex min-h-12 items-center gap-3 text-sm">
              <input type="checkbox" name="force" className="size-5 accent-seal" />
              <span>Пересобрать заново и готовые, и отклонённые главы (после смены промпта сборщика; пока идёт сборка, семья видит истории)</span>
            </label>
            <button type="submit" className={btnCls}>
              Собрать главы семьи сейчас
            </button>
            <p className="text-sm text-muted">
              Без галочки готовые и отклонённые главы не трогаем: соберутся разделы, которых ещё нет, и недостающие переводы. Шаги уже
              собранных по тем же историям глав берутся из кэша ИИ и денег не стоят.
            </p>
          </form>
        )}
      </Section>

      <Section id="gaps" title={`Пробелы — пустые обязательные пункты (${gaps.reduce((n, r) => n + r.gaps.length, 0)})`} hint="Чего не хватает главе: интервью спросит об этом следующими вопросами.">
        {gaps.length === 0 ? <p className="text-sm text-muted">Пробелов нет.</p> : null}
        {gaps.map((r) => (
          <Card key={`gap-${r.id}`}>
            <p className="font-medium">
              {famLabel(r.family_id)} · {tellerOf(r)} · «{blockRu(r.block)}»
            </p>
            <ul className="list-disc pl-5 text-sm">
              {r.gaps.map((g) => (
                <li key={g.item}>
                  <span className="font-mono">{g.item}</span> {g.title} <span className="text-muted">({g.questions.join(", ")})</span>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </Section>

      <Section
        id="passport"
        title="Паспорт книги"
        hint="ОТК: что семья видит в книге и почему — по той же спецификации, что прогон eval (lib/otk/spec.ts). «Глава против рассказов» — ответ отдельной модели-судьи в двух порядках; считается у семей с подфлагом judge_pairwise."
      >
        {passports.length === 0 ? <p className="text-sm text-muted">Семей с флагом и главами нет.</p> : null}
        {passports.map(({ id, storytellerId, result, p, rows: crit }) => (
          <Card key={`passport-${id}-${storytellerId}`}>
            <p className="font-medium">
              {famLabel(id)} · {result.name}
            </p>
            <p className="text-sm">
              Показано главой:{" "}
              {p.byLang.map((l) => (
                <span key={`${l.kind}-${l.lang}`} className="mr-3">
                  {l.kind === "translation" ? (
                    // #634: перевод главой — две доли: от глав, показанных главой на языке рассказа (только их и можно
                    // показать главой в переводе), и от всех разделов (что видит читатель)
                    <>
                      <b>перевод {l.lang}</b> {l.shareOfBase === null ? "—" : sharePct(l.shareOfBase)} глав ({l.chapter} из {l.base}) · {sharePct(l.share)} разделов ({l.chapter} из {l.total})
                    </>
                  ) : (
                    <>
                      <b>{l.lang}</b> {l.chapter} из {l.total} ({sharePct(l.share)})
                    </>
                  )}
                </span>
              ))}
              {p.shown.unrated ? <span className="text-muted">· ждут оценщика — {p.shown.unrated}</span> : null}
              {p.thin ? <span className="text-muted"> · не собирались (мало слов) — {p.thin}</span> : null}
            </p>
            {p.byLang
              .filter((l) => l.kind === "translation" && langWhyText(l))
              .map((l) => (
                <p key={`why-${l.lang}`} className="text-sm text-muted">
                  Перевод {l.lang} — {langWhyText(l)}
                </p>
              ))}
            <p className="text-sm">
              Глава против рассказов:{" "}
              {p.preference ? (
                <>
                  глава — <b>{p.preference.wins}</b>, равно — <b>{p.preference.ties}</b>, рассказы — <b>{p.preference.losses}</b> из {p.preference.n}
                </>
              ) : (
                <span className="text-muted">судья не сравнивал (подфлаг judge_pairwise выключен или главы собраны до него)</span>
              )}
              {p.preference ? (
                <span className="text-muted">
                  {" "}
                  · по осям (глава / равно / рассказы): {PAIRWISE_AXES.map((k) => `${PAIRWISE_AXIS_RU[k]} ${p.axes[k]?.chapter ?? 0}/${p.axes[k]?.tie ?? 0}/${p.axes[k]?.stories ?? 0}`).join(", ")}
                </span>
              ) : null}
            </p>
            <ul className="text-sm">
              {crit
                .filter((r) => r.criterion.level !== "translation" && r.status !== "nodata" && r.criterion.id !== "chapter.pairwise" && r.criterion.id !== "chapter.shown")
                .map((r) => (
                  <li key={r.criterion.id}>
                    {STATUS_ICON[r.status]} {r.criterion.title}: {r.metric.text}
                    {r.criterion.eval.gate && r.target !== "—" ? <span className="text-muted"> (нужно {r.target})</span> : null}
                  </li>
                ))}
            </ul>
            {result.chapters.some((c) => c.shown === "stories") && !open(id) ? (
              <p className="text-sm text-muted">Разделы рассказами: {result.chapters.filter((c) => c.shown === "stories").length} · почему — {HIDDEN_TEXT}</p>
            ) : null}
            {result.chapters.some((c) => c.shown === "stories") && open(id) ? (
              <details className="text-sm">
                <summary className="flex min-h-12 cursor-pointer items-center underline-offset-4 hover:underline">Разделы рассказами: почему</summary>
                <ul className="list-disc pl-5">
                  {result.chapters
                    .filter((c) => c.shown === "stories")
                    .map((c) => (
                      <li key={c.block}>
                        «{c.title}» — {c.thin ? "не собиралась: рассказчик отвечает очень коротко" : c.reasons.join("; ") || "отклонена проверками"}
                      </li>
                    ))}
                </ul>
              </details>
            ) : null}
          </Card>
        ))}
      </Section>

      <Section
        id="level"
        title="Уровень книги"
        hint="Что видно только на всей книге: противоречия между главами (семья видит их на странице книги как «Проверьте: …» и правит истории сама — мы не правим), слова семьи без значения в глоссарии (во вставку «Слова нашей семьи» не попали) и связки между главами."
      >
        {levels.length === 0 ? <p className="text-sm text-muted">Семей с флагом и главами нет.</p> : null}
        {levels.map(({ id, level }) => {
          const mine = ru.filter((r) => r.family_id === id);
          const linked = mine.filter((r) => r.link?.trim());
          const refused = mine.filter((r) => (r.scores as { link?: { ok?: boolean } }).link?.ok === false);
          return (
            <Card key={`level-${id}`}>
              <p className="font-medium">{famLabel(id)}</p>
              <p className="text-sm text-muted">
                Противоречий — {level.conflicts.length} · слов во вставке — {level.words.words.length} · слов без значения — {level.words.missing.length} · фраз
                «Наказа внукам» — {level.behest.length} · связок — {linked.length}
                {refused.length ? `, не прошли проверки — ${refused.length}` : ""}
              </p>
              {!open(id) && (level.conflicts.length || level.words.missing.length || refused.length) ? <p className="text-sm text-muted">Противоречия, слова и связки — {HIDDEN_TEXT}</p> : null}
              {open(id) && level.conflicts.length ? (
                <ul className="list-disc pl-5 text-sm text-seal">
                  {level.conflicts.map((c, i) => (
                    <li key={i}>
                      Проверьте: {conflictText(c)}{" "}
                      <span className="text-muted">
                        («{c.a.title}» ↔ «{c.b.title}»)
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}
              {open(id) && level.words.missing.length ? (
                <p className="text-sm">
                  Слова без значения (нет ни в словаре семьи, ни в глоссарии пакета): <span className="font-medium">{level.words.missing.join(", ")}</span>
                </p>
              ) : null}
              {(open(id) ? refused : []).map((r) => (
                <p key={`link-${r.id}`} className="text-sm text-muted">
                  «{blockRu(r.block)}» без связки: {((r.scores as { link?: { reasons?: string[] } }).link?.reasons ?? []).join("; ") || "не прошла проверки"}
                </p>
              ))}
            </Card>
          );
        })}
      </Section>

      {/* волна 5, чат E: «Решения» семьи и «Рецепт семьи» — отдельным блоком (app/admin/chapters/BookPlus.tsx) */}
      <BookPlus levels={levels} names={new Map(levels.map(({ id }) => [id, famLabel(id)]))} open={openIds} />

      <Section
        id="chapters"
        title={`Главы (${rows.length})`}
        hint={`Последние 200 строк book_chapters: сборка главы и её переводы.${toReview.length ? ` Проверить перевод — ${toReview.length}: глава показывается семье, но обратный перевод другой моделью нашёл расхождения (#494) или имя не по словарю семьи (#529).` : ""}`}
      >
        {rows.length === 0 ? <p className="text-sm text-muted">Глав пока нет.</p> : null}
        {rows.map((r) => {
          const s = r.scores as { voice?: { share?: number }; lengthRatio?: number; coherence?: { avg?: number; comment?: string }; names?: { flagged?: number }; models?: Record<string, string>; pairwise?: { verdict?: string } };
          const otk = (r.checks ?? []).find((c) => c.check === "pairwise" && c.severity === "info");
          // чат D (флаг chapter_polish): литературная запись — применена или почему осталась исходная глава
          const polish = (r.checks ?? []).find((c) => c.check === "polish");
          const fails = (r.checks ?? []).filter((c) => c.severity === "fail");
          const fixed = (r.checks ?? []).filter((c) => c.severity === "fixed");
          const main = isMainRow(r);
          const back = main ? null : readBack(r.scores);
          const review = needsTranslationReview(r);
          const notes = (r.checks ?? []).filter((c) => c.severity === "review" || c.check === "name:dict");
          // #570: оценщик ответил не по формату — «не оценено, попытка N, следующая через …» (пауза — unratedPause)
          const unrated = main ? unratedLabel(r) : null;
          const status = unrated ? { label: unrated, tone: "near" as Tone } : !main && r.status === "checking" ? { label: "ждёт обратного перевода", tone: "near" as Tone } : STATUS[r.status];
          // А1е: тексты и замечания с цитатами — только демо и раскрытым; остальным — счётчики
          const seen = open(r.family_id);
          const hiddenParts = [r.title, s.coherence?.comment, otk, polish, main && r.link?.trim()].filter(Boolean).length + fails.length + notes.length + fixed.length;
          return (
            <Card key={r.id}>
              <p className="flex flex-wrap items-center gap-2">
                <span className="font-medium">
                  {famLabel(r.family_id)} · «{blockRu(r.block)}» · {r.lang}
                </span>
                <Badge tone={status.tone}>{status.label}</Badge>
                {review ? <Badge tone="near">проверить перевод</Badge> : null}
                {!main && r.status === "ready" && translationHeld(r) ? <Badge tone="near">семья видит переводы историй</Badge> : null}
              </p>
              <p className="text-sm text-muted">
                {tellerOf(r)} · историй {r.story_order?.length ?? 0} · {fmtTime(r.updated_at)}
                {main ? ` · голос ${pct(s.voice?.share)} · длина ${num(s.lengthRatio)} · связность ${num(s.coherence?.avg)} · перечень имён ${s.names?.flagged ?? "—"}` : ""}
                {main && r.lang !== "ru" ? " · собрана из оригинала рассказа" : ""}
                {back ? ` · обратный перевод: смысл ${back.meaning ?? "—"} из 5, major ${back.major.length}, minor ${back.minor}${back.model ? ` (${back.model})` : ""}` : ""}
                {back?.error ? ` · обратный перевод не состоялся: ${back.error}` : ""}
                {s.models ? ` · модели: ${Object.entries(s.models).map(([k, v]) => `${k} ${v}`).join(", ")}` : ""}
              </p>
              {!seen && hiddenParts ? (
                <p className="text-sm text-muted">
                  Подзаголовок, замечания проверок ({fails.length + notes.length + fixed.length}) и связка — {HIDDEN_TEXT}
                  {fails.length ? ` · не прошли: ${[...new Set(fails.map((c) => c.check))].join(", ")}` : ""}
                </p>
              ) : null}
              {seen && r.title ? <p className="text-sm">Подзаголовок: «{r.title}»</p> : null}
              {seen && s.coherence?.comment ? <p className="text-sm">Оценщик: {s.coherence.comment}</p> : null}
              {seen && otk ? <p className="text-sm">{otk.detail}</p> : null}
              {seen && polish ? <p className="text-sm">{polish.detail}</p> : null}
              {seen && fails.length ? (
                <ul className="list-disc pl-5 text-sm text-seal">
                  {fails.map((c, i) => (
                    <li key={i}>
                      {c.check}: {c.detail}
                    </li>
                  ))}
                </ul>
              ) : null}
              {seen && notes.length ? (
                <ul className="list-disc pl-5 text-sm">
                  {notes.map((c, i) => (
                    <li key={i}>
                      {c.check === "name:dict" ? "имя не по словарю семьи" : "обратный перевод"}: {c.detail}
                    </li>
                  ))}
                </ul>
              ) : null}
              {seen && fixed.length ? <p className="text-sm text-muted">Исправлено без ИИ: {fixed.map((c) => c.detail).join("; ")}</p> : null}
              {seen && main && r.link?.trim() ? <p className="text-sm">Связка с предыдущей главой: «{r.link}»</p> : null}
              {main ? <Review row={r} seen={seen} /> : <TranslationReview row={r} seen={seen} original={rows.find((x) => isMainRow(x) && x.family_id === r.family_id && x.storyteller_id === r.storyteller_id && x.block === r.block) ?? null} />}
            </Card>
          );
        })}
      </Section>
    </main>
  );
}

/**
 * Волна 3a: проверка главы человеком. Готовая глава — «Показывать рассказами»; отклонённая только по связности или
 * голосу — «Всё равно показать главой»; при отказе по фактам, годам, «потеряно при сборке» и остальному кнопки нет.
 * По умолчанию ничего не меняется; решение (кто / когда / что) относится к этой сборке главы.
 */
function Review({ row, seen }: { row: BookChapter; seen: boolean }) {
  const review = activeReview(row);
  const stale = row.review && !review;
  const action = review ? "reset" : canShowAsStories(row) ? "stories" : canShowAnyway(row) ? "chapter" : null;
  if (!action && !stale) return null;
  const label = action === "reset" ? "Вернуть как было" : action === "stories" ? "Показывать рассказами" : "Всё равно показать главой";
  return (
    <div className="mt-2 flex flex-col gap-2 border-t border-line pt-3">
      {review ? (
        <p className="text-sm">
          Решение: <b>{review.show === "stories" ? "показывать рассказами" : "показывать главой"}</b> — {review.by}, {fmtTime(review.at)}
        </p>
      ) : null}
      {stale ? <p className="text-sm text-muted">Прежнее решение ({row.review?.by}) относилось к прошлой сборке главы и больше не действует.</p> : null}
      {action ? (
        <>
          {row.text?.trim() && !seen ? <p className="text-sm text-muted">Текст главы — {HIDDEN_TEXT}</p> : null}
          {row.text?.trim() && seen ? (
            <details className="text-sm">
              <summary className="flex min-h-12 cursor-pointer items-center underline-offset-4 hover:underline">Прочитать главу</summary>
              <div className="flex flex-col gap-2 whitespace-pre-line rounded-card bg-paper-deep p-3">
                {row.epigraph ? <p className="italic">«{row.epigraph}»</p> : null}
                {row.text}
              </div>
            </details>
          ) : null}
          <form action={reviewChapterAction} className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <input type="hidden" name="id" value={row.id} />
            <input type="hidden" name="action" value={action} />
            {action === "reset" ? null : (
              <label className="flex flex-1 flex-col gap-1 text-sm">
                Кто решил
                <input name="by" required maxLength={60} placeholder="Ваше имя" autoComplete="name" className={inputCls} />
              </label>
            )}
            <button type="submit" className={action === "chapter" ? btnCls : btnGhostCls}>
              {label}
            </button>
          </form>
          {action === "chapter" ? (
            <p className="text-sm text-muted">
              Глава отклонена только по связности, голосу или сравнению с рассказами (ОТК) — факты, годы и слова рассказчика на месте. Прочитайте её перед решением.
            </p>
          ) : null}
        </>
      ) : null}
    </div>
  );
}

/** Текст с подсвеченными фрагментами (точное совпадение; что не нашли — не подсвечиваем). */
function Marked({ text, marks }: { text: string; marks: readonly string[] }) {
  const keys = [...new Set(marks.map((m) => m.trim()).filter((m) => m.length >= 2 && text.includes(m)))];
  if (!keys.length) return <>{text}</>;
  const re = new RegExp(`(${keys.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g");
  return (
    <>
      {text.split(re).map((part, i) =>
        keys.includes(part) ? (
          <mark key={i} className="rounded-sm bg-gold/25 px-0.5 text-ink">
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  );
}

/**
 * #567 «б» п. 6: перевод главы, который обратный перевод не принял (на этом языке семья видит переводы историй).
 * Рядом — русский оригинал главы и обратный перевод на русский с подсвеченными местами: решать можно, не читая
 * корейский. «Показать главой» пишет кто / когда в book_chapters.review этой сборки (как у русской главы).
 */
function TranslationReview({ row, original, seen }: { row: BookChapter; original: BookChapter | null; seen: boolean }) {
  const review = activeReview(row);
  const held = canShowTranslation(row);
  if (!held && !review) return null;
  const back = readBack(row.scores);
  const flags: BackFlag[] = [...(back?.major ?? []), ...(back?.disputed ?? [])];
  const action = review ? "reset" : "chapter";
  return (
    <div className="mt-2 flex flex-col gap-2 border-t border-line pt-3">
      {review ? (
        <p className="text-sm">
          Решение: <b>показывать перевод главой</b> — {review.by}, {fmtTime(review.at)}
        </p>
      ) : (
        <p className="text-sm">Обратный перевод не принял этот перевод — на этом языке семья видит переводы историй. Сравните смысл и решите.</p>
      )}
      {!seen ? <p className="text-sm text-muted">Оригинал, обратный перевод и спорные места — {HIDDEN_TEXT}</p> : null}
      {seen && back?.disputed?.length ? (
        <ul className="list-disc pl-5 text-sm text-muted">
          {back.disputed.map((f, i) => (
            <li key={i}>
              спорно (второй взгляд не согласился): {f.issue}
              {f.fragment ? ` («${f.fragment}»)` : ""}
            </li>
          ))}
        </ul>
      ) : null}
      {seen ? (
      <details className="text-sm">
        <summary className="flex min-h-12 cursor-pointer items-center underline-offset-4 hover:underline">Сравнить: русский оригинал и обратный перевод</summary>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <p className="font-medium">Русский оригинал главы</p>
            <div className="whitespace-pre-line rounded-card bg-paper-deep p-3">{original?.text ? <Marked text={original.text} marks={flags.map((f) => f.ru)} /> : "—"}</div>
          </div>
          <div className="flex flex-col gap-1">
            <p className="font-medium">Обратный перевод на русский{back?.model ? ` (${back.model})` : ""}</p>
            <div className="whitespace-pre-line rounded-card bg-paper-deep p-3">{back?.backRu ? <Marked text={back.backRu} marks={flags.map((f) => f.back)} /> : "Обратный перевод не сохранён (глава переведена до #567) — пересоберите главу."}</div>
          </div>
        </div>
      </details>
      ) : null}
      <form action={reviewChapterAction} className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <input type="hidden" name="id" value={row.id} />
        <input type="hidden" name="action" value={action} />
        {action === "reset" ? null : (
          <label className="flex flex-1 flex-col gap-1 text-sm">
            Кто решил
            <input name="by" required maxLength={60} placeholder="Ваше имя" autoComplete="name" className={inputCls} />
          </label>
        )}
        <button type="submit" className={action === "chapter" ? btnCls : btnGhostCls}>
          {action === "reset" ? "Вернуть как было" : "Показать главой"}
        </button>
      </form>
    </div>
  );
}
