// Б3-3: готовый спек на устройствах стенда — см. ../gotovye.ts
import { gotovye } from "../gotovye";
import "../../kiosk-archive-v2.kiosk.spec";

gotovye("PIN-киоск", { project: "ipad", max: 30, serial: true, ownSize: true });
