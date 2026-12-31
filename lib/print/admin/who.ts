import "server-only";
// П3 (#2163): кто сделал — для журналов. Сотрудник команды — маска почты (lib/staff/server), партнёр и задания — словом. Чужих почт здесь нет.
import { staffLabels } from "@/lib/staff/server";
import { staffStore } from "@/lib/db/staff";
import { quiet } from "./gate";

export async function whoWas(): Promise<(side: string, actor: string | null) => string> {
  const labels = await quiet("сотрудники", async () => {
    const store = staffStore();
    return store ? await staffLabels(await store.listStaff()) : new Map<string, string>();
  });
  return (side, actor) => {
    if (side === "partner") return "партнёр";
    if (side === "system") return "само";
    if (side === "family") return "семья";
    if (!actor) return "мы";
    return labels?.get(actor) ?? (actor === "pin" ? "вход по PIN" : /^[0-9a-f-]{36}$/i.test(actor) ? "сотрудник" : actor);
  };
}
