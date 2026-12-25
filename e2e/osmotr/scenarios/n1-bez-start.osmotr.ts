// ПР0: прежняя форма /start, которую сейчас видит прод. start_v3 и files_enc выключает playwright.config.ts стенда, остальные флаги включены.
import { gotovye } from "../gotovye";
import "../../start-v2.family.spec";
import "../../culture.family.spec";
import "../../lang-change.family.spec";
import "../../i18n-en.family.spec";
import "../../aknc-invite.family.spec";
import "../../chapter-kk.family.spec";
import "../../family.spec";
import "../../recorder.family.spec";
import "../../langs-ui.family.spec";
import "../../version.family.spec";
import "../../start-draft.family.spec";
import "../../start-early-input.family.spec";
import "../../interview-walk.family.spec";
import "../../question-voice.family.spec";

gotovye("гость", { project: "iphone", max: 30 });
