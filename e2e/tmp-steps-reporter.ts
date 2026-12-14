// ВРЕМЕННО: при падении печатает шаги теста (что не закончилось) и ошибку. Удалить до PR.
import type { Reporter, TestCase, TestResult, TestStep } from "@playwright/test/reporter";

export default class Steps implements Reporter {
  onTestEnd(test: TestCase, result: TestResult) {
    console.log(`T ${result.status} ${result.duration}ms ${test.title.slice(0, 40)}`);
    if (result.status === "passed" || result.status === "skipped") return;
    const walk = (steps: TestStep[], depth: number) => {
      for (const s of steps) {
        console.log(`STEP ${"  ".repeat(depth)}${s.category} ${s.duration}ms ${s.title} ${s.location ? `:${s.location.line}` : ""}${s.error ? " !ERR" : ""}`);
        walk(s.steps, depth + 1);
      }
    };
    walk(result.steps, 0);
    for (const e of result.errors) console.log(`ERRLINE ${(e.stack ?? e.message ?? "").slice(0, 1500)}`);
  }
}
