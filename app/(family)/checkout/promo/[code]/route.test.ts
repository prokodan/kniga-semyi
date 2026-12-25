// #1913: ссылка с промокодом, в которой есть лишний «%», не роняет страницу. Next отдаёт код уже раскодированным.
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { PROMO_COOKIE } from "@/lib/payments/promo/server";
import { GET } from "./route";

const open = (code: string) => GET(new Request("https://kniga.example/checkout/promo/x"), { params: Promise.resolve({ code }) });

describe("GET /checkout/promo/<код>", () => {
  it.each(["50%", "%E0%A4%A", "%", "СКИДКА%zz"])("«%s» — на главную, код не запоминаем", async (code) => {
    const res = await open(code);
    expect(res.status).toBe(303);
    expect(new URL(res.headers.get("location")!).pathname).toBe("/");
    expect(res.headers.get("set-cookie")).toBeNull();
  });

  it("обычный код запоминается", async () => {
    const res = await open("NEWYEAR20");
    expect(res.status).toBe(303);
    expect(res.headers.get("set-cookie")).toContain(`${PROMO_COOKIE}=NEWYEAR20`);
  });
});
