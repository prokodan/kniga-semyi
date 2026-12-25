// Л4d (17.12): «Языки» без DATABASE_URL — не пустота, а что сделать. Хранилища «Языков» (ступени и журнал — app_settings,
// награды, пилот, сигналы, сборки песочницы — lib/db/langs) идут через Kysely на DATABASE_URL; без него на превью и в проде
// их нет (локально — память процесса).
import { Notice } from "@/components/admin/ui";

export function DbHint(props: { ready: boolean; what?: string }) {
  if (props.ready) return null;
  return (
    <Notice tone="err">
      <div className="flex flex-col gap-2" data-testid="languages-db-hint">
        <p className="font-medium">На этом окружении нет базы для «Языков» (не задан DATABASE_URL).</p>
        <p>
          Без неё {props.what ?? "не сохраняются этапы, журнал, награды носителям и пробные сборки, а проба на части семей и сигналы прода не считаются"}.
          Задания носителям и их ответы видны — они идут прежним путём.
        </p>
        <ol className="list-decimal pl-5">
          <li>Supabase → проект этого окружения (превью — kniga-semyi-staging) → Connect → Transaction pooler (порт 6543) — скопировать строку.</li>
          <li>Vercel → Settings → Environment Variables → DATABASE_URL для Preview (staging) и Production (прод) — каждой своё.</li>
          <li>Deployments → Redeploy. Таблицы применит workflow migrate после слияния (проверка — /api/health, «db: ok»).</li>
        </ol>
      </div>
    </Notice>
  );
}
