// #1981: какие пункты проверки перед озвучкой надо отметить — отдельно от checklist.ts, чтобы форма в браузере не тянула главы версий.
export type CheckKey = "chapters" | "people" | "places" | "dates";

/** #1981: «в книге нет» отмечать нечего — галочка нужна, только когда есть что проверить; главы — всегда. */
export const mustTick = (key: CheckKey, shown: readonly string[]) => key === "chapters" || shown.length > 0;
