// #413 «Собрать без ответа»: POST /api/stories/:id/followup. #1967: true — только если сервер ответил «сделано».
// Отказ (срок ссылки, лимит, сбой) и «нет сети» — false: экран говорит об этом, а не «Собираем главу без ответа».
export async function releaseFollowup(storyId: string, token: string, send: typeof fetch = fetch): Promise<boolean> {
  try {
    const res = await send(`/api/stories/${storyId}/followup`, { method: "POST", headers: { "content-type": "application/json", "x-family-token": token }, body: "{}" });
    return res.ok;
  } catch {
    return false;
  }
}
