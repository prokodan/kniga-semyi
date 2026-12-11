// GET /api/admin/ai/summary — сводка админки ИИ в JSON (cookie админки обязательна).
import { loadAdminData } from "@/app/admin/ai/_lib/data";
import { isLab } from "@/app/admin/ai/_lib/session";
import { jsonResponse } from "@/lib/http/json";
import { reportServerError } from "@/lib/observability/server";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isLab())) {
    return jsonResponse({ error: "forbidden", message: "Нужен вход по PIN на /admin/ai" }, { status: 401 });
  }
  try {
    const data = await loadAdminData();
    return jsonResponse(data, { headers: { "cache-control": "no-store" } });
  } catch (e) {
    console.error("[admin/ai]", e instanceof Error ? e.message : e);
    reportServerError(e, "admin-ai-summary", { route: "/api/admin/ai/summary" });
    return jsonResponse({ error: "internal", message: "Не удалось собрать сводку" }, { status: 500 });
  }
}
