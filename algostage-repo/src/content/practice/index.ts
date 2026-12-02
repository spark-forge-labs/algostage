import type { PracticeProblem } from '../types';
import { PRACTICE_PART1 } from './part1';
import { PRACTICE_PART2 } from './part2';
import { PRACTICE_PART3 } from './part3';
import { PRACTICE_PART4 } from './part4';
import { PRACTICE_PART5 } from './part5';

export const PRACTICE_PROBLEMS: PracticeProblem[] = [
  ...PRACTICE_PART1,
  ...PRACTICE_PART2,
  ...PRACTICE_PART3,
  ...PRACTICE_PART4,
  ...PRACTICE_PART5,
];

export function getPracticeProblem(id: string): PracticeProblem | undefined {
  return PRACTICE_PROBLEMS.find((p) => p.id === id);
}
