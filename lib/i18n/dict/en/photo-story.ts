// П0 (30.12), дальше Ф2: рассказ по снимку (docs/v3/PRINT.md §9). Ключи — ps.*. Новые строки — сюда, на шести языках сразу.
// Перевод Claude, без вычитки носителем (#1176).
import type { photoStory as RU } from "../ru/photo-story";

export const photoStory: Record<keyof typeof RU, string> = {
  "ps.ask": "Tell us, what is in this picture?",
  "ps.title": "A story from a picture",
  "ps.link": "Tell a story from a photo",
  "ps.lead": "Choose an old picture and tell us what is in it. The story will become part of a chapter, with the picture beside it.",
  "ps.add": "Add a picture",
  "ps.next": "Add another picture",
  "ps.waiting": "These pictures are waiting for a story",
  "ps.tell": "Tell the story",
  "ps.chapterAsk": "Which chapter is this picture for?",
  "ps.chapterOther": "Another chapter",
  "ps.otherPhoto": "Another picture",
  "ps.alt": "The picture you are talking about",
  "ps.back": "← To the questions",
  "ps.toQuestions": "To the questions",
  "ps.done.title": "Thank you!",
  "ps.done.text": "The story will go into the chapter “{chapter}”, with the picture beside it.",
  "ps.done.slow": "The story is saved. We are still listening to the recording, and there is no need to wait: the picture will take its place in the chapter “{chapter}”.",
  "ps.caption.text": "Your words have become the caption. The picture will be in the chapter “{chapter}”.",
  "ps.more": "Tell us more",
  "ps.none.title": "That is all right",
  "ps.none.text": "The picture will wait. Tell us about it whenever you feel like it.",
  "ps.again": "Tell it now",
  "ps.err.many": "Please tell us about the pictures that are already waiting first, or remove one you do not need.",
};
