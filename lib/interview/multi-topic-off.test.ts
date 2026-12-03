// #677: флаг multi_topic выключен — интервью байт в байт как до #677. Снимок разговора и всех входов ИИ (пять монологов
// Кима, интервью по костяку с флагом book_assembler) снят на main до изменений движка (03.12) и не должен меняться:
// ни зависимость multiTopic, отвечающая «нет», ни её отсутствие не меняют ни одного вызова ИИ и ни одной реплики.
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { setupKim, walkKim } from "./multi-topic.fixture";

async function transcript(multi?: boolean) {
  const t = setupKim(multi === undefined ? {} : { multi });
  const { turns } = await walkKim(t);
  // входы ИИ — отпечатком (sha256 JSON): байт в байт, без мегабайта снимка
  const calls = t.calls.map((c) => `${c.step} ${createHash("sha256").update(JSON.stringify(c.input)).digest("hex").slice(0, 16)}`);
  return JSON.stringify({ turns, calls }, null, 1);
}

describe("#677 флаг multi_topic выключен — как до #677", () => {
  it("без зависимости multiTopic — снимок main", async () => {
    await expect(await transcript()).toMatchFileSnapshot("./__snapshots__/multi-topic-off.json");
  });

  it("multiTopic → false — тот же снимок", async () => {
    await expect(await transcript(false)).toMatchFileSnapshot("./__snapshots__/multi-topic-off.json");
  });
});
