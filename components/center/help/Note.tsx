// Ц8: чем закончилось действие — одна строка над содержанием «Печати» и «Помощи». Удача — status, отказ — alert.
import { CV3 } from "@/components/center/v3";

export function DeskNote({ note, good, text }: { note: string; good: boolean; text: string }) {
  return (
    <p role={good ? "status" : "alert"} className={good ? "rounded-card-v3 border border-line bg-linen px-4 py-3 text-walnut" : CV3.error} data-note={note}>
      {text}
    </p>
  );
}
