// Б3-3: готовый спек на устройствах стенда — см. ../gotovye.ts
import { test } from "@playwright/test";
import { gotovye } from "../gotovye";

/* eslint-disable @typescript-eslint/no-require-imports -- порядок и группа важны: import поднял бы админку вперёд сказок */
// ПР0: «#614 сказки в «Проверке глав и сказок»» смотрит сказки, написанные этим спеком: без него на стенде их нет.
// Он идёт цепочкой (serial), админка — нет: режим у файла один, поэтому сказки — в своей группе.
test.describe("сказки для админки", () => {
  require("../../tales.family.spec");
});
require("../../admin.spec");

gotovye("PIN-админки", { project: "admin", byFile: { "tales.family": "iphone" }, max: 40 });
