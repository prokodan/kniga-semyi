// Ц3: ответ формы заявки. Отдельным файлом: его берут и серверное действие, и форма в браузере.
export interface ApplyState {
  error: "country" | "closed" | "name" | "contact" | "phone" | "text" | "err" | null;
}
