import {assetUrl} from './assetUrl';
import type {SubjectId} from '../types/curriculum';

export const SUBJECT_COVERS: Record<SubjectId, string> = {
  telugu: assetUrl('/images/covers/telugu.jpg'),
  english: assetUrl('/images/covers/english.jpg'),
  maths: assetUrl('/images/covers/maths.jpg'),
};
