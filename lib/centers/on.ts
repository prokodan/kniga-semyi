import "server-only";
// Ц1: включены ли центры. Одно место: с выключенным флагом таблицы org_* не читаются, киоск и кабинет АКНЦ — как до Ц1.
import { flag } from "@/lib/flags";

export const centersOn = (): boolean => flag("centers_v1");
