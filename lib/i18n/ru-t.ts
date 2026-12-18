// Л9c (#1177): русский переводчик по умолчанию — для общих компонентов (раздел книги, куски, список рассказов), которые
// семейная страница вызывает с языком интерфейса, а центр и киоск (только по-русски по решению) — без него.
import { makeT, makeTp, type T, type TP } from "./translate";

export interface TX {
  t: T;
  tp: TP;
}

export const RU_T: T = makeT("ru");
export const RU_TX: TX = { t: RU_T, tp: makeTp("ru") };
