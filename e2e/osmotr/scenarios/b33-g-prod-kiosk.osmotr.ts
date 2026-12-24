// Б3-3: готовый спек на устройствах стенда — см. ../gotovye.ts
import { gotovye } from "../gotovye";
import "../../kiosk-v2plus.prod.spec";

gotovye("PIN-киоск", { project: "prod", max: 40, serial: true });
