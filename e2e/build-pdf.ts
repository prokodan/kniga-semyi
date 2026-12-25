// П1 (#2064, флаг steps_forward): экран «Книга PDF» первый PDF собирает сам. Спек, который открыл его и тут же просит сборку,
// может застать её на ходу (409 «уже собирается») — ждём и просим ещё раз.
import { expect, type APIRequestContext, type APIResponse } from "@playwright/test";

export async function buildPdf(request: APIRequestContext, familyId: string, token: string): Promise<APIResponse> {
  let res!: APIResponse;
  await expect
    .poll(async () => (res = await request.post(`/api/books/${familyId}/build?token=${token}`, { data: {} })).status(), { timeout: 60_000, intervals: [1000, 2000, 3000] })
    .not.toBe(409);
  return res;
}
