// Content model for Practice problems and Roadmaps.
// All problem statements, hints and roadmap text are original writing.
// We link out to LeetCode / external resources; we never copy their text.

import type { AlgorithmPattern, Difficulty } from '../engine/types';

/** How a test value is converted between JSON and Python before/after calling the user's function. */
export type ValueKind =
  | 'plain'
  | 'list_node' // [1,2,3] <-> ListNode chain
  | 'tree_node' // level-order array with nulls <-> TreeNode
  | 'tree_node_ref' // (param only) a value; passed as the node with that val in the preceding tree_node arg
  | 'cyclic_list' // (param only) {"values": [...], "pos": p}; tail links to index p, -1 = no cycle
  | 'list_node_array' // (param only) [[1,4],[2,3]] -> [ListNode, ListNode]
  | 'graph' // adjacency list, nodes 1..n <-> Node(val, neighbors); return value must be a deep copy
  | 'node_val'; // (return only) a node -> its .val

/** How the user's return value is compared to the expected value. */
export type CompareMode =
  | 'exact' // == after JSON round-trip
  | 'unordered' // compare as multisets (order of top-level list ignored)
  | 'nested_unordered' // each inner list sorted, then outer list sorted (e.g. subsets, 3sum, group anagrams)
  | 'float'; // abs diff <= 1e-5

export interface PracticeTest {
  /** Positional arguments, JSON values. Linked lists / trees use LeetCode-style arrays (trees: level order with null). */
  args: unknown[];
  expected: unknown;
  /** Hidden tests are run on Submit but their values are not shown. */
  hidden?: boolean;
}

export interface PracticeProblem {
  /** Stable slug, e.g. "two-sum". Must be one of PRACTICE_PROBLEM_IDS. */
  id: string;
  title: string;
  difficulty: Difficulty;
  /** Roadmap topic this belongs to, e.g. "Arrays & Hashing". */
  topic: string;
  /** Closest visualizer pattern (for colour/labels). */
  pattern: AlgorithmPattern;
  /** Original problem statement in Markdown-lite (paragraphs separated by blank lines, `code` allowed). */
  statement: string;
  /** 1-3 worked examples shown to the user. */
  examples: { input: string; output: string; explanation?: string }[];
  constraints: string[];
  /**
   * "function" (default): the user implements a top-level function named functionName.
   * "design": the user implements a class named functionName; each test is LeetCode's
   * design format: args = [operations, arguments], expected = outputs (null for the
   * constructor and void methods), e.g. args [["MinStack","push","getMin"], [[],[3],[]]], expected [null,null,3].
   */
  mode?: 'function' | 'design';
  /** Python function name (snake_case), or class name for mode "design". */
  functionName: string;
  /** Full starter code including the def line and a `pass` body. */
  starterCode: string;
  paramKinds?: ValueKind[];
  returnKind?: ValueKind;
  compare?: CompareMode;
  tests: PracticeTest[];
  /** Progressive hints, gentle first. */
  hints: string[];
  /** Reference solution in Python (shown after solving or on "Reveal"). Must pass every test. */
  solution: string;
  /** Short original explanation of the approach. */
  approach: string;
  timeComplexity: string;
  spaceComplexity: string;
  /** Link to the original problem on LeetCode, if one exists. */
  leetcodeUrl?: string;
  /** Id of an animated AlgoStage walkthrough (CANONICAL_PROBLEMS), if one exists. */
  visualProblemId?: string;
}

export type RoadmapNodeKind = 'concept' | 'practice' | 'project' | 'quiz';

export interface RoadmapResource {
  title: string;
  url: string;
  /** e.g. "Docs", "Video", "Course", "Article", "Book" */
  type: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  /** Index into options. */
  answer: number;
  explanation: string;
}

export interface RoadmapNode {
  /** Unique within the roadmap, kebab-case. */
  id: string;
  title: string;
  kind: RoadmapNodeKind;
  /** 2-4 sentence original explainer of what to learn and why it matters. */
  summary: string;
  /** Bullet points of what you should be able to do when done. */
  outcomes: string[];
  estimatedHours: number;
  resources: RoadmapResource[];
  /** For kind "practice": ids from PRACTICE_PROBLEM_IDS. */
  practiceIds?: string[];
  /** Optional animated walkthrough id from CANONICAL_PROBLEMS. */
  visualProblemId?: string;
  /** For kind "quiz" (or as a checkpoint on any node): 3-5 questions. */
  quiz?: QuizQuestion[];
  /** For kind "project": a concrete brief with acceptance criteria. */
  projectBrief?: { goal: string; requirements: string[]; stretch?: string[] };
}

export interface RoadmapStage {
  id: string;
  title: string;
  description: string;
  nodes: RoadmapNode[];
}

export interface Roadmap {
  id: 'dsa' | 'ai-ml' | 'web-dev';
  title: string;
  tagline: string;
  /** Who it is for and what you will be able to do at the end. */
  description: string;
  estimatedWeeks: number;
  stages: RoadmapStage[];
}

/** Animated walkthroughs that exist today (CANONICAL_PROBLEMS ids). */
export const VISUAL_PROBLEM_IDS = [
  'lc-1-two-sum',
  'lc-20-valid-parentheses',
  'lc-3-longest-substring',
  'lc-11-container-water',
  'lc-704-binary-search',
  'lc-206-reverse-linked-list',
  'lc-102-level-order',
  'lc-70-climbing-stairs',
] as const;

/**
 * The fixed practice set. Content authors and the roadmap must use exactly these ids.
 * Grouped by roadmap topic.
 */
export const PRACTICE_TOPICS: { topic: string; ids: string[] }[] = [
  {
    topic: 'Arrays & Hashing',
    ids: ['two-sum', 'contains-duplicate', 'valid-anagram', 'group-anagrams', 'top-k-frequent', 'product-except-self', 'longest-consecutive', 'subarray-sum-equals-k'],
  },
  { topic: 'Two Pointers', ids: ['valid-palindrome', 'two-sum-sorted', 'three-sum', 'container-most-water'] },
  { topic: 'Sliding Window', ids: ['best-time-stock', 'longest-substring-no-repeat', 'longest-repeating-replacement', 'min-window-substring'] },
  { topic: 'Stack', ids: ['valid-parentheses', 'daily-temperatures', 'eval-rpn', 'largest-rectangle-histogram', 'min-stack', 'queue-using-stacks'] },
  { topic: 'Binary Search', ids: ['binary-search', 'search-rotated-array', 'find-min-rotated', 'koko-bananas', 'search-2d-matrix', 'first-last-position'] },
  { topic: 'Linked List', ids: ['reverse-linked-list', 'merge-two-sorted-lists', 'remove-nth-from-end', 'reorder-list', 'linked-list-cycle', 'middle-of-linked-list'] },
  { topic: 'Trees', ids: ['invert-tree', 'max-depth', 'same-tree', 'level-order', 'validate-bst', 'kth-smallest-bst', 'lca-bst', 'diameter-binary-tree', 'implement-trie', 'word-search-ii'] },
  { topic: 'Heap / Priority Queue', ids: ['kth-largest-element', 'last-stone-weight', 'k-closest-points', 'merge-k-sorted-lists', 'find-median-data-stream', 'task-scheduler'] },
  { topic: 'Backtracking', ids: ['subsets', 'permutations', 'combination-sum'] },
  { topic: 'Graphs', ids: ['number-of-islands', 'course-schedule', 'rotting-oranges', 'clone-graph', 'pacific-atlantic', 'network-delay-time', 'redundant-connection', 'word-ladder'] },
  { topic: '1-D Dynamic Programming', ids: ['climbing-stairs', 'house-robber', 'coin-change', 'longest-increasing-subsequence', 'word-break', 'longest-palindromic-substring'] },
  { topic: '2-D Dynamic Programming', ids: ['unique-paths', 'longest-common-subsequence'] },
  { topic: 'Greedy, Sorting & Intervals', ids: ['maximum-subarray', 'jump-game', 'merge-intervals', 'sort-an-array', 'insert-interval', 'meeting-rooms-ii', 'largest-number'] },
  { topic: 'Bit Manipulation', ids: ['single-number', 'number-of-1-bits', 'counting-bits', 'reverse-bits', 'missing-number', 'sum-of-two-integers'] },
];

export const PRACTICE_PROBLEM_IDS: string[] = PRACTICE_TOPICS.flatMap((t) => t.ids);

/**
 * LeetCode-submittable reference solutions (class Solution with LeetCode's method
 * names and signatures), shown on the LeetCode lookup page. Every one is compiled
 * and run against the problem's tests before it ships.
 */
export interface LanguageSolutions {
  /** The LeetCode problem number, e.g. 1 for Two Sum. */
  leetcodeNumber: number;
  python: string;
  cpp: string;
  java: string;
}

/**
 * Narration for a problem's visual walkthrough, in the style of the original
 * hand-built walkthroughs: an everyday analogy plus a plain-English note per
 * important line of the Python reference solution (`PracticeProblem.solution`).
 *
 * The notes are attached to the REAL execution trace, so the values quoted in
 * them are always correct. Placeholders inside `say` / `sayIfSkipped` / `code`:
 *   {name}    value of local `name` BEFORE the line runs
 *   {=name}   value of local `name` AFTER the line runs
 *   {self.x}  attribute of `self` (design problems), before; {=self.x} after
 *   {ret}     value returned (only on `return` lines)
 *   {result}  final answer (only in `outro`)
 *   {depth}   recursion depth (1 = top-level call)
 */
export interface LineNote {
  /** Colours the step badge, like the original walkthroughs. */
  phase: import('../engine/types').StepPhase;
  /** Plain-English, layman explanation of what this line does right now. */
  say: string;
  /**
   * For `if` / `while` / `for` lines: what to say when the body is NOT entered
   * (condition false / loop finished). Without it, `say` is used either way.
   */
  sayIfSkipped?: string;
  phaseIfSkipped?: import('../engine/types').StepPhase;
  /** Optional short technical note shown under the explanation, e.g. "need = target - num = {=need}". */
  code?: string;
}

export interface NarrationScript {
  /** Everyday metaphor title, e.g. "Coat-Check Notebook". */
  analogyTitle: string;
  /** 2-4 sentences mapping the metaphor onto the data structures. */
  analogyText: string;
  /** Everyday names shown next to variables in the visual, e.g. { seen: 'coat-check notebook' }. */
  labels?: Record<string, string>;
  /** Index into the problem's `tests` used as the default walkthrough input (a visible test). */
  inputTest?: number;
  /** Spoken first: what we're about to do on this input. */
  intro: string;
  /** Notes keyed by 1-based line number in the Python reference solution. Lines without a note are skipped. */
  lines: Record<number, LineNote>;
  /** Spoken last. May use {result}. */
  outro: string;
}
