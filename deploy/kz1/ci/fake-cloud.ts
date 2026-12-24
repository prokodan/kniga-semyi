// С2: заглушка двух служб Yandex Cloud для проверки kz1 в CI (workflow kz1): метаданные ВМ (IAM-токен) и Lockbox. Сценарий
// host/kz1-update.sh идёт тем же кодом, что на настоящей машине, — меняются только адреса. Значения разовые и выдуманные:
// окружение e2e (e2e/env.ts), адреса базы и S3 прогона — из переменных CI_*. Только 127.0.0.1.
//   npx tsx deploy/kz1/ci/fake-cloud.ts
import { createServer } from "node:http";
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { E2E_ENV } from "../../../e2e/env";

const need = (k: string): string => {
  const v = process.env[k];
  if (!v) throw new Error(`fake-cloud: нет ${k}`);
  return v;
};

const values: Record<string, string> = {
  ...E2E_ENV,
  // стенд: коды входа видны на экране (MAIL_MODE=dev), в Production так нельзя
  APP_ENV: "preview",
  APP_ORIGIN: need("CI_APP_ORIGIN"),
  DATABASE_URL: need("CI_DATABASE_URL"),
  S3_ENDPOINT: need("CI_S3_ENDPOINT"),
  S3_ACCESS_KEY_ID: need("CI_S3_ACCESS_KEY_ID"),
  S3_SECRET_ACCESS_KEY: need("CI_S3_SECRET_ACCESS_KEY"),
  S3_BUCKET_PREFIX: "ci-kz1-",
  LISTEN_SECRET: "ci-listen-secret-not-a-secret-0123456789",
  BACKUP_CERT: readFileSync(need("CI_BACKUP_CERT"), "utf8"),
};
const secretId = need("CI_LOCKBOX_SECRET_ID");
const token = randomBytes(24).toString("hex");
const port = Number(need("CI_FAKE_PORT"));

createServer((req, res) => {
  const send = (status: number, body: unknown) => {
    res.writeHead(status, { "content-type": "application/json" });
    res.end(JSON.stringify(body));
  };
  if (req.url === "/computeMetadata/v1/instance/service-accounts/default/token") {
    if (req.headers["metadata-flavor"] !== "Google") return send(403, {});
    return send(200, { access_token: token, expires_in: 3600, token_type: "Bearer" });
  }
  if (req.url === `/lockbox/v1/secrets/${secretId}/payload`) {
    if (req.headers.authorization !== `Bearer ${token}`) return send(401, {});
    return send(200, { versionId: "ci", entries: Object.entries(values).map(([key, textValue]) => ({ key, textValue })) });
  }
  return send(404, {});
}).listen(port, "127.0.0.1", () => console.log(`fake-cloud: 127.0.0.1:${port}, записей ${Object.keys(values).length}`));
