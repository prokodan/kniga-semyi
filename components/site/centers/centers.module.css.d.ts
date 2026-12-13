// Типы классов centers.module.css: next-env.d.ts не в репозитории, а `npm run typecheck` в CI идёт до сборки.
declare const styles: Readonly<Record<"glow" | "pull" | "pullLater" | "rise", string>>;
export default styles;
