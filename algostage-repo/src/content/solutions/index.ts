import type { LanguageSolutions } from '../types';
import { SOLUTIONS_PART1 } from './part1';
import { SOLUTIONS_PART2 } from './part2';
import { SOLUTIONS_PART3 } from './part3';
import { SOLUTIONS_PART4 } from './part4';
import { SOLUTIONS_PART5 } from './part5';

/** Keyed by practice problem id. */
export const LANGUAGE_SOLUTIONS: Record<string, LanguageSolutions> = {
  ...SOLUTIONS_PART1,
  ...SOLUTIONS_PART2,
  ...SOLUTIONS_PART3,
  ...SOLUTIONS_PART4,
  ...SOLUTIONS_PART5,
};
