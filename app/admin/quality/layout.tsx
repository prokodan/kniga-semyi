// «Примеры для проверки» и «Правки перед выпуском» (раздел «Языки»): вход по праву lab и флаг quality_loop. Заголовок и меню — у страниц и у
// общего меню (3А). Бывшие вкладки «Сейчас», «Проверки», «Находки», «История» живут на «Решить», «Задания носителям» и «Правки перед выпуском».
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { Notice } from "@/components/admin/ui";
import { flag } from "@/lib/flags";
import { isLab, isAdminConfigured } from "../ai/_lib/session";
import { QUALITY_OFF } from "../_lib/texts";

export const metadata: Metadata = { title: "Проверка перевода · админка · Книга семьи", robots: { index: false, follow: false } };

export default async function QualityLayout({ children }: { children: ReactNode }) {
  if (!isAdminConfigured() || !(await isLab())) redirect("/admin");
  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-4 px-4 py-6 sm:px-6" data-testid="quality-page">
      {flag("quality_loop") ? children : <Notice tone="info">{QUALITY_OFF}</Notice>}
    </main>
  );
}
