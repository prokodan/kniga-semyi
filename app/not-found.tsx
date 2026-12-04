// #824: своя 404 вместо чёрной английской «This page could not be found.» — по-русски, в «Переплёте».
import type { Metadata } from "next";
import { LostPage } from "./_ui/LostPage";

export const metadata: Metadata = { title: "Такой страницы нет · Книга семьи", robots: { index: false, follow: false } };

export default function NotFound() {
  return (
    <LostPage title="Такой страницы нет">
      <p>Возможно, ссылка неполная или страница уже переехала. Ничего не потерялось — рассказы вашей семьи на месте.</p>
      <p>Откройте книгу или вернитесь на главную.</p>
    </LostPage>
  );
}
