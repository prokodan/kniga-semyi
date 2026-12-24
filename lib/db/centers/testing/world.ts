// Ц1: три центра для тестов изоляции — АКНЦ и ещё два (A, B), у каждого книги во всех состояниях, плюс обычные семьи. Имена вымышленные.
// Берут и следующие чаты: любой новый список центра проверяется на этой базе (lib/db/centers/isolation.db.test.ts → READERS).
import { randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { AKNC } from "@/lib/centers/ids";
import type { Db } from "../../sql/core";

export const A = "ctesta0000001";
export const B = "ctestb0000001";
export const ORGS = [AKNC, A, B] as const;

type Custody = "center" | "family" | "detached" | "closed";
export interface WorldBook {
  id: string;
  /** Чья книга: центр или null — обычная семья */
  org: string | null;
  /** В списках центра */
  listed: boolean;
  /** Её записывают на планшете центра: книга у него, а не у семьи (РД-07) */
  recorded: boolean;
  staff: boolean;
  screen: boolean;
  /** Открывает ли её ссылка семьи без планшета и сотрудника */
  link: boolean;
}

export interface World {
  books: WorldBook[];
  /** центр → id волонтёров */
  volunteers: Record<string, string[]>;
  of(org: string, what?: "listed" | "staff" | "screen" | "recorded"): string[];
}

/** Аккаунт для тестов: почта — только HMAC и шифртекст. */
export async function testAccount(pg: PGlite): Promise<string> {
  const id = randomUUID();
  await pg.query("insert into accounts (id, email_hmac, email_enc) values ($1, $2, 'v1.1.x.x')", [id, id.replaceAll("-", "").repeat(2)]);
  return id;
}

export async function seedCenters(pg: PGlite): Promise<void> {
  for (const [id, name] of [
    [A, "Центр А"],
    [B, "Центр Б"],
  ])
    await pg.query("insert into orgs (id, name, kind, country, status, billing, active_at) values ($1, $2, 'community', 'KZ', 'active', 'free', now()) on conflict do nothing", [id, name]);
}

export async function seedWorld(pg: PGlite, db: Db): Promise<World> {
  await seedCenters(pg);
  const books: WorldBook[] = [];
  const volunteers: Record<string, string[]> = {};
  let n = 0;

  const family = async (source: "kiosk" | "family", archive: boolean) => {
    const f = await db
      .insertInto("families")
      .values({ name: `Семья ${++n}`, source, archive_consent: archive })
      .returning("id")
      .executeTakeFirstOrThrow();
    const st = await db.insertInto("storytellers").values({ family_id: f.id, name: `Рассказчик ${n}` }).returning("id").executeTakeFirstOrThrow();
    await db.insertInto("stories").values({ family_id: f.id, storyteller_id: st.id, status: "ready", title: `Глава ${n}`, block: "roots" }).execute();
    await db.insertInto("books").values({ family_id: f.id, status: "ready" }).execute();
    await db.insertInto("sessions").values({ family_id: f.id, storyteller_id: st.id, mode: "kiosk" }).execute();
    return f.id;
  };
  const row = async (org: string, id: string, custody: Custody, show: { staff: boolean; screen: boolean }, link = false) => {
    const { book_seq } = await db.updateTable("orgs").set((eb) => ({ book_seq: eb("book_seq", "+", 1) })).where("id", "=", org).returning("book_seq").executeTakeFirstOrThrow();
    await db
      .insertInto("org_books")
      .values({ org_id: org, number: book_seq, family_id: custody === "detached" ? null : id, origin: "kiosk", custody, link_open: link, show_staff: show.staff, show_screen: show.screen, paid: "none" })
      .execute();
  };

  // обычные семьи: одна согласилась «в архив» — это не делает её книгой центра
  for (const archive of [true, false]) books.push({ id: await family("family", archive), org: null, listed: false, recorded: false, staff: false, screen: false, link: true });
  // старые книги киоска без строки — АКНЦ
  for (const shown of [true, false]) books.push({ id: await family("kiosk", shown), org: AKNC, listed: true, recorded: true, staff: shown, screen: shown, link: true });

  for (const org of ORGS) {
    const source = org === AKNC ? "kiosk" : "family";
    for (const show of [
      { staff: true, screen: true },
      { staff: true, screen: false },
      { staff: false, screen: true },
      { staff: false, screen: false },
    ]) {
      const id = await family(source, show.staff && show.screen);
      await row(org, id, "center", show, org === AKNC);
      books.push({ id, org, listed: true, recorded: true, ...show, link: org === AKNC });
    }
    const handed = await family("family", false);
    await row(org, handed, "family", { staff: true, screen: false });
    books.push({ id: handed, org, listed: true, recorded: false, staff: true, screen: false, link: true });
    const gone = await family("family", false); // семья отвязалась
    await row(org, gone, "detached", { staff: false, screen: false });
    books.push({ id: gone, org, listed: false, recorded: false, staff: false, screen: false, link: true });
    const closed = await family("family", true);
    await row(org, closed, "closed", { staff: false, screen: false });
    books.push({ id: closed, org, listed: false, recorded: false, staff: false, screen: false, link: false });

    // org_id пуст — волонтёр АКНЦ до Ц1
    const names = org === AKNC ? [org, null] : [org];
    volunteers[org] = [];
    for (const o of names) {
      const v = await db.insertInto("kiosk_volunteers").values({ name: `Волонтёр ${++n}`, org_id: o }).returning("id").executeTakeFirstOrThrow();
      volunteers[org].push(v.id);
    }
  }
  return { books, volunteers, of: (org, what = "listed") => books.filter((b) => b.org === org && b[what]).map((b) => b.id) };
}
