"use client";
// Д8b (#1263, флаг family_recipe_v2): приглашение «Запишите рецепт семьи?» — когда книга записана (экран «Спасибо» после
// последнего вопроса и выбор «Дополнить рассказ» у записанной книги). Где показывать — решили по коду (PR Д8b): в конце
// книги, а не посреди «Традиций и кухни»: разговор по главам не прерывается чужим блоком, а у записанной книги
// приглашение видно при каждом возвращении, пока рецептов меньше трёх. Крупная кнопка + «Не сейчас» (прячет до
// перезагрузки страницы — без отметки в базе, вернуться можно в любой момент). Фраза приглашения звучит голосом
// (библиотека голоса, lib/voice/library-texts.ts → RECIPE_PHRASES.invite).
import Link from "next/link";
import { useEffect, useState } from "react";
import { RECIPE_PHRASES } from "@/content/questions/recipe";
import { buttonCls, MAIN } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import { REC_V3 } from "@/components/recorder/record-v3";
import { useT } from "@/lib/i18n/client";
import { recipeText } from "@/lib/interview/recipe-lang";
import { currentSpeechLang, setSpeechLang, speak, stopSpeaking } from "../../_ui/speak";

/**
 * Л5a (#1362): `lang` — язык вопросов рассказчика (ko / en / uk; ТР4 — tr): приглашение на нём (каталог Л4b) и голосом на нём
 * (язык речи экрана уже выставил RecordFlow); без `lang` — по-русски, как было.
 */
export function RecipeInvite({ token, v3 = false, voice = true, lang }: { token: string; v3?: boolean; voice?: boolean; lang?: "ko" | "en" | "uk" | "tr" }) {
  const { t } = useT();
  const [hidden, setHidden] = useState(false);
  const invite = recipeText(RECIPE_PHRASES.invite, lang);
  useEffect(() => {
    if (!voice) return;
    // экран «Спасибо» (RecordChooser) язык речи не выставляет — выставляем на время приглашения
    const before = currentSpeechLang();
    if (lang && before !== lang) setSpeechLang(lang);
    speak(invite, { auto: true });
    return () => {
      if (lang && before !== lang) setSpeechLang(before);
    };
  }, [voice, invite, lang]);
  if (hidden) return null;
  const href = `/record/${encodeURIComponent(token)}/recipe?start=1`;
  const notNow = () => {
    stopSpeaking();
    setHidden(true);
  };
  if (v3) {
    return (
      <section data-testid="recipe-invite" aria-labelledby="recipe-invite-title" className={REC_V3.card}>
        <h2 id="recipe-invite-title" className={REC_V3.h2}>
          {t("rcp.inviteTitle")}
        </h2>
        <p className={REC_V3.text} {...(lang ? { lang } : {})}>
          {invite}
        </p>
        <Link href={href} data-testid="recipe-invite-start" className={REC_V3.primary}>
          {t("rcp.begin")}
        </Link>
        <button type="button" data-testid="recipe-invite-later" onClick={notNow} className={REC_V3.quiet}>
          {t("rcp.notNow")}
        </button>
      </section>
    );
  }
  return (
    <section data-testid="recipe-invite" aria-labelledby="recipe-invite-title" className={cardCls("paper", "md", "flex flex-col gap-3")}>
      <h2 id="recipe-invite-title" className="font-serif text-2xl leading-tight">
        {t("rcp.inviteTitle")}
      </h2>
      <p className="text-elder text-ink-soft" {...(lang ? { lang } : {})}>
        {invite}
      </p>
      <Link href={href} data-testid="recipe-invite-start" className={`button ${buttonCls("primary", "lg", MAIN)}`}>
        {t("rcp.begin")}
      </Link>
      <button type="button" data-testid="recipe-invite-later" onClick={notNow} className={buttonCls("quiet", "md")}>
        {t("rcp.notNow")}
      </button>
    </section>
  );
}
