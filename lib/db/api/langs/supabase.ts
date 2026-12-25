import "server-only";
// А3б: прежние запросы «Языки книги» на supabase-js — перенесены из app/api/families/[token]/langs/change.ts БЕЗ изменений.
import type { SupabaseClient } from "@supabase/supabase-js";
import type { SaveLangOrder } from "@/lib/payments";
import type { BookLang, BookLangConsent, SpokenLang, Story, Uuid } from "@/lib/types";
import type { LangsRepo } from "./core";

export class SupabaseLangsRepo implements LangsRepo {
  constructor(private db: SupabaseClient) {}

  async setBookLangs(familyId: string, langs: BookLang[]) {
    const { error } = await this.db.from("families").update({ book_langs: langs }).eq("id", familyId);
    if (error) throw new Error(`языки книги: ${error.message}`);
  }

  async setSpokenLangs(familyId: string, storytellerId: string, langs: SpokenLang[]) {
    const { error } = await this.db.from("storytellers").update({ spoken_langs: langs }).eq("id", storytellerId).eq("family_id", familyId);
    if (error) throw new Error(`язык вопросов: ${error.message}`);
  }

  async readyStories(familyId: string) {
    const { data, error } = await this.db
      .from("stories")
      .select("id, text_ko, text_ru")
      .eq("family_id", familyId)
      .eq("status", "ready")
      .is("parent_story_id", null);
    if (error) throw new Error(`главы семьи: ${error.message}`);
    return (data ?? []) as Pick<Story, "id" | "text_ko" | "text_ru">[];
  }

  async markTranslating(ids: string[]) {
    const { error } = await this.db.from("stories").update({ status: "translating", error: null }).in("id", ids).eq("status", "ready");
    if (error) throw new Error(`перевод глав: ${error.message}`);
  }

  async saveConsent(row: Omit<BookLangConsent, "id" | "agreed_at">) {
    const { error } = await this.db.from("book_lang_consents").insert(row);
    if (error) throw new Error(`согласие на языки: ${error.message}`);
  }

  async earlierLangs(familyId: string) {
    const { data, error } = await this.db.from("book_lang_consents").select("from_langs").eq("family_id", familyId).eq("reason", "change").order("agreed_at", { ascending: false }).limit(10);
    if (error) throw new Error(`прежние языки книги: ${error.message}`);
    return ((data ?? []) as { from_langs: BookLang[] | null }[]).map((r) => r.from_langs ?? []);
  }

  saveOrder: SaveLangOrder = async (row) => {
    const { data, error } = await this.db.from("demo_orders").insert(row).select("id").single();
    if (error) throw new Error(`demo_orders insert: ${error.message}`);
    return (data as { id: Uuid }).id;
  };
}
