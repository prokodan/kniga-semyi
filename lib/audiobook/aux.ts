// Х1 (#1570, флаг audiobook_v1): мелкие хранилища аудиокниги — замки (двойное нажатие не платит дважды) и номер ссылки родных
// (отзыв ссылки). Память — для тестов и локального запуска без базы; Kysely — lib/db/audiobook/aux.ts.

export interface AudiobookLocks {
  /** Взять замок key на ttlMs: true — взяли (никто не держит или истёк), false — занят */
  lock(key: string, ttlMs: number, now: Date): Promise<boolean>;
  unlock(key: string): Promise<void>;
}

export interface AudiobookShares {
  /** Действующий номер ссылки родных (нет строки — 0) */
  rev(familyId: string): Promise<number>;
  /** Отозвать: номер +1, старые ссылки не открываются. Возвращает новый номер. */
  bump(familyId: string): Promise<number>;
  /** П1 (#1606): книга удалена — строка номера ссылки родных тоже (без FK: таблица в регионе по умолчанию) */
  remove(familyId: string): Promise<void>;
}

export class MemoryAudiobookLocks implements AudiobookLocks {
  until = new Map<string, number>();
  async lock(key: string, ttlMs: number, now: Date) {
    const u = this.until.get(key);
    if (u !== undefined && u > now.getTime()) return false;
    this.until.set(key, now.getTime() + ttlMs);
    return true;
  }
  async unlock(key: string) {
    this.until.delete(key);
  }
}

export class MemoryAudiobookShares implements AudiobookShares {
  revs = new Map<string, number>();
  async rev(familyId: string) {
    return this.revs.get(familyId) ?? 0;
  }
  async bump(familyId: string) {
    const n = (this.revs.get(familyId) ?? 0) + 1;
    this.revs.set(familyId, n);
    return n;
  }
  async remove(familyId: string) {
    this.revs.delete(familyId);
  }
}
