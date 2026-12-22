// С1: порт счётчика по стране и дню и хранилище в памяти процесса (локально без базы, тесты).
export interface CountryGateStore {
  /** +1 к стране (ISO, две буквы) и дню (YYYY-MM-DD). */
  add(country: string, day: string): Promise<void>;
  /** Сумма по странам с дня since включительно; больше — выше. */
  totals(since: string): Promise<{ country: string; shown: number }[]>;
}

export class MemoryCountryGateStore implements CountryGateStore {
  readonly rows = new Map<string, number>();

  async add(country: string, day: string) {
    const k = `${day} ${country}`;
    this.rows.set(k, (this.rows.get(k) ?? 0) + 1);
  }

  async totals(since: string) {
    const by = new Map<string, number>();
    for (const [k, n] of this.rows) {
      const [day = "", country = ""] = k.split(" ");
      if (day >= since) by.set(country, (by.get(country) ?? 0) + n);
    }
    return [...by].map(([country, shown]) => ({ country, shown })).sort((a, b) => b.shown - a.shown || a.country.localeCompare(b.country));
  }
}
