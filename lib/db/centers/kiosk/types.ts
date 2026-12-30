// Ц4 (docs/v3/CENTERS.md §3.4, §12.3): планшеты, коды подключения, рабочие дни и личные коды волонтёров.
// Два адаптера: Kysely (./sql.ts) и память (./memory.ts), контракт один (./kiosk.test.ts).
//
// ПРАВИЛО: первый аргумент — orgId. Исключения — код подключения (центр ещё неизвестен) и ночной обход: они перечислены в TABLET_BY_KEY,
// список сторожит lib/centers/isolation.test.ts. Коды и секреты сюда приходят только хэшами.
// Правки кабинета пишут журнал центра той же транзакцией: журнал не записался — правки нет (§5.7).
import type { DayCloser, TabletMode } from "@/lib/types";
import type { CenterActor } from "../types";

/** Слово журнала о паузе после неверных кодов: по нему считает pausesSince. */
export const PAUSE_EVENT = "code_paused";
export const TOUCH_MS = 60_000;

export type SetCode = "ok" | "taken" | "not_found";

export interface TabletDay {
  id: string;
  volunteerId: string | null;
  volunteerName: string | null;
  openedAt: string;
  closesAt: string;
}

export interface TabletCard {
  id: string;
  name: string;
  mode: TabletMode;
  pairedAt: string;
  lastSeenAt: string | null;
  revokedAt: string | null;
  pausedUntil: string | null;
  day: TabletDay | null;
}

export interface NewTabletCode {
  codeHmac: string;
  name: string;
  createdBy: string | null;
  expiresAt: string;
  actor: CenterActor;
}

export interface VolunteerCard {
  id: string;
  name: string;
  active: boolean;
  /** Когда выдан код; null — кода ещё нет, на личном планшете человек не войдёт */
  codeSetAt: string | null;
}

/** Попытка войти кодом. paused — планшет отдыхает до until; wrong — осталось left попыток. */
export type CodeTry =
  | { r: "ok"; dayId: string; volunteerId: string; volunteerName: string }
  | { r: "wrong"; left: number }
  /** fresh — пауза началась с этой попытки */
  | { r: "paused"; until: string; fresh: boolean }
  | { r: "gone" };

export interface CodeRules {
  now: Date;
  /** Когда новый день закроется сам (03:00 по часам центра) */
  closesAt: string;
  badCodes: number;
  pauseMs: number;
}

export interface OpenDayRow {
  id: string;
  orgId: string;
  tabletId: string;
  closesAt: string;
  /** Книга, которую планшет ещё записывает */
  familyId: string | null;
  /** Когда планшет был на связи: по этому видно, идёт ли ещё запись */
  lastSeenAt: string | null;
}

export interface TabletStore {
  /** Планшеты центра, новые сверху; отключённые — тоже. */
  tablets(orgId: string): Promise<TabletCard[]>;
  /** Код подключения. false — центр сейчас не подключает новые планшеты (не работает или уходит). */
  addTabletCode(orgId: string, code: NewTabletCode): Promise<boolean>;
  /** Отключить: следующий запрос планшета уже без доступа, открытый день закрыт. */
  revokeTablet(orgId: string, tabletId: string, by: string | null, actor: CenterActor): Promise<boolean>;
  /** Код волонтёра на планшете: верный открывает день (или продолжает свой) и возвращает планшет к записи. */
  openDay(orgId: string, tabletId: string, codeHmac: string, rules: CodeRules): Promise<CodeTry>;
  closeDay(orgId: string, tabletId: string, by: DayCloser, actor: CenterActor): Promise<boolean>;
  /** «Показ» или «Чтение». Обратно к записи — только openDay. */
  setMode(orgId: string, tabletId: string, mode: Exclude<TabletMode, "work">): Promise<boolean>;
  /** Какую книгу планшет записывает сейчас; null — никакую. Чья это книга, проверяет вызывающий. */
  setBook(orgId: string, tabletId: string, familyId: string | null): Promise<boolean>;
  /** Планшет на связи. Пишет не чаще раза в минуту. */
  touch(orgId: string, tabletId: string, now: Date): Promise<void>;
  volunteers(orgId: string): Promise<VolunteerCard[]>;
  /** taken — такой код в центре уже есть; тогда вызывающий берёт другой. */
  addVolunteer(orgId: string, name: string, codeHmac: string, actor: CenterActor): Promise<{ id: string } | "taken">;
  setCode(orgId: string, volunteerId: string, codeHmac: string, actor: CenterActor): Promise<SetCode>;
  /** Выключить — его открытые дни закрываются сразу. Включить обратно можно только с новым кодом (setCode). */
  switchOff(orgId: string, volunteerId: string, actor: CenterActor): Promise<boolean>;
  /** Сколько раз с этого времени планшеты центра уходили на паузу из-за неверных кодов. */
  pausesSince(orgId: string, since: Date): Promise<number>;

  // ── центр ещё неизвестен ──
  /** Чей это код, пока он действует: код не тратится. null — не подошёл. */
  codeCenter(codeHmac: string, now: Date): Promise<string | null>;
  /** Подключить по коду: код одноразовый и живёт недолго. null — не подошёл. */
  pair(codeHmac: string, tokenHash: string, now: Date): Promise<{ orgId: string; tabletId: string } | null>;
  /** Дни всех центров, которым пора закрыться. */
  dueDays(now: Date): Promise<OpenDayRow[]>;
}

export const TABLET_BY_KEY = ["codeCenter", "pair", "dueDays"] as const satisfies readonly (keyof TabletStore)[];
