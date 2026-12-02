// #605: прогон «из кэша» должен давать те же входы шагов ИИ, что и прогон с живыми вызовами — иначе кэш промахивается.
import { afterEach, describe, expect, it, vi } from "vitest";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import { storiesFromScript } from "./assembler";
import { runOtkPersona } from "./otk/run";
import { memberOf } from "./otk/sets";
import { loadPersona } from "./sim/persona";

const NAMES = ["Айша", "Болат", "Гульнар", "Марат", "Дина", "Ержан", "Канат", "Жанна", "Тимур", "Алия", "Нурлан", "Зарина", "Аскар", "Мадина", "Данияр", "Камила"];

/** edit-заглушка: в каждой истории — новый человек и уже знакомое место (словарь семьи растёт от истории к истории). */
function recorder(delayMs: number) {
  const inputs: string[] = [];
  let n = 0;
  return {
    inputs,
    ai: {
      run: async (step: string, input: unknown) => {
        inputs.push(`${step}:${JSON.stringify(input)}`);
        if (delayMs) await new Promise((r) => setTimeout(r, delayMs));
        const who = NAMES[n % NAMES.length]!;
        const near = NAMES[(n + 7) % NAMES.length]!;
        n += 1;
        return {
          title: `История ${n}`,
          text_ru: `${who} жил в Уштобе. Рядом жила ${near}.`,
          quote: "",
          facts: [
            { type: "person", value: who, relation: null, year: null },
            { type: "person", value: near, relation: null, year: null },
            { type: "place", value: "Уштобе", relation: null, year: null },
          ],
        };
      },
    } as never,
  };
}

describe("eval сборщика: воспроизводимость входов (#605)", () => {
  afterEach(() => void vi.useRealTimers());

  it("вход edit не зависит от того, мгновенно пришёл ответ (кэш) или через несколько миллисекунд (живой вызов)", async () => {
    const persona = loadPersona("saule");
    const fast = recorder(0);
    const slow = recorder(3);
    const blocks = ["roots", "childhood"] as const;
    // «из кэша»: ответы мгновенные, все записи словаря попадают в одну миллисекунду — часы стоят
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-03T00:00:00.000Z"));
    await storiesFromScript(persona, fast.ai, { v2: true, blocks });
    vi.useRealTimers();
    // живые вызовы: между историями проходит время
    await storiesFromScript(persona, slow.ai, { v2: true, blocks });
    expect(fast.inputs.length).toBeGreaterThan(3);
    expect(slow.inputs).toEqual(fast.inputs);
  });

  it("личности не влияют друг на друга в одном процессе: входы ИИ у saule те же после lyudmila, что и в отдельном прогоне", async () => {
    const run = async (personas: string[]) => {
      const router = createRouter({ store: new MemoryStore(), mode: () => "mock" });
      const seen = new Map<string, string[]>();
      for (const key of personas) {
        const inputs: string[] = [];
        seen.set(key, inputs);
        const ai = { run: ((step: never, input: never, opts?: never) => (inputs.push(`${String(step)}:${JSON.stringify(input)}`), router.run(step, input, opts))) as typeof router.run };
        await runOtkPersona({ persona: loadPersona(key), member: memberOf(key), ai, aiMode: "mock", translate: true });
      }
      return seen;
    };
    const together = await run(["lyudmila", "saule"]);
    const alone = await run(["saule"]);
    expect(alone.get("saule")!.length).toBeGreaterThan(40);
    expect(together.get("saule")).toEqual(alone.get("saule"));
  }, 60_000);
});
