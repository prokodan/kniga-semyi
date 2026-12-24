// Б3-3: готовый спек на устройствах стенда — см. ../gotovye.ts
import { gotovye } from "../gotovye";
import "../../staff.spec";

gotovye("суперадмин", { project: "staff", max: 60, serial: true });
