import "server-only";
// А2б (флаг jobs_v2): реестр фоновых заданий — один список в коде вместо 5 заданий pg_cron, тика kick и самовызовов
// функций. Каждое — имя, расписание (UTC) или «по событию», время на обработчик, повторы. Обработчики идемпотентны.
// Тяжёлые модули (сказки, бот, контур качества) грузятся внутри run — функция тика не тянет их при старте.
// Таблица заданий с расписанием и происхождением — docs/JOBS.md (держать в одном PR с этим файлом).
import { chapterJobs } from "@/lib/book/assemble/refresh-jobs";
import { centerJobs } from "@/lib/centers/jobs";
import { getDb } from "@/lib/db";
import { authEnv } from "@/lib/auth/config";
import { flag, flagBeforeLegal } from "@/lib/flags";
import { heavyStepBudgetMs } from "@/lib/hosting";
import { heavyOn } from "./client";
import { indexCopyOn, runIndexCopy } from "@/lib/db/region-index";
import { filesEncState } from "@/lib/db/storage/files-enc";
import { MAIL_JOB, MAIL_JOB_ATTEMPTS, MAIL_JOB_BACKOFF } from "@/lib/mail/retry";
import { photoJobs } from "@/lib/photos/jobs";
import { printJobs } from "@/lib/print/jobs";
import { DEFAULT_KEEP_DONE_MS, JobRegistry, KEEP_DEAD_MS } from "./queue";
import type { JobDef, JobStore } from "./types";

/** «Экспорт книги»: сколько попыток до dead; на последней неудаче кабинет получает «не получилось» (А2д, #1006) */
const EXPORT_MAX_ATTEMPTS = 3;

/** Сказка: план → повтор плана → текст → повтор текста и запас (как MAX_CHAIN в /api/cron/tale) */
const TALE_MAX_CHAIN = 8;

/** А4-3: ключи семей хоть где-то настроены (FAMILY_KEK и база keystore) — иначе страховке ротации DEK нечего делать. */
function keysConfigured(): boolean {
  return filesEncState().configured;
}

export function jobDefs(store: () => JobStore): JobDef[] {
  const defs: JobDef[] = [
    {
      name: "stories.stuck",
      description: "Подстраховка конвейера историй: шаг стоит > 5 мин — перезапуск через /process (≤ 3 раз, потом failed), поздние попытки failed",
      schedule: "*/5 * * * *",
      catchUpMs: 10 * 60_000,
      // runKick ждёт ответы /process до 45 с
      timeoutMs: 50_000,
      maxAttempts: 1,
      async run(_p, ctx) {
        const { runKick } = await import("@/lib/pipeline/kick");
        const r = await runKick(ctx.origin);
        if (r.found) console.log(`[jobs] истории: ${r.lines.join(" | ")}`);
        return { note: { found: r.found, kicked: r.kicked, failed: r.failed } };
      },
    },
    ...chapterJobs(),
    ...centerJobs(), // Ц2 (флаг centers_v1): задания центров — lib/centers/jobs/*
    ...printJobs(), // П0 (флаг print_partners_v1): задания печати — lib/print/jobs/*
    ...photoJobs(), // П0 (флаг book_photos_v1): задания фото у глав — lib/photos/jobs.ts
    {
      name: "tales.due",
      description: "«Сказки 2.0», остановившиеся между шагами (вкладку закрыли), — по заданию tale.step на семью",
      schedule: "*/5 * * * *",
      catchUpMs: 10 * 60_000,
      timeoutMs: 15_000,
      maxAttempts: 1,
      async run(_p, ctx) {
        const { writingTales2 } = await import("@/lib/tale/fire");
        if (!(await writingTales2(getDb()))) return { note: { writing: 0 } };
        const { dueTales2 } = await import("@/lib/tale");
        const due = await dueTales2();
        for (const family of due) await ctx.enqueue({ kind: "tale.step", key: `tale.step:${family}`, payload: { family, depth: 0 }, maxAttempts: 3 });
        return { note: { due: due.length } };
      },
    },
    {
      name: "tale.step",
      description: "Один серверный шаг «Сказки 2.0» семьи; остался следующий — продолжение в очереди",
      timeoutMs: 50_000,
      maxAttempts: 3,
      backoff: { baseMs: 60_000, capMs: 10 * 60_000 },
      async run(p) {
        if (typeof p.family !== "string" || !p.family) return { note: { skipped: "payload" } };
        const family = p.family;
        const depth = Number(p.depth ?? 0) || 0;
        const { continueTale2 } = await import("@/lib/tale");
        // первое звено — подхват таймером: только если шаг ждёт дольше 30 с; дальше по цепочке — сразу (как /api/cron/tale)
        const res = await continueTale2(family, { first: depth === 0 });
        console.log(`[jobs] сказка ${family.slice(0, 8)}: ${res.step ?? "—"} → ${res.status}${res.skipped ? ` (${res.skipped})` : ""}${res.more ? " (дальше)" : ""}`);
        return {
          note: { step: res.step ?? null, status: res.status },
          then: res.more && depth < TALE_MAX_CHAIN ? [{ kind: "tale.step", key: `tale.step:${family}`, payload: { family, depth: depth + 1 }, maxAttempts: 3 }] : [],
        };
      },
    },
    {
      name: "ai_cache.purge",
      description: "Истёкшие записи кэша ИИ (тексты семей живут CACHE_TTL_DAYS) и их файлы — порциями",
      schedule: "2 * * * *",
      catchUpMs: 50 * 60_000,
      timeoutMs: 40_000,
      maxAttempts: 2,
      async run() {
        const { purgeExpiredCache } = await import("@/lib/ai/cache-clean");
        const r = await purgeExpiredCache(getDb());
        if (r.rows || r.error) console.log(`[jobs] кэш ИИ: убрано строк ${r.rows}, файлов ${r.files}${r.error ? `, ошибка ${r.error}` : ""}`);
        return { note: { rows: r.rows, files: r.files } };
      },
    },
    {
      name: "payments.reconcile",
      description:
        "Сверка заказов (флаг payments_v2): created / pending дольше PAY_PENDING_MIN (15) мин — статус у провайдера → paid / failed; paid без прав — дописать права; created / pending старше суток — expired",
      schedule: "*/5 * * * *",
      catchUpMs: 10 * 60_000,
      timeoutMs: 25_000,
      maxAttempts: 1,
      enabled: () => flag("payments_v2"),
      async run() {
        const { reconcilePayments } = await import("@/lib/payments/server");
        const r = await reconcilePayments();
        if (r.checked || r.regranted) console.log(`[jobs] платежи: проверено ${r.checked}, оплачено ${r.paid}, отказ ${r.failed}, истекло ${r.expired}, права дописаны ${r.regranted}, ждут ${r.stillPending}${r.errors ? `, ошибок ${r.errors}` : ""}`);
        // #1896: деньги есть, а права не записались — остальные заказы уже сверены, а заход помечаем упавшим: тревога в бот (ALERTS.deadKinds)
        if (r.grantErrors > 0) throw new Error(`payments.reconcile: права не записаны, заказов: ${r.grantErrors}`);
        return { note: { ...r } };
      },
    },
    {
      name: "family.export",
      description:
        "S2d (флаг accounts_v1): «Экспорт книги» — архив (PDF, тексты глав по языкам, аудио рассказов, древо JSON) в хранилище, ссылка в кабинете 7 дней, письмо «готово». " +
        "А2д (jobs_heavy): большие книги — частями по тикам, потоком; больше предела или сбой — «не получилось» в кабинете и письмо",
      timeoutMs: heavyStepBudgetMs(), // ≤ бюджета тика /api/cron/tick (Vercel 52 с, контейнер — шаг + запас: lib/hosting), иначе задание не захватывается никогда (S3b)
      maxAttempts: EXPORT_MAX_ATTEMPTS,
      backoff: { baseMs: 2 * 60_000, capMs: 30 * 60_000 },
      enabled: () => flag("accounts_v1"),
      async run(p, ctx) {
        if (typeof p.family !== "string" || !/^[0-9a-f-]{36}$/.test(p.family)) return { note: { skipped: "payload" } };
        const { cabinetDeps } = await import("./cabinet/server");
        const { runExportHeavy, runExportLegacy } = await import("./cabinet/export-job");
        const d = cabinetDeps(ctx.origin);
        if (!d) return { note: { skipped: "no_db" } };
        const r = heavyOn()
          ? await runExportHeavy(d, p.family, p, { now: ctx.now, deadline: ctx.deadline, attempt: ctx.attempt, maxAttempts: EXPORT_MAX_ATTEMPTS })
          : await runExportLegacy(d, p.family, { attempt: ctx.attempt, maxAttempts: EXPORT_MAX_ATTEMPTS });
        return {
          note: r.note,
          ...(r.next ? { then: [{ kind: "family.export", key: `family.export:${p.family}`, payload: { family: p.family, run: r.next.run }, maxAttempts: EXPORT_MAX_ATTEMPTS }] } : {}),
        };
      },
    },
    {
      name: "book.pdf",
      description:
        "А2д (флаг jobs_heavy, #967): PDF книги фоном — этапы главы → вёрстка → сохранение (каждый — отдельный запуск, then с тем же key), прогресс в books.cover.build; " +
        "тот же состав (хэш входа вёрстки) не верстается заново; на последней неудаче — «не получилось» на экране книги",
      timeoutMs: heavyStepBudgetMs(), // ≤ бюджета тика /api/cron/tick (S3b); контейнер с большим шагом может склеить этапы в одном запуске
      maxAttempts: 3,
      backoff: { baseMs: 60_000, capMs: 10 * 60_000 },
      enabled: heavyOn,
      async run(p, ctx) {
        if (typeof p.family !== "string" || !/^[0-9a-f-]{36}$/.test(p.family)) return { note: { skipped: "payload" } };
        const family = p.family;
        const { PDF_STEPS, runBookPdf } = await import("@/lib/book/background");
        const step = PDF_STEPS.find((s) => s === p.step) ?? "chapters";
        const r = await runBookPdf(family, step, { now: ctx.now, deadline: ctx.deadline, attempt: ctx.attempt, maxAttempts: 3, origin: ctx.origin });
        return {
          note: r.note,
          ...(r.next ? { then: [{ kind: "book.pdf", key: `book.pdf:${family}`, payload: { family, step: r.next }, maxAttempts: 3 }] } : {}),
        };
      },
    },
    {
      name: "families.deletion_due",
      description: "S2d (флаг accounts_v1): удаление книг, у которых 7 дней на отмену прошли, — ядро lib/db/family-delete (то же, что scripts/delete-families.ts); убрать архивы экспорта старше 7 дней",
      schedule: "17 * * * *",
      catchUpMs: 50 * 60_000,
      timeoutMs: 50_000, // ≤ бюджета тика /api/cron/tick (52 с), иначе задание не захватывается никогда (S3b)
      maxAttempts: 1,
      enabled: () => flag("accounts_v1"),
      async run(_p, ctx) {
        const { cabinetDeps } = await import("./cabinet/server");
        const { runDueDeletions } = await import("./cabinet/service");
        const d = cabinetDeps(ctx.origin);
        if (!d) return { note: { skipped: "no_db" } };
        const r = await runDueDeletions(d, { deadline: ctx.deadline - 10_000 });
        if (r.due || r.exportsCleared) console.log(`[jobs] удаление книг: к удалению ${r.due}, удалено ${r.deleted}, частично ${r.partial}; архивов убрано ${r.exportsCleared}`);
        return { note: { ...r } };
      },
    },
    {
      name: "family.move",
      description:
        "А6-1 (флаг regions_v1): переезд семьи между регионами — preflight → копия строк и файлов (перешифровка ключом приёмника) → сверка → указатель → 14 дней старая копия только для чтения → уничтожение ключа и данных; откат до уничтожения (lib/regions/move)",
      timeoutMs: heavyStepBudgetMs(), // ≤ бюджета тика (S3b): шаги режутся по deadline, продолжение — then
      maxAttempts: 5,
      backoff: { baseMs: 60_000, capMs: 30 * 60_000 },
      enabled: () => flag("regions_v1"),
      async run(p, ctx) {
        const { moveJobDef } = await import("@/lib/regions/move");
        const { moveDeps } = await import("@/lib/regions/move/server");
        const d = moveDeps();
        if (!d) return { note: { skipped: "no_sql" } };
        return moveJobDef({ deps: () => d, timeoutMs: heavyStepBudgetMs(), enabled: () => flag("regions_v1") }).run(p, ctx);
      },
    },
    {
      name: "region_index.write",
      description:
        "А6-2 (#1106, флаг regions_v1): досылка строки глобального индекса (семья / ссылки / аккаунт), если запись при создании не прошла — глобальный хост недоступен; payload — только op, id семьи / HMAC, регион; запись идемпотентна",
      timeoutMs: 15_000,
      maxAttempts: 8,
      backoff: { baseMs: 60_000, capMs: 6 * 3600_000 },
      enabled: () => flag("regions_v1"),
      async run(p) {
        const { applyIndexWrite, parseIndexWrite } = await import("@/lib/db/region-index");
        const op = parseIndexWrite(p);
        if (!op) return { note: { skipped: "payload" } };
        await applyIndexWrite(op); // сбой — исключение: повтор с отступом
        return { note: { op: op.op } };
      },
    },
    {
      name: "region_index.copy",
      description:
        "С2 (#1093, флаг regions_v1): только выкладка региона (DATA_REGION ≠ eu) — копия глобальных индексов (семьи, ссылки, аккаунты, плательщики: id, HMAC, регион) в базу региона; " +
        "раз в минуту изменённое, раз в час целиком. Глобальная база недоступна — регион работает на прежней копии",
      schedule: "* * * * *",
      catchUpMs: 2 * 60_000,
      timeoutMs: 30_000,
      maxAttempts: 1,
      enabled: indexCopyOn,
      async run() {
        const r = await runIndexCopy();
        return { note: r ? { ...r } : { skipped: "no_copy" } };
      },
    },
    {
      name: "files.parts_cleanup",
      description: "А4-2 (#1022): брошенная загрузка записи по частям — убрать временные части `<путь>.parts/` старше суток (ставит первая часть, через сутки)",
      timeoutMs: 20_000,
      maxAttempts: 3,
      backoff: { baseMs: 10 * 60_000, capMs: 6 * 3600_000 },
      async run(p, ctx) {
        const { cleanupParts, isPartsPayload, PARTS_MAX_AGE_MS } = await import("./files");
        if (!isPartsPayload(p)) return { note: { skipped: "payload" } };
        const { objectStore, objectStoreFor } = await import("@/lib/db/storage/server");
        const store = p.region ? objectStoreFor(p.region) : objectStore();
        const r = await cleanupParts(store, p, ctx.now());
        if (r.removed) console.log(`[jobs] части загрузки: убрано ${r.removed}${r.fresh ? `, свежих ${r.fresh}` : ""}`);
        // загрузку повторили — свежие части уберёт следующий заход через сутки, если сборка не случится
        return { note: { removed: r.removed, fresh: r.fresh, ...(r.skipped ? { skipped: r.skipped } : {}) }, ...(r.fresh ? { retryIn: PARTS_MAX_AGE_MS } : {}) };
      },
    },
    {
      name: "audiobook.build",
      description:
        "А1 (#1519, флаг audiobook_v1): аудиокнига, дорожка B «голос рассказчика» — шаг сборки: ответы чистятся (шум, паузы > 1,5 с) " +
        "по одному с кэшем, глава = заставка + вопрос-клип + ответы → −16 LUFS → m4a + mp3, в конце .m4b с главами; файлы шифруются ключом семьи; " +
        "продолжение — then с тем же ключом. Дорожка A (А2, #1553): диктор (только Vertex) читает текст книги по абзацам с кэшем, " +
        "под дневным бюджетом и резервом живого интервью; нет квоты или отказ провайдера — retryIn без попытки, голос не меняется",
      timeoutMs: heavyStepBudgetMs(), // ≤ бюджета тика (S3b): шаг сам укладывается в срок и отдаёт «ещё»
      maxAttempts: 4,
      backoff: { baseMs: 2 * 60_000, capMs: 30 * 60_000 },
      async run(p, ctx) {
        const { runAudiobookJob } = await import("@/lib/audiobook/job");
        return runAudiobookJob(p, ctx);
      },
    },
    {
      name: "audiobook.sweep",
      description:
        "Х1 (#1569, #1567, флаг audiobook_v1): сторож аудиокниг — строки «в очереди» / «собирается» без движения > 45 мин снова ставятся " +
        "на сборку (ключ тот же, дубль не страшен); готовая дорожка B раз в 6 ч сверяется с рассказами: новые ответы — пересборка только изменённых глав",
      schedule: "*/20 * * * *",
      timeoutMs: 40_000,
      maxAttempts: 2,
      async run(_p, ctx) {
        const { REGION_IDS } = await import("@/lib/regions/registry");
        const { audiobookStore } = await import("@/lib/db/audiobook");
        const { sweepAudiobooks } = await import("@/lib/audiobook/sweep");
        const { AUDIOBOOK_JOB, audiobookFlagOn, audiobookJobKey } = await import("@/lib/audiobook");
        const { loadTrackBPlan } = await import("@/lib/audiobook/source");
        let requeued = 0;
        let refreshed = 0;
        for (const region of REGION_IDS) {
          let store: ReturnType<typeof audiobookStore> = null;
          try {
            store = audiobookStore(region);
          } catch {
            store = null;
          }
          if (!store) continue;
          const r = await sweepAudiobooks({ store, region, now: ctx.now(), flagOn: audiobookFlagOn, plan: loadTrackBPlan, enqueue: (s) => ctx.enqueue(s), jobKind: AUDIOBOOK_JOB, jobKey: audiobookJobKey });
          requeued += r.requeued;
          refreshed += r.refreshed;
        }
        if (requeued || refreshed) console.log(`[jobs] аудиокниги: снова в очереди ${requeued}, дособрать ${refreshed}`);
        return { note: { requeued, refreshed } };
      },
    },
    {
      name: "audio.compat",
      description:
        "А4-4 (#1043): копия зашифрованной записи для iPhone < iOS 17 (`*.aac.m4a`) — расшифровка ключом семьи → ffmpeg (AAC) → " +
        "шифрование → рядом с записью; ставит загрузка записи (files_enc), только для записей, которым копия нужна",
      timeoutMs: heavyStepBudgetMs(), // ≤ бюджета тика (S3b); 20 минут записи — ≈ 15 с на одном ядре, не успели — продолжение then
      maxAttempts: 3,
      backoff: { baseMs: 2 * 60_000, capMs: 30 * 60_000 },
      async run(p, ctx) {
        const { compatNote, compatPaths, compatSpec, isCompatPayload } = await import("@/lib/media/compat");
        if (!isCompatPayload(p)) return { note: { skipped: "payload" } };
        const { objectStoreFor } = await import("@/lib/db/storage/server");
        const { isEncryptedStore } = await import("@/lib/db/storage/encrypted");
        const store = objectStoreFor(p.region ?? null);
        if (!isEncryptedStore(store) || !store.active) return { note: { skipped: "files_enc" } };
        const r = await compatPaths(store, p.paths, { apply: true, deadline: ctx.deadline, now: ctx.now });
        const note = compatNote(r);
        console.log(`[jobs] копия для iPhone ${p.family.slice(0, 8)}: записей ${r.files}, сделано ${r.made}, уже ${r.exists}, ошибок ${r.failed}${r.next ? ", продолжение" : ""}`);
        if (r.codes.no_ffmpeg) return { note: { ...note, skipped: "no_ffmpeg" } }; // на этом хосте ffmpeg нет — повтор не поможет
        if (r.failed) throw new Error(`audio.compat: ${Object.keys(r.codes).join(",") || "failed"}`); // повтор с отступом; сделанные копии повтор пропустит
        if (!r.next) return { note };
        // не успели до конца шага: остальные записи истории — следующим заданием (key освобождается до продолжения)
        return { note, then: [compatSpec({ ...p, paths: p.paths.slice(p.paths.indexOf(r.next)) })] };
      },
    },
    {
      name: "keys.dek_rotate",
      description:
        "А4-3 (#1045): ротация DEK семьи — перешифровать её файлы действующей версией ключа (порциями, курсор), после окна 2 ч 15 мин " +
        "финальный проход и удаление старых версий ключа из keystore",
      timeoutMs: heavyStepBudgetMs(), // перезапись файлов до 64 МБ через память; ≤ бюджета тика (S3b)
      maxAttempts: 5,
      backoff: { baseMs: 10 * 60_000, capMs: 2 * 3600_000 },
      async run(p, ctx) {
        const { isDekRotatePayload, runDekRotate } = await import("./keys");
        if (!isDekRotatePayload(p)) return { note: { skipped: "payload" } };
        const region = p.region ?? "eu";
        const { keystoreFor } = await import("@/lib/db/keys/server");
        const ks = keystoreFor(region);
        if (!ks) return { note: { skipped: "keys" } };
        const { objectStoreFor } = await import("@/lib/db/storage/server");
        const { isEncryptedStore } = await import("@/lib/db/storage/encrypted");
        const store = objectStoreFor(region);
        if (!isEncryptedStore(store)) return { note: { skipped: "files_enc" } };
        const { familyTextsRekey } = await import("@/lib/db/keys/texts-server");
        const r = await runDekRotate({ store, keyStore: ks.store, keys: ks.keys, texts: familyTextsRekey(region, ks.keys) }, p, ctx);
        const n = r.note ?? {};
        console.log(`[jobs] ротация ключа ${p.family.slice(0, 8)} (${p.phase}): файлов ${n.files ?? 0}, переписано ${n.rewritten ?? 0}, занято ${n.busy ?? 0}, ошибок ${n.failed ?? 0}${n.dropped !== undefined ? `, старых версий удалено ${n.dropped}` : ""}`);
        return r;
      },
    },
    {
      name: "keys.dek_rotate_sweep",
      description: "А4-3 (#1045): страховка ротации DEK — семьи с несколькими версиями ключа получают задание keys.dek_rotate (дубль не встаёт)",
      schedule: "47 * * * *",
      catchUpMs: 50 * 60_000,
      timeoutMs: 20_000,
      maxAttempts: 1,
      enabled: () => keysConfigured(),
      async run(_p, ctx) {
        const { sweepDekRotations } = await import("./keys");
        const { keystoreFor } = await import("@/lib/db/keys/server");
        const { REGION_IDS } = await import("@/lib/regions/registry");
        let rotating = 0;
        let queued = 0;
        for (const region of REGION_IDS) {
          let ks: ReturnType<typeof keystoreFor> = null;
          try {
            ks = keystoreFor(region);
          } catch {
            ks = null;
          }
          if (!ks) continue;
          const r = await sweepDekRotations(ks.store, region, { now: ctx.now(), enqueue: (s) => ctx.enqueue(s) });
          rotating += r.rotating;
          queued += r.queued;
        }
        if (rotating) console.log(`[jobs] ротация ключей: семей в ротации ${rotating}, поставлено ${queued}`);
        return { note: { rotating, queued } };
      },
    },
    {
      name: "auth.cleanup",
      description:
        "S1в (#975): чистка входа — auth_codes и auth_rate старше суток, заявки на смену почты старше суток, auth_sessions истёкшие и отозванные > 30 сут назад, mail_log старше 90 сут; #1670: отмена передач владения, не подтверждённых за 7 дней; порциями по 500, идемпотентно",
      schedule: "27 * * * *",
      catchUpMs: 50 * 60_000,
      timeoutMs: 40_000, // ≤ бюджета тика /api/cron/tick (52 с), иначе задание не захватывается никогда (S3b)
      maxAttempts: 2,
      async run(_p, ctx) {
        const { authStore, mailLogStore } = await import("@/lib/db/auth");
        const store = authStore();
        if (!store) return { note: { skipped: "no_store" } };
        const { cleanupAuth } = await import("@/lib/auth/cleanup");
        const r = await cleanupAuth({ store, mailLog: mailLogStore(), now: ctx.now, deadline: ctx.deadline - 5_000 });
        if (r.codes || r.rate || r.sessions || r.changes || r.mail || r.transfers) {
          console.log(`[jobs] чистка входа: кодов ${r.codes}, лимитов ${r.rate}, сессий ${r.sessions}, смен почты ${r.changes}, журнал писем ${r.mail}, просроченных передач ${r.transfers}${r.partial ? " (не всё — продолжим в следующий час)" : ""}`);
        }
        return { note: { ...r } };
      },
    },
    {
      name: "auth.support_email",
      description:
        "Ф9 (#2042, флаг support_email_change): сменить почту там, где человек ввёл код, другой сотрудник подтвердил и прошло 24 часа без «Это не я»; закрыть все входы, написать на оба адреса; заявки старше трёх суток гаснут. Повтор безопасен: всё проверяется заново в транзакции",
      schedule: "*/10 * * * *",
      catchUpMs: 30 * 60_000,
      timeoutMs: 40_000,
      maxAttempts: 2,
      enabled: () => flag("support_email_change") && flag("accounts_v1") && flag("staff_v1"),
      async run(_p, ctx) {
        const { emailChange } = await import("@/lib/staff/email-change-server");
        const ec = emailChange();
        if (!ec) return { note: { skipped: "no_store" } };
        const r = await ec.run({ deadline: ctx.deadline - 10_000 });
        if (r.applied || r.expired || r.stopped) console.log(`[jobs] смена почты через поддержку: сменили ${r.applied}, погасло ${r.expired}, не вышло ${r.stopped}`);
        return { note: { ...r } };
      },
    },
    {
      name: MAIL_JOB,
      description:
        "S1в (#977): повтор письма, которое с первого раза не ушло (SMTP занят или нет связи) — только письма без кода; адрес и параметры в задании — шифртекст; каждая попытка — строка mail_log без адреса и текста",
      timeoutMs: 30_000,
      maxAttempts: MAIL_JOB_ATTEMPTS,
      backoff: MAIL_JOB_BACKOFF,
      async run(p, ctx) {
        const { deliverDeps, mailDriverChoice } = await import("@/lib/mail");
        const { runMailJob } = await import("@/lib/mail/retry");
        const d = deliverDeps(await mailDriverChoice()); // А5-1: драйвер, выбранный в суперадминке (staff_v1)
        const e = authEnv();
        if (!d || !e.ok) return { note: { skipped: d ? "env" : "driver" } };
        return runMailJob(d, e.keys.key, p, { attempt: ctx.attempt, maxAttempts: MAIL_JOB_ATTEMPTS });
      },
    },
    {
      name: "mail.lifecycle",
      description:
        "S4 (#1167, флаг mail_lifecycle): письма владельцу книги по пути семьи — «Книга создана», «Первая глава готова», «Давно не записывали», " +
        "«Корни готовы — дальше по тарифу», «Книга собрана — PDF готов» (раз в час; по событию — одна книга после привязки владельца). " +
        "Идемпотентно по (аккаунт, книга, тип) — таблица mail_lifecycle; напоминания уважают отписку; без почты в Production ничего не отправляет",
      schedule: "37 * * * *",
      catchUpMs: 50 * 60_000,
      timeoutMs: 45_000, // ≤ бюджета тика /api/cron/tick (52 с), иначе задание не захватывается никогда (S3b)
      maxAttempts: 1,
      enabled: () => flag("mail_lifecycle") && flag("accounts_v1"),
      async run(p, ctx) {
        const { mailDriver } = await import("@/lib/mail");
        const { appEnv } = await import("@/lib/hosting");
        // Production без настоящей почты (MAIL_DRIVER=console) только пишет в лог: письма «ушли» бы в никуда, а отметки сгорели бы
        if (appEnv() === "production" && mailDriver() === "console") return { note: { skipped: "driver" } };
        const { lifecycleDeps } = await import("@/lib/mail/lifecycle/server");
        const { runLifecycle } = await import("@/lib/mail/lifecycle/run");
        const d = lifecycleDeps(ctx.origin);
        if (!d) return { note: { skipped: "env" } };
        const family = typeof p.family === "string" && /^[0-9a-f-]{36}$/.test(p.family) ? p.family : undefined;
        const r = await runLifecycle(d, { maxSend: 30, readLimit: 2000, deadline: ctx.deadline - 8_000, ...(family ? { familyId: family } : {}) });
        const sent = Object.values(r.sent).reduce((a, b) => a + b, 0);
        if (sent || r.failed || r.retryLater) console.log(`[jobs] письма по пути семьи: отправлено ${sent}, отказ ${r.failed}, позже ${r.retryLater}${r.cutOff ? ", не всё — остальное в следующий запуск" : ""}`);
        return { note: { books: r.books, sent, skipped: r.skipped, failed: r.failed, retryLater: r.retryLater, cutOff: r.cutOff } };
      },
    },
    {
      name: "rod.notify",
      description:
        "Р5д (флаг rod_v1): письма владельцам о Роде — запрос, ответ, новая семья, выход, раскол, «это один человек?», подсказка; напоминания " +
        "пригласившему через 24 и 72 часа; запросы старше 14 дней гаснут. Р5е: письмо о просьбе «уберите меня», напоминание на 5-й день, через неделю — оператору; " +
        "книги, вернувшиеся из другого региона, снова видны Роду. По каждому региону. Идемпотентно: событие rod_events занимается " +
        "до отправки; без почты в Production ничего не отправляет",
      schedule: "*/15 * * * *",
      catchUpMs: 30 * 60_000,
      timeoutMs: 45_000, // ≤ бюджета тика /api/cron/tick, как у mail.lifecycle
      maxAttempts: 1,
      enabled: () => flagBeforeLegal("rod_v1"), // Ф3: кому писать, решает lib/mail/rod
      async run(_p, ctx) {
        const { mailDriver } = await import("@/lib/mail");
        const { appEnv } = await import("@/lib/hosting");
        if (appEnv() === "production" && mailDriver() === "console") return { note: { skipped: "driver" } };
        const { REGION_IDS } = await import("@/lib/regions/registry");
        const { RegionUnavailableError, routedRegion } = await import("@/lib/db");
        const { runInRegion } = await import("@/lib/db/region-scope");
        const { personRequestDeps, rodNoticeDeps } = await import("@/lib/mail/rod/server");
        const { runRodNotices } = await import("@/lib/mail/rod/run");
        const { runPersonRequests } = await import("@/lib/mail/rod/requests");
        const { healRodsHere } = await import("@/lib/regions/move/server");
        const note = { regions: 0, reminders: 0, sent: 0, closed: 0, skipped: 0, retryLater: 0, failed: 0, cutOff: false, requests: 0, overdue: 0, resumed: 0 };
        let broken = 0;
        for (const region of new Set(REGION_IDS.map((r) => routedRegion(r)))) {
          try {
            await runInRegion(region, async () => {
              const d = rodNoticeDeps(ctx.origin);
              if (!d) return;
              // Р5е: книга вернулась из другого региона, а показ Роду открыть не успели; ошибка здесь письмам не помеха
              const healed = await healRodsHere(region).catch(() => null);
              note.resumed += healed?.resumed ?? 0;
              // просьбы «уберите меня» — раньше новостей: у них срок
              const p = personRequestDeps(d);
              const asked = p && (await runPersonRequests(p, { maxSend: 30 - note.sent, readLimit: 1000, deadline: ctx.deadline - 8_000 }));
              if (asked) {
                for (const k of ["requests", "overdue", "sent", "skipped", "retryLater", "failed"] as const) note[k] += asked[k];
                note.cutOff ||= asked.cutOff;
              }
              const r = await runRodNotices(d, { maxSend: 30 - note.sent, readLimit: 1000, deadline: ctx.deadline - 8_000 });
              note.regions++;
              for (const k of ["reminders", "sent", "closed", "skipped", "retryLater", "failed"] as const) note[k] += r[k];
              note.cutOff ||= r.cutOff;
            });
          } catch (e) {
            if (e instanceof RegionUnavailableError) continue; // регион ещё не открыт
            broken++; // база одного региона не ответила — письма остальных уходят
            console.error(`[jobs] письма Рода, регион ${region}:`, e instanceof Error ? e.name : "ошибка");
          }
        }
        if (note.sent || note.failed || note.retryLater) console.log(`[jobs] письма Рода: отправлено ${note.sent}, отказ ${note.failed}, позже ${note.retryLater}`);
        return { note: { ...note, ...(broken ? { broken } : {}) } };
      },
    },
    {
      name: "bot.alerts",
      description: "Тревоги бота (здоровье, очередь, ИИ, лимиты, раннер) — бывший /api/cron/alerts из kick",
      schedule: "*/5 * * * *",
      catchUpMs: 10 * 60_000,
      timeoutMs: 25_000,
      maxAttempts: 1,
      enabled: () => flag("bot_v2"),
      async run(_p, ctx) {
        const { fetchHealth, getBot } = await import("@/lib/bot");
        const built = getBot();
        if (!built) return { note: { skipped: "no_bot" } };
        const health = await fetchHealth(ctx.origin, 8_000);
        const r = await built.bot.alertsTick(health);
        if (r.sent || r.active) console.log(`[jobs] тревоги: active=${r.active} sent=${r.sent}${r.reason ? ` (${r.reason})` : ""}`);
        return { note: { active: r.active, sent: r.sent } };
      },
    },
    {
      name: "bot.digest",
      description: "Сводка бота 09:00 Алматы (было pg_cron bot-digest); минута — один раз, догоняем до 2 ч",
      schedule: "0 4 * * *",
      catchUpMs: 2 * 3600_000,
      timeoutMs: 25_000,
      maxAttempts: 3,
      backoff: { baseMs: 2 * 60_000, capMs: 10 * 60_000 },
      async run() {
        const { getBot } = await import("@/lib/bot");
        const built = getBot();
        if (!built) return { note: { skipped: "no_bot" } };
        const r = await built.bot.handleNotify({ event: "digest" });
        console.log(`[jobs] сводка: delivered=${r.delivered}${r.reason ? ` (${r.reason})` : ""}`);
        return { note: { delivered: r.delivered } };
      },
    },
    {
      name: "bot.weekly",
      description: "Недельный отчёт бота, пн 09:00 Алматы (было pg_cron bot-weekly)",
      schedule: "0 4 * * 1",
      catchUpMs: 3 * 3600_000,
      timeoutMs: 25_000,
      maxAttempts: 3,
      backoff: { baseMs: 2 * 60_000, capMs: 10 * 60_000 },
      async run() {
        const { getBot } = await import("@/lib/bot");
        const built = getBot();
        if (!built) return { note: { skipped: "no_bot" } };
        const r = await built.bot.weekly();
        console.log(`[jobs] неделя: delivered=${r.delivered}${r.reason ? ` (${r.reason})` : ""}`);
        return { note: { delivered: r.delivered } };
      },
    },
    {
      name: "quality.digest",
      description: "Разбор новых отзывов проверяющих (было pg_cron quality-digest, флаг quality_loop)",
      schedule: "23 * * * *",
      catchUpMs: 50 * 60_000,
      timeoutMs: 52_000,
      maxAttempts: 1,
      enabled: () => flag("quality_loop"),
      async run(_p, ctx) {
        const { digestNow } = await import("@/app/admin/quality/findings/_lib/store");
        const r = await digestNow("cron", { deadline: ctx.deadline });
        if (!r) return { note: { skipped: "flag" } };
        console.log(`[jobs] quality-digest ${r.status}: текстов ${r.itemsAnalyzed}/${r.itemsSeen}, новых ${r.findingsNew}`);
        return { note: { status: r.status, analyzed: r.itemsAnalyzed, found: r.findingsNew } };
      },
    },
    {
      name: "jobs.cleanup",
      description: "Очистка таблицы jobs: выполненные — через keepDoneMs (по умолчанию 3 сут), упавшие — через 14 сут",
      schedule: "41 3 * * *",
      catchUpMs: 3 * 3600_000,
      timeoutMs: 20_000,
      maxAttempts: 2,
      async run(_p, ctx) {
        const now = ctx.now();
        const doneBefore: Record<string, number> = { default: now - DEFAULT_KEEP_DONE_MS };
        for (const d of defs) if (d.keepDoneMs !== undefined) doneBefore[d.name] = now - d.keepDoneMs;
        let removed = 0;
        for (let i = 0; i < 10 && ctx.now() < ctx.deadline - 3_000; i++) {
          const n = await store().cleanup({ doneBefore, deadBefore: now - KEEP_DEAD_MS, limit: 500 });
          removed += n;
          if (n < 500) break;
        }
        return { note: { removed } };
      },
    },
  ];
  return defs;
}

let cached: JobRegistry | null = null;

/** Реестр сайта (один на процесс). */
export function jobRegistry(store: () => JobStore): JobRegistry {
  cached ??= new JobRegistry(jobDefs(store));
  return cached;
}
