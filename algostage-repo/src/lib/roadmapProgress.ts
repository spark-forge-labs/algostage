import type { Roadmap, RoadmapNode } from '../content/types';
import { isProblemDone, nodeKey, ProgressState, QUIZ_PASS_RATIO } from './progress';

/** Completion rules: practice = every problem done (solved or ticked off); quiz = passed; concept/project = marked done. */
export function isNodeDone(roadmapId: string, node: RoadmapNode, state: ProgressState): boolean {
  const key = nodeKey(roadmapId, node.id);
  if (node.kind === 'practice') {
    const ids = node.practiceIds ?? [];
    return ids.length > 0 && ids.every((id) => isProblemDone(state, id));
  }
  if (node.kind === 'quiz') {
    const score = state.quizScores[key];
    return Boolean(score && score.total > 0 && score.correct / score.total >= QUIZ_PASS_RATIO);
  }
  return Boolean(state.nodesDone[key]);
}

export function roadmapStats(roadmap: Roadmap, state: ProgressState) {
  const nodes = roadmap.stages.flatMap((s) => s.nodes);
  const done = nodes.filter((n) => isNodeDone(roadmap.id, n, state)).length;
  const nextNode = nodes.find((n) => !isNodeDone(roadmap.id, n, state)) ?? null;
  const hours = nodes.reduce((sum, n) => sum + (n.estimatedHours || 0), 0);
  return { total: nodes.length, done, nextNode, hours };
}
