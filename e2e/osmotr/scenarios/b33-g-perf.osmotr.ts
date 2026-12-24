// Б3-3: готовый спек на устройствах стенда — см. ../gotovye.ts
import { gotovye } from "../gotovye";
import "../../admin-families-perf.spec";

gotovye("PIN-админки", { project: "admin-perf", max: 20 });
