// Б1 (#1877): настройки одного задания прогона — из окружения (их ставит .github/workflows/osmotr.yml).
import path from "node:path";
import { devices, type PlaywrightTestOptions, type PlaywrightWorkerOptions } from "@playwright/test";
import catalog from "./devices.json";

export type Place = "mock" | "staging-read" | "staging-live";
type Device = { title: string; pw: string; scale: number; width?: number; height?: number };

export const DEVICES = catalog.devices as Record<string, Device>;
export const PLACE = (process.env.OSM_PLACE || "mock") as Place;
export const DEVICE = process.env.OSM_DEVICE || "iphone";
export const RUN = process.env.OSM_RUN || Date.now().toString(36);
/** Код чата в названии книги: по нему видно, чья она (LIVE_TESTS §7). */
export const CHAT = process.env.OSM_CHAT || "Б1";
export const OUT = path.resolve(process.env.OSM_OUT || "osmotr-out");
/** PDF книг лежат отдельно и наружу не уходят (в них QR вектором): finish.ts делает из них страницы-картинки. */
export const RAW = path.resolve(process.env.OSM_RAW || "test-results/osmotr-raw");
export const VOICES = path.resolve(process.env.OSM_VOICES || "test-results/osmotr-golos");

export function deviceUse(id: string): Partial<PlaywrightTestOptions & PlaywrightWorkerOptions> {
  const d = DEVICES[id];
  if (!d || !devices[d.pw]) throw new Error(`осмотр: устройства «${id}» нет в devices.json`);
  const base = devices[d.pw]!;
  return {
    ...base,
    deviceScaleFactor: d.scale,
    ...(d.width && d.height ? { viewport: { width: d.width, height: d.height }, screen: { width: d.width, height: d.height } } : {}),
  };
}
