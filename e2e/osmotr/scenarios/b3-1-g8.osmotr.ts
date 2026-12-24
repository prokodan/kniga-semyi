// Б3-1: готовые сценарии e2e на всех устройствах стенда — см. ../gotovye.ts
import { gotovye } from "../gotovye";
import "../../saas.journey.spec";

gotovye("владелец", { project: "saas", max: 60 });
