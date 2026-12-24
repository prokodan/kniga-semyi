// Б3-3: готовый спек на устройствах стенда — см. ../gotovye.ts
import { gotovye } from "../gotovye";
import "../../kiosk-show-v2.prod.spec";

gotovye("PIN-киоск", { project: "prod", max: 20 });
