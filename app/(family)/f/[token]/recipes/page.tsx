// Д8b (#1263, флаг family_recipe_v2): /f/<токен>/recipes — раздел «Рецепты нашей семьи» на экране книги (пункт оглавления
// страницы семьи). Рецепты, записанные блоком «Рецепт семьи»: карточка словами рассказчика, годный перевод на второй язык
// книги, голос рецепта и «Не печатать этот рецепт» (то же решение, что в «Решениях»). В книге раздел идёт после «Наказа
// внукам», перед выходными данными. Рецепт без карточки (ИИ не разложил или слово не из рассказа) здесь не показываем —
// он остаётся голосом.
import type { Metadata } from "next";
import Link from "next/link";
import { after } from "next/server";
import { notFound } from "next/navigation";
import { RecipeCard } from "@/components/book/RecipeCard";
import { buttonCls, MAIN } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import { BackLink } from "@/components/ui/AppHeader";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { canWriteHere } from "@/lib/authz/server";
import { getBookLevel } from "@/lib/book/build";
import { requestOrigin } from "@/lib/book/chapter";
import { RECIPES_TITLE, recipesToTranslate } from "@/lib/book/level/recipe";
import { listenPath } from "@/lib/book/qr";
import { getFamilyByToken } from "@/lib/db/access";
import { loadDecisions } from "@/lib/decisions/store";
import { recipeState } from "@/lib/interview/recipe-server";
import { familyShowLangs } from "@/lib/pipeline/book-langs";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { flagFor } from "@/lib/source-flag";
import { getT } from "@/lib/i18n/server";
import { LinkNotFound } from "../../../_ui/LinkNotFound";
import { decidePageAction } from "../decisions/actions";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("rcp.page.meta"), robots: { index: false, follow: false } };
}

export default async function FamilyRecipesPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const { t } = await getT();
  await toFamilyRegion(token, `/f/${token}/recipes`);
  const fv = await getFamilyByToken(token);
  if (!fv) return <LinkNotFound token={token} />;
  const { family, storyteller } = fv;
  if (!storyteller || !flagFor("family_recipe_v2", { familyId: family.id, labs: family.labs ?? null, source: family.source })) notFound();
  const [level, canWrite, stored] = await Promise.all([getBookLevel(family.id), canWriteHere(token, family.id), loadDecisions(family.id).catch(() => [])]);
  const all = level?.voiceRecipes ?? [];
  const printed = new Set((level?.voiceRecipeCards ?? []).map((r) => r.storyId));
  const cards = new Map((level?.voiceRecipeCards ?? []).map((r) => [r.storyId, r]));
  const pair = familyShowLangs(family).slice(0, 2); // П3 (#1475): показ
  const second = pair.find((l): l is "ko" | "kk" => l === "ko" || l === "kk") ?? null;
  // перевод рецептов на второй язык книги — своей функцией после ответа страницы (как на странице семьи)
  if (recipesToTranslate(all, stored, pair).length) {
    const origin = await requestOrigin();
    after(() => fetch(`${origin}/f/${encodeURIComponent(token)}/recipe`, { method: "POST", signal: AbortSignal.timeout(2_500) }).catch(() => undefined));
  }
  const more = canWrite ? await recipeState(family.id, fv.stories, storyteller.id).then((s) => Boolean(s.ask || s.canMore), () => false) : false;
  const tk = encodeURIComponent(token);

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8" data-testid="family-recipes">
      <nav className="flex min-h-14 items-center border-b border-line">
        <BackLink href={`/f/${tk}`}>← {family.name}</BackLink>
      </nav>
      <header className="flex flex-col gap-1">
        <h1 className="font-serif text-3xl leading-tight font-semibold">{RECIPES_TITLE.ru}</h1>
        {second && (
          <p className="font-serif text-xl text-ink-soft" lang={second}>
            {RECIPES_TITLE[second]}
          </p>
        )}
        <p className="text-ink-soft">
          {t(storyteller.gender === "f" ? "rcp.page.leadF" : storyteller.gender === "m" ? "rcp.page.leadM" : "rcp.page.leadN", { name: storyteller.name })}
        </p>
      </header>

      {all.length === 0 && <p className="text-elder text-ink-soft">{t("rcp.page.empty")}</p>}

      {all.map((r) => {
        const card = cards.get(r.storyId);
        const hidden = !printed.has(r.storyId);
        return (
          <section key={r.storyId} data-testid="family-recipe" data-hidden={hidden ? "" : undefined} className={cardCls("paper", "md", "flex flex-col gap-3")}>
            <RecipeCard recipe={r} />
            {second && card?.tr[second] ? <RecipeCard recipe={card.tr[second]!} lang={second} /> : null}
            <a href={listenPath(r.voiceStoryId)} className={buttonCls("secondary", "md", "button self-start")}>
              {t("rcp.page.listen")}
            </a>
            {hidden && <p className="text-ink-soft">{t("rcp.page.hidden")}</p>}
            {canWrite && (
              <ActionForm action={decidePageAction}>
                <input type="hidden" name="token" value={token} />
                <input type="hidden" name="type" value="recipe" />
                <input type="hidden" name="id" value={r.storyId} />
                <input type="hidden" name="choice" value={hidden ? "show" : "hide"} />
                <SubmitButton busy="save" data-testid={hidden ? "recipe-show" : "recipe-hide"} className={buttonCls("quiet", "md", "self-start")}>
                  {hidden ? t("rcp.page.show") : t("rcp.page.hide")}
                </SubmitButton>
              </ActionForm>
            )}
          </section>
        );
      })}

      {more && (
        <Link href={`/record/${tk}/recipe?start=1`} data-testid="family-recipes-record" className={`button ${buttonCls("primary", "lg", MAIN)}`}>
          {all.length ? t("rcp.page.more") : t("rcp.page.first")}
        </Link>
      )}
    </main>
  );
}
