import { I18nProvider } from "@/lib/i18n/client";
import { CenterNameProvider } from "@/components/center/CenterName";
import { centerTitle } from "@/lib/centers/title";

// Л11b (#1458, C-01): кабинет центра — только по-русски (решение 18.12), как киоск: общие компоненты с useT()
// (древо семьи components/book/TreeView.tsx) не берут язык из cookie ui_locale или браузера сотрудника. Разметки не добавляет.
export default async function CenterLayout({ children }: { children: React.ReactNode }) {
  return (
    <I18nProvider locale="ru" enabled={false}>
      <CenterNameProvider value={await centerTitle("center")}>{children}</CenterNameProvider>
    </I18nProvider>
  );
}
