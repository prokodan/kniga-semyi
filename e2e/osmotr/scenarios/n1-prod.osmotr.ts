// ПР0: готовые спеки ремонта на устройствах стенда — см. ../gotovye.ts
import { gotovye } from "../gotovye";
import "../../kin-narrator.prod.spec";
import "../../pay-one-screen.prod.spec";
import "../../steps-forward.prod.spec";

gotovye("семья", { project: "prod", max: 20 });
