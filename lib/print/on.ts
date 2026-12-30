import "server-only";
// П0: включена ли печать через партнёров. Одно место: с выключенным флагом таблицы print_* не читаются, цены, очередь и PDF — прежние.
import { flag } from "@/lib/flags";

export const printPartnersOn = (): boolean => flag("print_partners_v1");
