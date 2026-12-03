import type { Metadata } from "next";
import { env } from "@/lib/env";
import { flag } from "@/lib/flags";
import { inviteTicket, isTeamInvite, type InviteFormFlag } from "@/lib/flags/invite";
import { startDefaultPacks } from "@/lib/interview/start-choices";
import { PolicyFooter } from "@/components/legal/PolicyLink";
import { startBackPath } from "./draft";
import { StartForm } from "./StartForm";
import { StartFormV2 } from "./StartFormV2";

export const metadata: Metadata = { title: "Создать книгу · Книга семьи" };

// Старт семьи: название книги, рассказчик (имя, годы, фото), дата вручения. ≤ 2 минут с телефона.
// #233 (флаг culture_packs): «Кто ваша семья?», язык рассказа, языки книги. #300: «По-казахски» — только с флагом spoken_kk.
// #301 (флаг culture_packs): отмечено заранее — по точке входа: ссылка АКНЦ `/start?pack=koryo` — корё-сарам (как сейчас),
// общая ссылка `/start` — ничего, семья выбирает сама; без корё-сарам — и без «우리 이야기» в шапке.
// #235: с древа («Записать историю мамы») приходят ?storyteller=&birthYear=&nameKo=&book= — поля заполнены заранее.
// #416: и ?birthPlace=, ?gender= (если известны). #415 (флаг storyteller_gender): «Укажите пол рассказчика».
// #341: и пакеты / языки этой семьи: ?pack=<слой> (можно несколько), ?spoken=ru,koryo, ?langs=ru,ko — отмечено заранее
// (только варианты анкеты; чужое значение — как без него). Одна ссылка АКНЦ `?pack=koryo` — как было.
// Решение Данила 01.12: новая раскладка (три пронумерованных блока, `StartFormV2`) — флаг start_v2 или приглашение
// команды `?invite=<TEAM_INVITE_SECRET>` (сверка на сервере; в форму — только билет, не секрет; неверный — обычная форма).
// Шапка «우리 이야기» — только при входе от АКНЦ (?pack=koryo), на общей ссылке — нет (это текст, без флага).
export default async function StartPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams;
  const one = (k: string) => {
    const v = q[k];
    return (Array.isArray(v) ? v[0] : v)?.trim().slice(0, 120) || undefined;
  };
  // #416: с древа — ещё место рождения и пол (?birthPlace=, ?gender=f|m), если они есть в книге
  const g = one("gender");
  const prefill = {
    name: one("book"),
    storytellerName: one("storyteller"),
    birthYear: one("birthYear")?.replace(/\D/g, "").slice(0, 4),
    storytellerNameKo: one("nameKo"),
    birthPlace: one("birthPlace"),
    gender: g === "f" || g === "m" ? g : undefined,
  } as const;
  const second = Boolean(one("from"));
  const secret = env.teamInviteSecret();
  const invited = isTeamInvite(one("invite"), secret);
  const on = (name: InviteFormFlag) => invited || flag(name);
  const v2 = invited || flag("start_v2");
  const packsOn = on("culture_packs");
  // #577: галочка согласия вместо голосового — флаг consent_v2 или приглашение команды
  const consentOn = on("consent_v2");
  const packParams = [q.pack].flat().filter((v): v is string => typeof v === "string");
  const initialPacks = [...new Set(packParams.flatMap((p) => startDefaultPacks(p.trim())))];
  const initialSpoken = one("spoken") ?? null;
  const initialBook = one("langs") ?? null;
  const ko = initialPacks.includes("koryo");
  const from = startBackPath(q);
  const choices = packsOn ? { kkOn: on("lang_kk"), spokenKkOn: on("spoken_kk"), langChangeOn: on("lang_change"), initialPacks, initialSpoken, initialBook } : null;
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-10">
      <header className="flex flex-col gap-2">
        <p className="text-sm tracking-widest text-muted uppercase">{ko ? "Книга семьи · 우리 이야기" : "Книга семьи"}</p>
        <h1 className="font-serif text-3xl leading-tight">Создадим книгу</h1>
        <p className="text-ink-soft">
          Пара строк о том, чьи рассказы будем записывать. Регистрация не нужна — в конце вы получите ссылку для всей семьи.
        </p>
        {invited && <p className="text-sm text-muted">По приглашению команды: в книге будут новые возможности.</p>}
        {second && <p className="rounded-card border border-gold bg-paper-deep px-4 py-3 text-ink-soft">Вторая книга в семье — со скидкой 40 %, древо в подарок.</p>}
      </header>
      {v2 ? (
        <StartFormV2 prefill={prefill} genderOn={on("storyteller_gender")} choices={choices} invite={invited && secret ? inviteTicket(secret) : undefined} consentOn={consentOn} from={from} />
      ) : (
        <StartForm prefill={prefill} genderOn={flag("storyteller_gender")} choices={choices} consentOn={consentOn} from={from} />
      )}
      {consentOn && <PolicyFooter from={from} />}
    </main>
  );
}
