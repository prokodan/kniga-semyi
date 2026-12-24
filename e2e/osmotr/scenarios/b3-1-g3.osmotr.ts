// Б3-1: готовые сценарии e2e на всех устройствах стенда — см. ../gotovye.ts
import { gotovye } from "../gotovye";
import "../../editions-ui.family.spec";
import "../../checkout-v3.family.spec";
import "../../promo-v1.family.spec";
import "../../price-recheck.family.spec";
import "../../rod-discount.family.spec";

gotovye("семья");
