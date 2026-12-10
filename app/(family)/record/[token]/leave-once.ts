// #965: при закрытии вкладки браузер шлёт и `visibilitychange: hidden`, и `pagehide` — раньше оба слали «ушли»
// (`/api/sessions/:id/leave`), и сервер дважды делал leave + толчок /process + отметку раздела. Здесь — один сигнал
// за «уход»: флаг «отправлено» держится до следующего `visible` (вернулись на страницу — следующий уход снова считается).

export interface LeaveOnce {
  /** Уходим (hidden или pagehide): отправить, если с прошлого возвращения ещё не отправляли. */
  leave(): void;
  /** Вернулись на страницу (visible, pageshow): следующий уход — новый сигнал. */
  back(): void;
}

export function createLeaveOnce(send: () => void): LeaveOnce {
  let sent = false;
  return {
    leave() {
      if (sent) return;
      sent = true;
      send();
    },
    back() {
      sent = false;
    },
  };
}
