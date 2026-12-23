import "server-only";
// Ц2 (docs/v3/CENTERS.md §14.1): задания центров — один список для реестра (lib/jobs/registry.ts). Все за флагом centers_v1.
// Каждый файл рядом ведёт свой чат; новое задание — в свой файл, эти строки и реестр не трогаем.
import type { JobDef } from "@/lib/jobs/types";
import { balanceCheckJobs } from "./balance-check";
import { chargeJobs } from "./charge";
import { elderJobs } from "./elders";
import { handoverJobs } from "./handover";
import { leaveJobs } from "./leave";
import { nightJobs } from "./night";

export function centerJobs(): JobDef[] {
  return [...nightJobs(), ...elderJobs(), ...handoverJobs(), ...leaveJobs(), ...chargeJobs(), ...balanceCheckJobs()];
}
