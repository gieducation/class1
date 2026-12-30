import {getTextbookLesson} from '../data/textbookIndex';
import type {SubjectId} from '../types/curriculum';
import {assetUrl} from './assetUrl';
import {SUBJECT_COVERS} from './subjectCovers';

/**
 * Real AP SCERT Class 1 textbook cover illustrations mapped by lesson.id.
 * Every path lives under public/ and is resolved through assetUrl() for subpath support.
 */
export const LESSON_COVER_PATHS: Record<string, string> = {
  // Telugu లోగిలి – 1 (Lessons 9–18)
  'te-l09': '/images/textbook/telugu/l09/rhyme_scene.jpg',
  'te-l10': '/images/textbook/telugu/l10/rhyme_scene.jpg',
  'te-l11': '/images/textbook/telugu/l11/rhyme_scene.jpg',
  'te-l12': '/images/textbook/telugu/l12/rhyme_scene.jpg',
  'te-l13': '/images/textbook/telugu/l13/rhyme_scene.jpg',
  'te-l14': '/images/textbook/telugu/l14/rhyme_scene.jpg',
  'te-l15': '/images/textbook/telugu/l15/rhyme_scene.jpg',
  'te-l16': '/images/textbook/telugu/l16/rhyme_scene.jpg',
  'te-l17': '/images/textbook/telugu/l17/rhyme_scene.jpg',
  'te-l18': '/images/textbook/telugu/l18/rhyme_scene.jpg',

  // English – Blossoms – 1 (Units 3.1–6.2)
  'en-u3-1': '/images/textbook/english/u3_1/park_scene.jpg',
  'en-u3-2': '/images/textbook/english/u3_2/kites_scene.jpg',
  'en-u4-1': '/images/textbook/english/u4_1/fruit_shop.jpg',
  'en-u4-2': '/images/textbook/english/u4_2/garden_scene.jpg',
  'en-u5-1': '/images/textbook/english/u5_1/forest_scene.jpg',
  'en-u5-2': '/images/textbook/english/u5_2/birds_scene.jpg',
  'en-u6-1': '/images/textbook/english/u6_1/teddy_days.jpg',
  'en-u6-2': '/images/textbook/english/u6_2/rainy_school.jpg',

  // Maths Magic – 1 / గణితంతో గమ్మత్తు (Units 4–9)
  'ma-u4': '/images/textbook/maths/u4/bus_station.jpg',
  'ma-u5': '/images/textbook/maths/u5/peacock_tens_100.jpg',
  'ma-u6': '/images/textbook/maths/u6/laya_orphanage_scene.jpg',
  'ma-u7': '/images/textbook/maths/u7/sing_measure_art.jpg',
  'ma-u8': '/images/textbook/maths/u8/day_night_activities.jpg',
  'ma-u9': '/images/textbook/maths/u9/shapes_classroom_scene.jpg',
};

export function getLessonCoverUrl(lessonId: string, subject: SubjectId): string {
  const mapped = LESSON_COVER_PATHS[lessonId];
  if (mapped) {
    return assetUrl(mapped);
  }

  const tb = getTextbookLesson(lessonId);
  if (tb?.steps) {
    for (const step of tb.steps) {
      const card = step.card as {image?: string};
      if (card?.image) {
        return assetUrl(card.image);
      }
    }
  }

  return SUBJECT_COVERS[subject];
}
