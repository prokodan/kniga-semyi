// Б3-3: готовый спек на устройствах стенда — см. ../gotovye.ts
import { gotovye } from "../gotovye";
// ПР0: «#614 сказки в «Проверке глав и сказок»» смотрит сказки, написанные этим спеком: без него на стенде их нет
import "../../tales.family.spec";
import "../../admin.spec";

gotovye("PIN-админки", { project: "admin", byFile: { "tales.family": "iphone" }, max: 40 });
