// #223: форма записи флага. Лежит отдельно от реестра, чтобы файлы lib/flags/defs/<имя>.ts импортировали только тип.

export interface FlagInfo {
  /** Что меняется для семьи, когда флаг включён — одной фразой. */
  description: string;
  /** Кто ведёт выкатку: Данил | Влад. */
  owner: "Данил" | "Влад";
  /** Issue фичи. */
  issue: number;
  /** true — включён всем, в том числе в Production (PR «включить <имя>»). Дальше — PR «убрать флаг». */
  everyone?: boolean;
  /**
   * Чат 2A (07.12): true — включён по умолчанию всем семьям в любом окружении, в том числе в Production и семьям без labs.
   * В отличие от `everyone`, запись «!имя» в `families.labs` его выключает одной семье. После 2C-7 так помечены только
   * флаги языков (lang_kk, spoken_kk, spoken_mixed, lang_change, tales_v2): у киоска и центра их закрывает правило по
   * источнику (lib/source-rules.ts).
   */
  v2plus?: boolean;
  /**
   * "global" — флаг решается окружением, а не семьёй: `families.labs` на него не влияет,
   * в карточке семьи в /admin/families кнопки для него нет. По умолчанию — "family".
   */
  scope?: "family" | "global";
  /**
   * Р5а (docs/v3/ROD.md §10.8): true — в Production флаг закрыт, пока нет письменного ответа юриста (переменная `ROD_LEGAL_OK`).
   * Сильнее всего остального: `FLAGS_ON` (и `*`), `families.labs`, предпросмотра и `everyone`.
   */
  legal?: true;
}
