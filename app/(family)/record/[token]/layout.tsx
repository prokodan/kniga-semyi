// Р2б (флаг books_nav): полоска «Книга: … ▾» над всеми экранами этого адреса (components/account-nav/BookFrame.tsx).
import { BookFrame } from "@/components/account-nav/BookFrame";

export default async function Layout({ children, params }: { children: React.ReactNode; params: Promise<{ token: string }> }) {
  return <BookFrame token={(await params).token}>{children}</BookFrame>;
}
