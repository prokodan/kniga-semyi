// Б3-1: готовые сценарии e2e на всех устройствах стенда — см. ../gotovye.ts
import { gotovye } from "../gotovye";
import "../../tales.family.spec";

gotovye("семья", { max: 40, serial: true });
