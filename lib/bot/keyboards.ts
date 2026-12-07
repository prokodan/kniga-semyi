// Инлайн-клавиатуры. callback_data ≤ 64 байт: «раздел:аргумент».
import type { Keyboard } from "./telegram";
import { PREF_LABELS, type Prefs } from "./notify";

export const BACK: Keyboard = [[{ text: "⬅️ Меню", callback_data: "menu" }]];

export const MENU: Keyboard = [
  [{ text: "📊 Прогресс", callback_data: "progress" }],
  [
    { text: "📰 Сводка", callback_data: "digest" },
    { text: "💰 Баланс ИИ", callback_data: "balance" },
  ],
  [
    { text: "🩺 Здоровье", callback_data: "health" },
    { text: "🔗 Ссылки", callback_data: "links" },
  ],
  [
    { text: "📚 Документация", callback_data: "docs" },
    { text: "📖 Инструкции", callback_data: "help" },
  ],
  [{ text: "🔔 Уведомления", callback_data: "prefs" }],
];

/** P1a (bot_v2): пульт сервиса — сверху статус, расходы, работа, флаги. */
export const MENU_V2: Keyboard = [
  [
    { text: "🟢 Статус", callback_data: "status" },
    { text: "💸 Расходы", callback_data: "costs" },
  ],
  [
    { text: "🛠 Работа", callback_data: "work" },
    { text: "🚩 Флаги", callback_data: "flags" },
  ],
  ...MENU,
];

export const menu = (v2: boolean): Keyboard => (v2 ? MENU_V2 : MENU);

/** «💰 Баланс ИИ»: указать текущую сумму на счёте — бот дальше вычитает расход сам. */
export const BALANCE: Keyboard = [
  [
    { text: "✏️ Gemini", callback_data: "balance:set:gemini" },
    { text: "✏️ OpenAI", callback_data: "balance:set:openai" },
  ],
  [{ text: "🔄 Обновить", callback_data: "balance" }],
  ...BACK,
];

/** «📰 Сводка»: последняя утренняя или собрать сейчас — в том же сообщении. */
export const DIGEST: Keyboard = [
  [
    { text: "🗞 Последняя", callback_data: "digest:last" },
    { text: "⚡ Сейчас", callback_data: "digest:now" },
  ],
  ...BACK,
];

/** «📖 Инструкции» → кому. */
export const HELP: Keyboard = [
  [
    { text: "📘 Данилу", callback_data: "help:danil" },
    { text: "📗 Владу", callback_data: "help:vlad" },
  ],
  ...BACK,
];

export const HELP_BACK: Keyboard = [[{ text: "⬅️ Инструкции", callback_data: "help" }], ...BACK];

export const HEALTH: Keyboard = [
  [{ text: "▶️ Запустить smoke", callback_data: "run:smoke" }],
  [{ text: "🔄 Проверить ещё раз", callback_data: "health" }],
  ...BACK,
];

export function prefsKeyboard(p: Prefs, v2 = false): Keyboard {
  const keys = (Object.keys(PREF_LABELS) as (keyof Prefs)[]).filter((k) => v2 || k !== "alerts");
  return [...keys.map((k) => [{ text: `${p[k] ? "✅" : "⬜️"} ${PREF_LABELS[k]}`, callback_data: `pref:${k}` }]), ...BACK];
}

export const ROLE: Keyboard = [
  [
    { text: "Я Данил", callback_data: "role:danil" },
    { text: "Я Влад", callback_data: "role:vlad" },
  ],
];
