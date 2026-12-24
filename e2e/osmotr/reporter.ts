// Б1 (#1877): единственный репортёр стенда. Обычные печатают текст ошибки с адресом страницы — а лог публичного репозитория
// открыт всем. Здесь всё проходит через redact.
import type { FullResult, Reporter, TestCase, TestError, TestResult } from "@playwright/test/reporter";
import { redact } from "./secrets";

const say = (s: string) => process.stdout.write(`${redact(s)}\n`);
const plain = (s: string) => s.replace(/\u001b\[[0-9;]*m/g, "");

export default class OsmotrReporter implements Reporter {
  printsToStdio() {
    return true;
  }
  onStdOut(chunk: string | Buffer) {
    process.stdout.write(redact(String(chunk)));
  }
  onStdErr(chunk: string | Buffer) {
    process.stdout.write(redact(String(chunk)));
  }
  onTestBegin(test: TestCase, r: TestResult) {
    say(`▶ ${test.title}${r.retry ? ` · повтор ${r.retry}` : ""}`);
  }
  onTestEnd(test: TestCase, r: TestResult) {
    const mark = r.status === "passed" ? "✔" : r.status === "skipped" ? "–" : "✖";
    say(`${mark} ${test.title} · ${r.status} · ${Math.round(r.duration / 1000)} с`);
    if (r.status !== "passed" && r.status !== "skipped") for (const e of r.errors) this.onError(e);
  }
  onError(e: TestError) {
    say(plain(e.message ?? e.value ?? "ошибка без текста").split("\n").slice(0, 14).join("\n"));
  }
  onEnd(r: FullResult) {
    say(`итог Playwright: ${r.status}`);
  }
}
