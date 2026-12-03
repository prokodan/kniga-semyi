import { describe, expect, it } from "vitest";
import { BLOCKS } from "@/content/questions/blocks";
import { blockState } from "../../_ui/progress-line";
import { finishedProgress, localDoneBlocks } from "./finished-progress";

const ORDER = BLOCKS.map((b) => b.id);

describe("#554 экран «Спасибо»: пройденные разделы с ✓", () => {
  it("берём doneBlocks последнего ответа движка — все пройденные разделы отмечены, текущего нет", () => {
    const p = finishedProgress({ doneBlocks: [...ORDER], block: null }, null)!;
    for (const id of ORDER) expect(blockState(id, ORDER, null, p.doneBlocks!)).toBe("done");
  });

  it("ответ без progress (старый сервер, сбой) — то, что знали на последнем вопросе, плюс его раздел", () => {
    const last = { doneBlocks: ORDER.slice(0, 7), block: { id: ORDER[7]!, position: 3, total: 3 } };
    expect(finishedProgress(undefined, last)!.doneBlocks).toEqual(ORDER);
    expect(finishedProgress({ doneBlocks: [] }, last)!.doneBlocks).toEqual(ORDER);
  });

  it("пройдена часть разделов (остальные пропущены) — ✓ только у пройденных; ничего не знаем — null (полоса как раньше)", () => {
    const p = finishedProgress({ doneBlocks: ["roots", "legacy"] }, null)!;
    expect(blockState("roots", ORDER, null, p.doneBlocks!)).toBe("done");
    expect(blockState("work", ORDER, null, p.doneBlocks!)).toBe("future");
    expect(finishedProgress(null, null)).toBeNull();
  });

  it("запасной путь по банку: раздел пройден, когда закрыты все его вопросы", () => {
    const qs = [{ id: "a", block: "roots" as const }, { id: "b", block: "roots" as const }, { id: "c", block: "legacy" as const }];
    expect(localDoneBlocks(qs, new Set(["a", "c"]))).toEqual(["legacy"]);
    expect(localDoneBlocks(qs, new Set(["a", "b", "c"]))).toEqual(["roots", "legacy"]);
  });
});
