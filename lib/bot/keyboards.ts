// Инлайн-клавиатуры. callback_data ≤ 64 байт: «раздел:аргумент».
import type { Keyboard } from "./telegram";
import { PREF_LABELS, type Prefs } from "./notify";
import type { Task } from "./tasks";

export const BACK: Keyboard = [[{ text: "⬅️ Меню", callback_data: "menu" }]];

export const MENU: Keyboard = [
  [
    { text: "📊 Прогресс", callback_data: "progress" },
    { text: "🧭 Очередь", callback_data: "queue" },
  ],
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

export function queueKeyboard(ready: Task[]): Keyboard {
  const rows: Keyboard = ready.slice(0, 12).map((t) => [
    { text: `✋ Взять ${t.code ?? `#${t.number}`}`, callback_data: `take:${t.number}` },
    { text: "📝 Промпт", callback_data: `prompt:${t.number}` },
  ]);
  return [...rows, [{ text: "🔄 Обновить", callback_data: "queue" }], ...BACK];
}

export const HEALTH: Keyboard = [
  [
    { text: "▶️ Запустить smoke", callback_data: "run:smoke" },
    { text: "🤖 Подобрать модели", callback_data: "run:ai-models" },
  ],
  [{ text: "🔄 Проверить ещё раз", callback_data: "health" }],
  ...BACK,
];

export function prefsKeyboard(p: Prefs): Keyboard {
  const keys = Object.keys(PREF_LABELS) as (keyof Prefs)[];
  return [...keys.map((k) => [{ text: `${p[k] ? "✅" : "⬜️"} ${PREF_LABELS[k]}`, callback_data: `pref:${k}` }]), ...BACK];
}

export const ROLE: Keyboard = [
  [
    { text: "Я Данил", callback_data: "role:danil" },
    { text: "Я Влад", callback_data: "role:vlad" },
  ],
];
