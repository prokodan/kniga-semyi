// В2a (#1487, «Внуки спрашивают»): ответ рассказчика на вопрос родных — запись с question_id kin-<uuid строки kin_questions>.
// Как ответ «Рецепта семьи» (isRecipeAnswer): только расшифровка, в обычные главы, древо, словарь и сказки не идёт —
// звучит в своей главе книги «Внуки спрашивают» словами рассказчика.

/** id вопроса родных в интервью и в stories.question_id. */
export const KIN_QID = /^kin-([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/;
export const kinQid = (rowId: string) => `kin-${rowId.toLowerCase()}`;
export const isKinAnswer = (questionId: string | null | undefined): boolean => Boolean(questionId && KIN_QID.test(questionId));
export const kinRowId = (questionId: string | null | undefined): string | null => (questionId ? (KIN_QID.exec(questionId)?.[1] ?? null) : null);
