// Р5г (флаг rod_v1, docs/v3/ROD.md §6): что карточка древа умеет делать с Родом. Общий контракт экрана (components/book/RodCard.tsx) и
// server action страницы древа (app/(family)/f/[token]/tree/rod-actions.ts); права и «чей это человек» проверяет сервер.
import type { PersonRef } from "./layers";
import type { TreeModel } from "./layout";

export { HINT_MAX_CHARS } from "@/lib/rod/hint-text";

export type RodCardOp =
  /** «Скрыть от Рода» / вернуть — свой человек, только владелец */
  | { op: "hide"; person: string; on: boolean }
  /** «Умер, год неизвестен» / снять отметку — свой человек */
  | { op: "deceased"; person: string; on: boolean }
  /** «Что уточнить?» — подсказка о чужом человеке его книге */
  | { op: "hint"; to: PersonRef; text: string; rod: string }
  /** Подсказка своей книге: учли или отклонили */
  | { op: "hint.answer"; id: string; ok: boolean }
  /** «Этот человек просит убрать его» (§10.5): записи о нём в чужих книгах. Только владелец открытой книги (#1798) */
  | { op: "remove"; to: PersonRef[] };

export interface RodCardResult {
  ok: boolean;
  message: string;
}

/** Своё в карточке: видно ли человека Роду, отметка «умер», подсказки родни. Приходит только владельцу и соавтору. */
export interface TreeRodOwn {
  /** Скрывать, отвечать на подсказки — владелец; соавтор только видит */
  canManage: boolean;
  /** Подсказки работают: у семей есть ключи, которыми закрываем текст (FAMILY_KEK). Нет — кнопки «Уточнить…» нет */
  canHint: boolean;
  /** id своих людей, которых книга скрыла от Рода */
  hidden: string[];
  deceased: string[];
  hints: { id: string; personId: string; text: string }[];
  /** Подсказка, по которой пришли из кабинета: её карточка открывается сразу на правке */
  openHint: string | null;
  act: (op: RodCardOp) => Promise<RodCardResult>;
}

/** Слой «Род»: чего нет в слое «семья» */
export interface TreeRod {
  rodId: string;
  /** Книги своей семьи: про их людей чужому не подсказывают */
  mine: string[];
  /** Связь через того, кого в древе Рода нет, — пунктир «родня» */
  dashed: { a: string; b: string }[];
  /** Ветви, про которые нельзя сказать, чья это родня */
  neutral: string[];
  /** Семьи без связи с этой книгой — отдельные древа рядом */
  islands: { key: string; title: string; model: TreeModel; branches: { gate: string; count: number }[]; dashed: { a: string; b: string }[] }[];
  /** Страница «Кем приходится»: ?…&person=; null — нельзя */
  kinHref: string | null;
}
