// 3А: ответ на вопрос перед опасным действием (components/admin/Confirm.tsx).
export const confirmed = (fd: FormData): boolean => fd.get("confirm") === "yes";
export const ASK_FIRST = "Ничего не изменилось: обновите страницу и ответьте на вопрос перед кнопкой.";
