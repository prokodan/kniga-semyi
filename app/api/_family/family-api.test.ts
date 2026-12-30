// Ручки семьи без Supabase (память процесса): создать → ссылка → загрузка → согласие → история.
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({})); // в тестах нет сборки Next с условием react-server
import { getFamilyByToken } from "@/lib/db/access";
import { POST as createFamily } from "../families/route";
import { POST as uploadUrl } from "../upload-url/route";
import { POST as consent } from "../consent/route";
import { POST as agree } from "../consent/agree/route";
import { POST as stories } from "../stories/route";

function json(body: unknown, token?: string) {
  return new Request("http://localhost/api", {
    method: "POST",
    headers: { "content-type": "application/json", ...(token ? { "x-family-token": token } : {}) },
    body: JSON.stringify(body),
  });
}

// С1 (country_gate_v1; в тестах флаги включены): без страны рассказчика книга не создаётся
async function newFamily(extra: Record<string, string> = {}) {
  const form = new FormData();
  form.set("region", "KZ");
  for (const [k, v] of Object.entries(extra)) form.set(k, v);
  form.set("name", "Книга семьи Пак");
  form.set("storytellerName", "Дедушка Николай");
  form.set("birthYear", "1938");
  form.set("photo", new Blob([new Uint8Array([0xff, 0xd8, 0xff])], { type: "image/jpeg" }), "photo.jpg");
  const res = await createFamily(new Request("http://localhost/api/families", { method: "POST", body: form }));
  expect(res.status).toBe(201);
  return (await res.json()) as { token: string; storytellerId: string; url: string };
}

describe("API семьи", () => {
  it("создаёт книгу и отдаёт ссылку /f/<token>", async () => {
    const f = await newFamily();
    expect(f.url).toBe(`/f/${f.token}`);
  });

  it("проверяет поля формы", async () => {
    const form = new FormData();
    form.set("region", "KZ");
    form.set("name", "");
    form.set("storytellerName", "Мария");
    form.set("birthYear", "1800");
    const res = await createFamily(new Request("http://localhost/api/families", { method: "POST", body: form }));
    expect(res.status).toBe(400);
  });

  it("неверный токен → 403 с понятным текстом", async () => {
    const res = await uploadUrl(json({ storytellerId: "x", kind: "story", mime: "audio/mp4" }, "0".repeat(64)));
    expect(res.status).toBe(403);
    expect((await res.json()).message).toMatch(/Ссылка/);
  });

  it("без согласия история не создаётся (409), после согласия — uploaded", async () => {
    const f = await newFamily();
    const up = await (await uploadUrl(json({ storytellerId: f.storytellerId, kind: "story", mime: "audio/mp4" }, f.token))).json();
    expect(up.signedUrl).toBeNull(); // без Storage — загрузку пропускаем
    const body = { storytellerId: f.storytellerId, path: up.path, questionId: "roots-01", block: "roots", durationSec: 61.2 };

    const early = await stories(json(body, f.token));
    expect(early.status).toBe(409);
    expect((await early.json()).error).toBe("consent_required");

    const c = await (await uploadUrl(json({ storytellerId: f.storytellerId, kind: "consent", mime: "audio/webm;codecs=opus" }, f.token))).json();
    // путь истории вместо пути согласия не принимается
    expect((await consent(json({ storytellerId: f.storytellerId, path: up.path }, f.token))).status).toBe(400);
    expect((await consent(json({ storytellerId: f.storytellerId, path: c.path }, f.token))).status).toBe(200);

    const res = await stories(json(body, f.token));
    expect(res.status).toBe(201);
    const first = await res.json();
    expect(first.status).toBe("uploaded");

    // #816: ответ потерялся, телефон повторил отправку той же записи — тот же рассказ, а не второй
    const again = await stories(json(body, f.token));
    expect(again.status).toBe(201);
    expect((await again.json()).storyId).toBe(first.storyId);
    expect((await getFamilyByToken(f.token))?.stories).toHaveLength(1);
    // другая запись к тому же вопросу — новый рассказ, как раньше
    const up2 = await (await uploadUrl(json({ storytellerId: f.storytellerId, kind: "story", mime: "audio/mp4" }, f.token))).json();
    expect((await stories(json({ ...body, path: up2.path }, f.token))).status).toBe(201);
    expect((await getFamilyByToken(f.token))?.stories).toHaveLength(2);
  });

  // чат 2C-1 (флаг family_region): страна рассказчика с /start → families.region
  describe("регион семьи (family_region)", () => {
    afterEach(() => vi.unstubAllEnvs());
    const regionOf = async (token: string) => (await getFamilyByToken(token))?.family.region;

    it("флаг включён: выбранная страна пишется в families.region", async () => {
      vi.stubEnv("FLAGS_ON", "family_region");
      const f = await newFamily({ region: "KR" });
      expect(await regionOf(f.token)).toBe("KR");
    });

    it("флаг включён: поля нет (скрипты, старые клиенты) — region не пишем", async () => {
      vi.stubEnv("FLAGS_ON", "family_region");
      const f = await newFamily({ region: "" });
      expect(await regionOf(f.token)).toBeUndefined();
    });

    it("флаг включён: чужое значение — 400, книга не создаётся", async () => {
      vi.stubEnv("FLAGS_ON", "family_region");
      const form = new FormData();
      form.set("name", "Книга");
      form.set("storytellerName", "Дедушка");
      form.set("region", "Нарния");
      const res = await createFamily(new Request("http://localhost/api/families", { method: "POST", body: form }));
      expect(res.status).toBe(400);
    });

    it("флаг выключен (Production): поле игнорируется, region не пишем", async () => {
      vi.stubEnv("FLAGS_ON", "none");
      const f = await newFamily({ region: "RU" });
      expect(await regionOf(f.token)).toBeUndefined();
    });
  });

  // #577 (флаг consent_v2; в тестах флаги включены): запись без голосового согласия — по галочке
  describe("согласие галочкой (consent_v2)", () => {
    async function storyBody(f: { token: string; storytellerId: string }) {
      const up = await (await uploadUrl(json({ storytellerId: f.storytellerId, kind: "story", mime: "audio/mp4" }, f.token))).json();
      return { storytellerId: f.storytellerId, path: up.path as string, questionId: "roots-01", block: "roots", durationSec: 30 };
    }

    it("галочка на /start → запись принимается без голосового согласия", async () => {
      const f = await newFamily({ consent: "1" });
      expect((f as { consent?: boolean }).consent).toBe(true);
      const res = await stories(json(await storyBody(f), f.token));
      expect(res.status).toBe(201);
      expect((await res.json()).status).toBe("uploaded");
    });

    it("без галочки книга создаётся, но запись — 409, пока нет согласия; запасной экран → можно", async () => {
      const f = await newFamily();
      expect((f as { consent?: boolean }).consent).toBeUndefined();
      const body = await storyBody(f);
      const early = await stories(json(body, f.token));
      expect(early.status).toBe(409);
      expect((await early.json()).error).toBe("consent_required");

      expect((await agree(json({ storytellerId: f.storytellerId, agree: false }, f.token))).status).toBe(400);
      const ok1 = await agree(json({ storytellerId: f.storytellerId, agree: true }, f.token));
      expect(ok1.status).toBe(200);
      expect((await ok1.json()).already).toBeUndefined();
      // повторная галочка — уже есть, вторую строку не пишем
      expect((await (await agree(json({ agree: true }, f.token))).json()).already).toBe(true);
      expect((await stories(json(body, f.token))).status).toBe(201);
    });

    it("галочка чужой семьи не открывает запись", async () => {
      const a = await newFamily({ consent: "1" });
      const b = await newFamily();
      expect((await agree(json({ storytellerId: a.storytellerId, agree: true }, b.token))).status).toBe(403);
      expect((await stories(json(await storyBody(b), b.token))).status).toBe(409);
    });
  });

  it("чужой путь и чужой рассказчик отклоняются", async () => {
    const a = await newFamily();
    const b = await newFamily();
    const upB = await (await uploadUrl(json({ storytellerId: b.storytellerId, kind: "story", mime: "audio/mp4" }, b.token))).json();
    expect((await uploadUrl(json({ storytellerId: b.storytellerId, kind: "story", mime: "audio/mp4" }, a.token))).status).toBe(403);
    expect((await stories(json({ storytellerId: a.storytellerId, path: upB.path }, a.token))).status).toBeGreaterThanOrEqual(400);
  });
});
