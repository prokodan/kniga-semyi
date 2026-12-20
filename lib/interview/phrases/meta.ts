// З1 (#4, решение Данила 20.12): над уточняющим вопросом может стоять только цитата из ответа рассказчика (углубление
// «Вы рассказывали: «…».», #1649) — или ничего. Служебные пояснения вида «Это уточнение к вопросу «…».», «This is a follow-up
// to the question “…”.», «Bu, “…” sorusuna bir ek sorudur.» рассказчику не показываем и не озвучиваем — ни из словаря экрана,
// ни из ответа модели. Фильтр — кодом после модели (движок, speakStart / speakAnswer) и ещё раз на экране, на всех 6 языках
// каталога. Без ИИ и без server-only: по предложениям; вопрос (предложение с «?») не трогаем никогда.
//   stripServiceNotes("Bu, “Nerede doğdunuz?” sorusuna bir ek sorudur. Kimlerle yaşıyordunuz?") → «Kimlerle yaşıyordunuz?»
//   stripServiceNotes("Это уточнение к вопросу «Где вы родились?».")                             → «» (вызывающий решает, чем заменить)

/** Служебные пояснения «это уточнение / дополнительный вопрос к вопросу …» — по языкам каталога (ru kk ko en uk tr). */
const NOTES: readonly RegExp[] = [
  // ru
  /(?:^|[^\p{L}])(?:это|вот)\s+(?:уточнени|дополнительн|уточняющ)/iu,
  /уточнени[еяю]\s+к\s+(?:вашему\s+)?(?:вопросу|ответу|рассказу)/iu,
  /(?:дополнительный|уточняющий)\s+вопрос\s+к/iu,
  // uk
  /(?:^|[^\p{L}])це\s+(?:уточнення|додаткове|уточнювальне)/iu,
  /уточнення\s+до\s+(?:вашого\s+)?(?:запитання|питання|відповіді|розповіді)/iu,
  /додаткове\s+(?:запитання|питання)\s+до/iu,
  // kk
  /сұрағына\s+(?:нақтылау|қосымша)/iu,
  /нақтылау\s+сұрағы/iu,
  /қосымша\s+сұрақ/iu,
  // ko
  /질문에\s*이어서\s*여쭤/u,
  /(?:추가|후속|보충)\s*질문(?:입니다|이에요|예요|이에요|을\s*드릴|을\s*드리)/u,
  // en
  /(?:^|[^\p{L}])this\s+is\s+(?:a|an|one)\s+(?:more\s+)?(?:follow[- ]?up|additional|clarifying)/iu,
  /follow[- ]?up\s+(?:question\s+)?(?:to|on)\s+(?:the|your)\s+(?:question|answer|story)/iu,
  /(?:additional|clarifying)\s+question\s+(?:to|about|on)\s+(?:the|your)\s+(?:question|answer|story)/iu,
  // tr
  /sorusuna\s+(?:bir\s+)?(?:ek|takip|açıklayıcı)/iu,
  /(?:^|[^\p{L}])(?:ek|takip|açıklayıcı)\s+(?:bir\s+)?soru(?:dur|sudur|muz)(?![\p{L}])/iu,
];

const OPENERS = "«“„「『‹";
const CLOSERS = "»”」』›";
const END = /[.!?…。？！]/u;
const QUESTION = /[?？]/u;

/** Предложения текста; знаки внутри кавычек («Где вы родились?») — не конец предложения. */
export function sentences(text: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let straight = false;
  let cur = "";
  const chars = [...text];
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i]!;
    cur += c;
    if (OPENERS.includes(c)) depth++;
    else if (CLOSERS.includes(c)) depth = Math.max(0, depth - 1);
    else if (c === '"') straight = !straight;
    else if (END.test(c) && depth === 0 && !straight) {
      // «…».  /  ?»  — хвост из знаков и закрывающих кавычек — часть того же предложения
      while (i + 1 < chars.length && (END.test(chars[i + 1]!) || CLOSERS.includes(chars[i + 1]!))) cur += chars[++i]!;
      if (i + 1 >= chars.length || /\s/u.test(chars[i + 1]!)) {
        out.push(cur.trim());
        cur = "";
      }
    }
  }
  if (cur.trim()) out.push(cur.trim());
  return out.filter(Boolean);
}

/** Предложение — служебное пояснение (и не вопрос)? */
export function isServiceNote(sentence: string): boolean {
  const s = sentence.replace(/\s+/g, " ").trim();
  if (!s) return false;
  // вопрос к рассказчику («Это уточнение — а где вы жили?») не трогаем: в конце знак вопроса
  if (QUESTION.test(s.replace(/[«“„"「『‹][^»”"」』›]*[»”"」』›]/gu, "").slice(-3))) return false;
  return NOTES.some((re) => re.test(s));
}

/** Текст без служебных пояснений; остального не меняет (нет пояснений — та же строка). Всё было пояснением — «». */
export function stripServiceNotes(text: string): string {
  const parts = sentences(text);
  const kept = parts.filter((p) => !isServiceNote(p));
  if (kept.length === parts.length) return text;
  return kept.join(" ").trim();
}
