import type { NarrationScript } from '../types';
import { NARRATION_PART1 } from './part1';
import { NARRATION_PART2 } from './part2';
import { NARRATION_PART3 } from './part3';
import { NARRATION_PART4 } from './part4';

/** Keyed by practice problem id. */
export const NARRATIONS: Record<string, NarrationScript> = {
  ...NARRATION_PART1,
  ...NARRATION_PART2,
  ...NARRATION_PART3,
  ...NARRATION_PART4,
};
