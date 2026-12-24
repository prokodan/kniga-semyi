// Б3-1: готовые сценарии e2e на всех устройствах стенда — см. ../gotovye.ts
import { gotovye } from "../gotovye";
import "../../start-any-lang-saas.journey.spec";
import "../../start-traditions-saas.journey.spec";
import "../../start-v3-saas.journey.spec";

gotovye("гость", { max: 20 });
