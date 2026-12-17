// Л5a (#1360, флаг review_v2): «Живой диалог» у носителя — что показать вокруг текущей реплики ведущего.
// Карточка смоделированного диалога (prompt_version = dialog:sim) несёт ответ персонажа на свою реплику (`said`);
// носитель оценивает реплику, видя ответ, на который она реагирует (ответ прошлой карточки).

export interface DialogTurnView {
  id: string;
  /** реплика ведущего */
  a: string;
  /** ответ персонажа на эту реплику */
  said?: string;
}

export interface DialogContext {
  /** До двух прошлых обменов: реплика + ответ (ответ последнего — отдельно, `reactsTo`) */
  history: { id: string; a: string; said: string | null }[];
  /** Ответ персонажа, на который реагирует текущая реплика; null — первая реплика или ответа нет (каталог ru) */
  reactsTo: string | null;
}

export function dialogContext(cards: readonly DialogTurnView[], idx: number): DialogContext {
  const prev = idx > 0 ? cards[idx - 1] : undefined;
  const reactsTo = prev?.said?.trim() || null;
  const history = cards.slice(Math.max(0, idx - 2), idx).map((c) => ({
    id: c.id,
    a: c.a,
    // ответ последнего обмена показываем один раз — над репликой
    said: c === prev && reactsTo ? null : c.said?.trim() || null,
  }));
  return { history, reactsTo };
}
