// Ц2 (docs/v3/CENTERS.md §14.1, «Места в чужой странице»): что получает чужой блок в карточке книги центра. Карточку собирает Ц5 и ставит
// блоки по имени; каждый блок внутри пишет свой чат (Ц6 — передача, Ц8 — печать, Ц9 — допы и вторая книга). Пропсы общие, чтобы страницу
// не приходилось править: нужно больше данных — блок читает их сам по entry.org.id и book.id, на сервере.
import type { CenterEntry } from "@/lib/centers/gate";
import type { BookProgress } from "@/lib/centers/status";
import type { OrgBookRow } from "@/lib/types";

export interface BookSlotProps {
  /** Кто смотрит и какой это центр: из centerPage(). Перед своим действием блок всё равно зовёт requireOrg(право) в ручке */
  entry: CenterEntry;
  /** Строка книги, прочитанная с org_id этого центра */
  book: OrgBookRow;
  progress: BookProgress;
  /** У семьи есть владелец-аккаунт: книга уже не у центра (§3.4) */
  hasOwner: boolean;
}
