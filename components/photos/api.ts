"use client";
// Ф1 (#2166): действия с фото из браузера. Отказ сервера уже на языке семьи; без связи — наше «Проверьте интернет».

export type PhotoAnswer<T> = { ok: true; data: T } | { ok: false; message: string | null };

export async function photoCall<T = unknown>(token: string, path: string, init: RequestInit = {}): Promise<PhotoAnswer<T>> {
  try {
    const res = await fetch(`/api/photos${path}`, { ...init, headers: { ...(typeof init.body === "string" ? { "content-type": "application/json" } : {}), "x-family-token": token } });
    const data = (await res.json().catch(() => null)) as (T & { message?: string }) | null;
    return res.ok ? { ok: true, data: data as T } : { ok: false, message: data?.message ?? null };
  } catch {
    return { ok: false, message: null };
  }
}
