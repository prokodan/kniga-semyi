import "server-only";
// П0 (docs/v3/PRINT.md §12): задания печати — один список для реестра (lib/jobs/registry.ts). Все за флагом print_partners_v1.
// Новое задание — в файл своего чата; эти строки и реестр не трогаем.
import type { JobDef } from "@/lib/jobs/types";
import { dueJobs } from "./due";
import { fileJobs } from "./file";

export function printJobs(): JobDef[] {
  return [...fileJobs(), ...dueJobs()];
}
