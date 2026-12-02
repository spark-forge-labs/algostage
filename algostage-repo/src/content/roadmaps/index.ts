import type { Roadmap } from '../types';
import { DSA_ROADMAP } from './dsa';
import { AI_ML_ROADMAP } from './ai-ml';
import { WEB_DEV_ROADMAP } from './web-dev';

export { DSA_ROADMAP, AI_ML_ROADMAP, WEB_DEV_ROADMAP };

export const ROADMAPS: Roadmap[] = [DSA_ROADMAP, AI_ML_ROADMAP, WEB_DEV_ROADMAP];

export function getRoadmap(id: string): Roadmap | undefined {
  return ROADMAPS.find((r) => r.id === id);
}
