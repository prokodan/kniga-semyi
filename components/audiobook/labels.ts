// А3 (флаг audiobook_v1, #1552): подписи клиентских частей аудиокниги — готовыми строками с сервера (страница семьи — язык
// интерфейса, страница родных — язык книги; клиенту не нужен словарь целиком).
import type { T } from "@/lib/i18n/translate";
import type { PlayerLabels } from "./AudiobookPlayer";
import type { ProgressLabels } from "./AudiobookProgress";

export const playerLabels = (t: T): PlayerLabels => ({
  trackB: t("abu.track.B"),
  trackA: t("abu.track.A"),
  lang: t("abu.lang"),
  chapters: t("abu.chapters"),
  chapterWait: t("abu.chapterWait"),
  play: t("abu.play"),
  pause: t("abu.pause"),
  prev: t("abu.prev"),
  next: t("abu.next"),
  seek: t("abu.seek"),
  speed: t("abu.speed"),
  speed1: "1×",
  speed125: t("abu.speed.125"),
  // {n} и {time} подставляет плеер
  resume: t("abu.resume", { n: "{n}", time: "{time}" }),
  failedPlay: t("abu.failedPlay"),
});

export const progressLabels = (t: T, reader: boolean): ProgressLabels => ({
  trackB: t("abu.track.B"),
  trackA: t("abu.track.A"),
  awaiting_payment: t("abu.status.awaiting_payment"),
  awaiting_confirm: reader ? t("abu.status.awaiting_confirm.reader") : t("abu.status.awaiting_confirm"),
  queued: t("abu.status.queued"),
  building: t("abu.status.building", { done: "{done}", total: "{total}" }),
  buildingStart: t("abu.status.buildingStart"),
  ready: t("abu.status.ready"),
  failed: t("abu.status.failed"),
  slow: t("abu.status.slow"),
  note: t("abu.status.note"),
  confirmCta: t("abu.confirm.cta"),
  waitBook: t("abu.status.waitBook"),
  failedSynth: t("abu.status.failedSynth"),
  refunded: t("abu.status.refunded"),
  retry: t("abu.retry"),
  retryFailed: t("abu.retryFailed"),
  prev: t("abu.status.prev"),
});
