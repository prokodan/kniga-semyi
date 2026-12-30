// ВРЕМЕННО (до слияния убрать): образцы в журнал CI, чтобы посмотреть глазами.
import { gzipSync } from "node:zlib";
import { writeSync } from "node:fs";
import { it } from "vitest";
import { samples } from "../../../../scripts/print-file-samples";

it("образцы", async () => {
  for (const s of await samples()) {
    writeSync(1, `P5NOTE ${s.name}: ${s.note}\n`);
    for (const [part, body] of s.files) {
      const b64 = gzipSync(body).toString("base64");
      for (let i = 0; i < b64.length; i += 4000) writeSync(1, `P5SHOT ${s.name}-${part} ${b64.slice(i, i + 4000)}\n`);
    }
  }
}, 600_000);
