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

/**
 * Что сказать серверу, когда человек ушёл. На уточнении — всегда (глава ждёт ответа, #321). На любом другом экране
 * (П3 № 7) — только если за этот визит записан рассказ, о котором ещё не говорили: открыли и закрыли страницу — глава не
 * трогается. null — говорить нечего.
 */
export function leaveBody(o: { token: string; onFollowup: boolean; answered: string | null }): { token: string; storyId?: string } | null {
  if (o.onFollowup) return { token: o.token };
  return o.answered ? { token: o.token, storyId: o.answered } : null;
}
