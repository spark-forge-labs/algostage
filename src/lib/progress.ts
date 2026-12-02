import { useSyncExternalStore } from 'react';

/**
 * Learner progress, stored in this browser only (no account needed).
 * Everything goes through this module so it can be swapped for a backend later.
 */
export interface ProgressState {
  version: 1;
  solved: Record<string, { at: number }>;
  /** Ticked off on the sheet (e.g. solved directly on LeetCode). */
  marked: Record<string, { at: number }>;
  /** Starred for revision. */
  starred: Record<string, true>;
  drafts: Record<string, string>;
  nodesDone: Record<string, { at: number }>;
  quizScores: Record<string, { correct: number; total: number; at: number }>;
  lastVisited?: { path: string; label: string; at: number };
}

const KEY = 'algostage_progress_v1';
const EMPTY: ProgressState = { version: 1, solved: {}, marked: {}, starred: {}, drafts: {}, nodesDone: {}, quizScores: {} };

function load(): ProgressState {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      ...EMPTY,
      ...parsed,
      solved: parsed.solved ?? {},
      marked: parsed.marked ?? {},
      starred: parsed.starred ?? {},
      drafts: parsed.drafts ?? {},
      nodesDone: parsed.nodesDone ?? {},
      quizScores: parsed.quizScores ?? {},
      version: 1,
    };
  } catch {
    return EMPTY;
  }
}

let state: ProgressState = typeof window === 'undefined' ? EMPTY : load();
const listeners = new Set<() => void>();
let saveTimer: ReturnType<typeof setTimeout> | null = null;

function commit(next: ProgressState) {
  state = next;
  listeners.forEach((fn) => fn());
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      // Storage full or blocked (private mode): progress lives for this tab only.
    }
  }, 150);
}

export function useProgress(): ProgressState {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
    () => state
  );
}

export const nodeKey = (roadmapId: string, nodeId: string) => `${roadmapId}:${nodeId}`;

export const progress = {
  get: () => state,
  markSolved(problemId: string) {
    if (state.solved[problemId]) return;
    commit({ ...state, solved: { ...state.solved, [problemId]: { at: Date.now() } } });
  },
  setMarked(problemId: string, done: boolean) {
    const marked = { ...state.marked };
    if (done) marked[problemId] = { at: Date.now() };
    else delete marked[problemId];
    commit({ ...state, marked });
  },
  toggleStar(problemId: string) {
    const starred = { ...state.starred };
    if (starred[problemId]) delete starred[problemId];
    else starred[problemId] = true;
    commit({ ...state, starred });
  },
  saveDraft(problemId: string, code: string) {
    commit({ ...state, drafts: { ...state.drafts, [problemId]: code } });
  },
  clearDraft(problemId: string) {
    const drafts = { ...state.drafts };
    delete drafts[problemId];
    commit({ ...state, drafts });
  },
  setNodeDone(key: string, done: boolean) {
    const nodesDone = { ...state.nodesDone };
    if (done) nodesDone[key] = { at: Date.now() };
    else delete nodesDone[key];
    commit({ ...state, nodesDone });
  },
  recordQuiz(key: string, correct: number, total: number) {
    commit({ ...state, quizScores: { ...state.quizScores, [key]: { correct, total, at: Date.now() } } });
  },
  setLastVisited(path: string, label: string) {
    if (state.lastVisited?.path === path) return;
    commit({ ...state, lastVisited: { path, label, at: Date.now() } });
  },
  resetAll() {
    commit(EMPTY);
  },
};

/** Done = passed every test in Practice, or ticked off on the sheet. */
export const isProblemDone = (s: ProgressState, id: string) => Boolean(s.solved[id] || s.marked[id]);

/** Quiz passes at 75% or better. */
export const QUIZ_PASS_RATIO = 0.75;
