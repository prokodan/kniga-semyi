// Б1: демо-семья и киоск — в своей базе этого задания, тем же npm run seed:fixture, что и в e2e. На staging не вызывается.
import { execFileSync } from "node:child_process";
import path from "node:path";
import type { FullConfig } from "@playwright/test";

export default function seed(config: FullConfig) {
  const url = config.projects[0]!.use.baseURL!;
  execFileSync("npm", ["run", "--silent", "seed:fixture"], {
    cwd: path.resolve(__dirname, "../.."),
    env: { ...process.env, PROD_URL: url },
    timeout: 120_000,
    stdio: ["ignore", "ignore", "inherit"],
  });
}
