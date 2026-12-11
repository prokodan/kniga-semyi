import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { accountsOn } from "@/lib/auth/server";
import { ContinueLogin } from "./ContinueLogin";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Вход · Книга семьи", robots: { index: false, follow: false }, referrer: "no-referrer" };

// А2ж (#1067): сюда глобальный хост отправляет после верного кода, если аккаунт живёт в этом регионе. Билет — во фрагменте
// адреса (#…), его читает страница в браузере и отдаёт POST /api/auth/handoff; на сервер и в логи адрес с билетом не попадает.
export default function ContinueLoginPage() {
  if (!accountsOn()) notFound();
  return (
    <main className="mx-auto flex max-w-md flex-col gap-6 px-5 py-10">
      <header className="flex flex-col gap-2">
        <p className="text-sm tracking-widest text-muted uppercase">Книга семьи</p>
        <h1 className="font-serif text-3xl leading-tight">Вход</h1>
      </header>
      <ContinueLogin />
    </main>
  );
}
