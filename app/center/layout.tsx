import { DictPreload } from "@/lib/i18n/DictPreload";
import { I18nProvider } from "@/lib/i18n/client";
import { CenterNameProvider } from "@/components/center/CenterName";
import { cabinetShown } from "@/lib/centers/look";
import { centerTitle } from "@/lib/centers/title";

// Л11b (#1458, C-01): кабинет центра — только по-русски (решение 18.12), как киоск: общие компоненты с useT()
// (древо семьи components/book/TreeView.tsx) не берут язык из cookie ui_locale или браузера сотрудника. Разметки не добавляет.
// Ц2 (флаг centers_v1): в новом кабинете язык — тот, что выбрал человек (провайдер корневого layout); центры бывают в разных странах.
export default async function CenterLayout({ children }: { children: React.ReactNode }) {
  if (await cabinetShown()) return <CenterNameProvider value={await centerTitle("center")}>{children}</CenterNameProvider>;
  return (
    <I18nProvider locale="ru" enabled={false}>
      <DictPreload locale="ru" />
      <CenterNameProvider value={await centerTitle("center")}>{children}</CenterNameProvider>
    </I18nProvider>
  );
}
