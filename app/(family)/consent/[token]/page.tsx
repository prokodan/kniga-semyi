import type { Metadata } from "next";
import { PolicyFooter } from "@/components/legal/PolicyLink";
import { consentV2, recordingAllowed } from "@/lib/consent";
import { getFamilyByToken } from "@/lib/db/access";
import { flag } from "@/lib/flags";
import { LANG_LOCK_WARNING } from "@/lib/payments/langs";
import { familyBookLangs } from "@/lib/pipeline/book-langs";
import { LinkNotFound } from "../../_ui/LinkNotFound";
import { ConsentAgree, ConsentDone } from "./ConsentAgree";
import { ConsentRecorder } from "./ConsentRecorder";
import { consentText } from "./text";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Согласие на запись · Книга семьи", robots: { index: false, follow: false } };

type Props = { params: Promise<{ token: string }>; searchParams: Promise<{ next?: string }> };

// Голосовое согласие — обязательно до первой записи рассказчика.
// #577 (флаг consent_v2): голосового согласия в пути нет — здесь запасной экран с галочкой (семья без согласия: создана
// админкой / кабинетом АКНЦ / до флага). Сюда ведут /f/<токен> и /record/<токен> (?next=record), пока согласия нет.
export default async function ConsentPage({ params, searchParams }: Props) {
  const { token } = await params;
  const view = await getFamilyByToken(token);
  if (!view || !view.storyteller) return <LinkNotFound />;
  const st = view.storyteller;
  const ctx = { familyId: view.family.id, labs: view.family.labs };
  const langLock = flag("lang_kk", ctx) && flag("lang_change", ctx);

  if (consentV2(view.family)) {
    const next = (await searchParams).next === "record" ? "record" : "family";
    const done = await recordingAllowed(view, st);
    return (
      <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8" data-consent="v2">
        <p className="text-sm tracking-widest text-muted uppercase">Книга семьи · {view.family.name}</p>
        <h1 className="font-serif text-3xl leading-tight">Перед первым рассказом</h1>
        <p className="text-elder text-ink-soft">
          {st.name} будет рассказывать о своей жизни, а мы бережно сохраним эти рассказы в книге вашей семьи. Нужно только
          ваше подтверждение, что {st.name} знает об этом и даёт согласие.
        </p>
        {/* #306 (флаг lang_change): предупреждение о языках — как было на голосовом согласии */}
        {!done && langLock && (
          <p className="rounded-card border border-gold bg-paper p-3 text-sm text-ink-soft">
            <strong>Важно.</strong> {LANG_LOCK_WARNING} Языки книги можно выбрать на странице книги.
          </p>
        )}
        {done ? <ConsentDone token={token} /> : <ConsentAgree token={token} storytellerId={st.id} next={next} gender={st.gender ?? null} />}
        <PolicyFooter from={`/consent/${token}`} />
      </main>
    );
  }

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8">
      <p className="text-sm tracking-widest text-muted uppercase">Шаг 1 из 2 · согласие</p>
      <h1 className="font-serif text-3xl leading-tight">Согласие на запись</h1>
      <p className="text-ink-soft">
        Перед первым рассказом попросите {st.name} прочитать вслух или повторить за вами эти слова. Это займёт меньше минуты.
      </p>
      <blockquote className="rounded-card border-l-4 border-seal bg-paper-deep p-5 text-elder text-ink">{consentText(st.name, familyBookLangs(view.family))}</blockquote>
      {/* #306 (флаг lang_change): предупреждение заранее — до первой главы */}
      {!st.consent_at && langLock && (
        <p className="rounded-card border border-gold bg-paper p-3 text-sm text-ink-soft">
          <strong>Важно.</strong> {LANG_LOCK_WARNING} Языки книги можно выбрать на странице книги.
        </p>
      )}
      <ConsentRecorder token={token} storytellerId={st.id} already={Boolean(st.consent_at)} />
    </main>
  );
}
