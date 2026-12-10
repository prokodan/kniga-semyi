// А3-6: мелкие чтения озвучки, которым не нужно хранилище VoiceStore: ожидание расшифровки (answer-wait), сессия для
// предзагрузки (upcoming), имя семьи для «медленной» заглушки (testing), расход tts по ai_usage (library-job).
// Реализации — supabase.ts (прежние запросы) и sql.ts (Kysely); выбор — index.ts. VoiceStore — lib/voice/store-types.ts.
export interface SessionBrief {
  id: string;
  family_id: string;
  state: unknown;
  ended_at: string | null;
}

export interface VoiceReads {
  /** История своей семьи (проверку семьи делает вызывающий): семья и расшифровка; нет строки / сбой — null. */
  storyTranscript(storyId: string): Promise<{ family_id: string; transcript: string | null } | null>;
  /** Сессия интервью (id, family_id, state, ended_at); нет / сбой — null. */
  sessionBrief(id: string): Promise<SessionBrief | null>;
  /** Название семьи; нет / сбой — null. */
  familyName(familyId: string): Promise<string | null>;
  /** Сумма cost_usd по шагу tts без семьи с момента sinceIso; сбой — null. */
  ttsUsageUsd(sinceIso: string): Promise<number | null>;
}
