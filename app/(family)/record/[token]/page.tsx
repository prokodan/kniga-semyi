import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { consentV2, recordingAllowed } from "@/lib/consent";
import { recordLoopView } from "@/lib/book/view/load";
import { blockProgress, getFamilyByToken } from "@/lib/db/access";
import { flag } from "@/lib/flags";
import { flagFor } from "@/lib/source-flag";
import { after } from "next/server";
import { familyBookLangs } from "@/lib/pipeline/book-langs";
import { LIFE_BLOCKS, type LifeBlock } from "@/lib/types";
import { markWelcome, welcomeState } from "@/lib/welcome/server";
import { LinkNotFound } from "../../_ui/LinkNotFound";
import { RecordChooser } from "./RecordChooser";
import { RecordFlow, type RecordTarget } from "./RecordFlow";
import { Welcome } from "./Welcome";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Запись рассказа · Книга семьи", robots: { index: false, follow: false } };

// Экран записи по вопросам. Без голосового согласия — сначала на /consent.
// #577 (флаг consent_v2): согласие любого вида (галочка или голосовое); нет — запасной экран /consent/<токен>?next=record.
// Чат G3 (флаг welcome_intro, #840): у семьи без историй — сначала приветствие рассказчика (до согласия), «К первому вопросу»
// → сюда же с ?welcome=done. Флаг выключен — ветка не трогается, всё как раньше.
export default async function RecordPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ welcome?: string; block?: string; q?: string; skipped?: string; resume?: string }>;
}) {
  const { token } = await params;
  const sp = await searchParams;
  const view = await getFamilyByToken(token);
  if (!view || !view.storyteller) return <LinkNotFound />;
  const welcome = welcomeState(view);
  if (welcome.show) {
    if (sp.welcome !== "done") {
      return <Welcome token={token} title={welcome.text.title} paragraphs={welcome.text.paragraphs} autoplay={welcome.autoplay} />;
    }
    // «К первому вопросу» нажали, а запись с телефона не дошла — повторяем на сервере
    const familyId = view.family.id;
    after(() => markWelcome(familyId, "done").catch((e: unknown) => console.warn("[welcome] done:", e instanceof Error ? e.message : e)));
  }
  const st = view.storyteller;
  if (consentV2(view.family)) {
    if (!(await recordingAllowed(view, st))) redirect(`/consent/${token}?next=record`);
  } else if (!st.consent_at) redirect(`/consent/${token}`);

  // #894 (флаг record_loop): книга записана — «Дополнить рассказ / выбрать главу» и «Ответить на пропущенное» вместо
  // первого «пустого» вопроса; ?skipped=1 — список пропущенного и до конца книги. Выбор (?block, ?q) — запись с него;
  // ?resume=1 — продолжить открытую сессию (после выбора экран сам меняет адрес на него: перезагрузка не начинает заново).
  const loopOn = flag("record_loop", { familyId: view.family.id, labs: view.family.labs ?? null });
  const target = loopOn ? recordTarget(sp) : null;
  if (loopOn && !target && sp.resume !== "1") {
    const loop = await recordLoopView(view).catch(() => null);
    if (loop && (loop.complete || (sp.skipped === "1" && loop.skippedQuestions.length > 0))) return <RecordChooser token={token} name={st.name} loop={loop} />;
  }

  const mine = view.stories.filter((s) => s.storyteller_id === st.id && !s.parent_story_id);
  const answered = [...new Set(mine.map((s) => s.question_id).filter((q): q is string => Boolean(q)))];
  // #414 п. 5: главы рассказчика по порядку записи — номер в «Посмотреть вторую главу»
  const chapterIds = mine
    .filter((s) => s.status !== "skipped")
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .map((s) => s.id);

  return (
    <RecordFlow
      token={token}
      {...(target ? { target } : {})}
      familyId={view.family.id}
      storyteller={{ id: st.id, name: st.name }}
      initialCovered={blockProgress(view.stories, st.id).covered}
      answeredQuestionIds={answered}
      showKo={familyBookLangs(view.family).includes("ko")}
      // #553: казахская строка под вопросом — рассказчик говорит по-казахски (флаг spoken_kk), интервью по костяку
      showKk={
        flag("book_assembler", { familyId: view.family.id, labs: view.family.labs ?? null }) &&
        flagFor("spoken_kk", { familyId: view.family.id, labs: view.family.labs ?? null, source: view.family.source }) &&
        (st.spoken_langs ?? []).includes("kk")
      }
      ux={flag("interview_ux", { familyId: view.family.id, labs: view.family.labs ?? null })}
      // #414 п. 5: глава = история; со сборщиком книги (#407 / #436, флаг book_assembler) — "section": глава = раздел,
      // «Посмотреть главу «Корни»» ведёт на страницу семьи к якорю #chapter-<раздел> (показ главы — #464)
      chapterMode={flag("book_assembler", { familyId: view.family.id, labs: view.family.labs ?? null }) ? "section" : "story"}
      // чат T: глава-раздел собирается сразу после закрытия раздела — «обычно за 1–2 минуты»
      chapterFast={flag("chapter_fast", { familyId: view.family.id, labs: view.family.labs ?? null })}
      chapterIds={chapterIds}
      voice={flag("question_voice", { familyId: view.family.id, labs: view.family.labs ?? null })}
      // U2: экран следующего вопроса — под голос (одна очередь звука), только вместе с question_voice
      voiceSync={flag("voice_sync", { familyId: view.family.id, labs: view.family.labs ?? null })}
      // #677 D: запись до 20 минут частями по 5 (кусок грузится и расшифровывается по ходу записи)
      longRecord={flag("long_record", { familyId: view.family.id, labs: view.family.labs ?? null })}
      // #851 п. 3: «Это уточнение к вопросу «…»» и «Записали.» перед уточнением — флаг touch_name_guard (как у движка —
      // только вместе с multi_topic и интервью по костяку)
      followupLine={
        flag("touch_name_guard", { familyId: view.family.id, labs: view.family.labs ?? null }) &&
        flag("multi_topic", { familyId: view.family.id, labs: view.family.labs ?? null }) &&
        flag("book_assembler", { familyId: view.family.id, labs: view.family.labs ?? null })
      }
    />
  );
}

/** #894: выбор семьи из адреса — глава (?block, с ?skipped=1 — её пропущенное) или один вопрос (?q). */
function recordTarget(sp: { block?: string; q?: string; skipped?: string }): RecordTarget | null {
  const block = sp.block && (LIFE_BLOCKS as readonly string[]).includes(sp.block) ? (sp.block as LifeBlock) : undefined;
  const questionId = sp.q && /^[a-z0-9-]{1,60}$/.test(sp.q) ? sp.q : undefined;
  if (!block && !questionId) return null;
  return { ...(block ? { block } : {}), ...(questionId ? { questionId } : {}), ...(block && sp.skipped === "1" ? { skipped: true } : {}) };
}
