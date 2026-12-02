import { AlgorithmProblem } from './types.ts';
import type {
  AlgorithmPattern,
  AlgorithmProblemInit,
  Difficulty,
  StepPhase,
} from './types.ts';

export interface PatternMappingSpec {
  pattern: AlgorithmPattern;
  label: string;
  metaphor: string;
  nodeClasses: string;
  canonicalExamples: string;
}

export const PATTERN_MATRIX: PatternMappingSpec[] = [
  {
    pattern: 'hash_map',
    label: 'Hash Map / Set',
    metaphor: 'Coat Check / Seen Notebook',
    nodeClasses: 'ArrayStripView + CalculationDeskView + HashMapNotebookView',
    canonicalExamples: 'Two Sum, Contains Duplicate, Group Anagrams',
  },
  {
    pattern: 'stack',
    label: 'Stack / Monotonic Stack',
    metaphor: 'Spring-Loaded Cafeteria Tray Dispenser',
    nodeClasses: 'InputConveyorView + TrayStackView + MatchValidatorView',
    canonicalExamples: 'Valid Parentheses, Daily Temperatures, Min Stack',
  },
  {
    pattern: 'sliding_window',
    label: 'Sliding Window',
    metaphor: 'Expanding Camera Lens / Train Window',
    nodeClasses: 'SequenceTrackView + WindowFrameOverlay + BestScoreBadgeView',
    canonicalExamples: 'Longest Substring Without Repeating, Best Time to Buy/Sell',
  },
  {
    pattern: 'two_pointers',
    label: 'Two Pointers',
    metaphor: 'Left & Right Scouts Walking Inward',
    nodeClasses: 'ArrayTrackView + DualScoutPointers + ComparisonScaleView',
    canonicalExamples: 'Container With Most Water, 3Sum, Valid Palindrome',
  },
  {
    pattern: 'binary_search',
    label: 'Binary Search',
    metaphor: 'Guessing a Page in a Dictionary',
    nodeClasses: 'SortedBookshelfView + MidpointDividerView + EliminatedZoneMask',
    canonicalExamples: 'Binary Search, Search in Rotated Sorted Array',
  },
  {
    pattern: 'linked_list',
    label: 'Linked List',
    metaphor: 'Train Cars Coupled by Hitch Arrows',
    nodeClasses: 'NodeCarriageView + PointerTagBadges (prev, curr, next)',
    canonicalExamples: 'Reverse Linked List, Merge Two Sorted Lists',
  },
  {
    pattern: 'tree_traversal',
    label: 'Tree BFS / DFS',
    metaphor: 'Explorer Team with Walkie-Talkie Queue',
    nodeClasses: 'BinaryTreeCanvasView + FrontierQueueOrStackView',
    canonicalExamples: 'Level Order Traversal, Invert Binary Tree, Max Depth',
  },
  {
    pattern: 'dynamic_programming',
    label: '1D / 2D Dynamic Programming',
    metaphor: 'Stepping Stones with Memoized Best Scores',
    nodeClasses: 'DecisionGridView + DependencyArrowOverlay',
    canonicalExamples: 'Climbing Stairs, House Robber, Coin Change',
  },
];

const VALID_PATTERNS = new Set<AlgorithmPattern>(
  PATTERN_MATRIX.map((p) => p.pattern)
);

const VALID_DIFFICULTIES = new Set<Difficulty>(['Easy', 'Medium', 'Hard']);

const VALID_PHASES = new Set<StepPhase>([
  'INIT',
  'SCAN',
  'CALC',
  'LOOKUP',
  'MISS',
  'STORE',
  'HIT',
  'PUSH',
  'POP',
  'EXPAND',
  'SHRINK',
  'SPLIT',
  'LINK',
  'VISIT',
  'RETURN',
]);

export function getPatternLabel(pattern: AlgorithmPattern): string {
  return PATTERN_MATRIX.find((p) => p.pattern === pattern)?.label ?? pattern;
}

export function getPhaseTone(phase: StepPhase): {
  text: string;
  bg: string;
  border: string;
  hex: string;
} {
  switch (phase) {
    case 'HIT':
    case 'RETURN':
      return {
        text: 'text-emerald-700',
        bg: 'bg-emerald-50',
        border: 'border-emerald-200',
        hex: '#059669',
      };
    case 'MISS':
    case 'POP':
    case 'SHRINK':
      return {
        text: 'text-rose-700',
        bg: 'bg-rose-50',
        border: 'border-rose-200',
        hex: '#DC2626',
      };
    case 'STORE':
    case 'PUSH':
    case 'LINK':
      return {
        text: 'text-teal-700',
        bg: 'bg-teal-50',
        border: 'border-teal-200',
        hex: '#0D9488',
      };
    case 'CALC':
    case 'LOOKUP':
    case 'SPLIT':
      return {
        text: 'text-amber-700',
        bg: 'bg-amber-50',
        border: 'border-amber-200',
        hex: '#D97706',
      };
    default:
      return {
        text: 'text-blue-700',
        bg: 'bg-blue-50',
        border: 'border-blue-200',
        hex: '#2563EB',
      };
  }
}

export function sanitizeSpokenNarration(text: string): string {
  return text
    .replace(/==/g, ' equals ')
    .replace(/!=/g, ' does not equal ')
    .replace(/<=/g, ' is less than or equal to ')
    .replace(/>=/g, ' is greater than or equal to ')
    .replace(/->/g, ' points to ')
    .replace(/\{\}/g, 'empty notebook')
    .replace(/\[\]/g, 'empty list')
    .replace(/\s+/g, ' ')
    .trim();
}

export function validateAndHydrateProblem(raw: unknown): AlgorithmProblem {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Problem payload must be a JSON object.');
  }

  const data = raw as Partial<AlgorithmProblemInit>;

  if (!data.title || typeof data.title !== 'string' || !data.title.trim()) {
    throw new Error('Problem payload is missing a valid title.');
  }
  if (!Array.isArray(data.codeLines) || data.codeLines.length < 2) {
    throw new Error('Problem payload must include at least 2 Python code lines.');
  }
  if (!Array.isArray(data.steps) || data.steps.length < 3) {
    throw new Error('Problem payload must include at least 3 execution steps.');
  }

  const pattern: AlgorithmPattern = VALID_PATTERNS.has(
    data.pattern as AlgorithmPattern
  )
    ? (data.pattern as AlgorithmPattern)
    : 'hash_map';

  const difficulty: Difficulty = VALID_DIFFICULTIES.has(
    data.difficulty as Difficulty
  )
    ? (data.difficulty as Difficulty)
    : 'Medium';

  const maxLine = data.codeLines.length;
  const slug = data.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const number =
    typeof data.number === 'number' && Number.isFinite(data.number) && data.number > 0
      ? Math.round(data.number)
      : 999;

  const steps = data.steps.map((step, idx) => {
    const phase: StepPhase = VALID_PHASES.has(step.phase) ? step.phase : 'SCAN';
    const rawLine =
      typeof step.activeLine === 'number' && Number.isFinite(step.activeLine)
        ? Math.round(step.activeLine)
        : 1;
    const activeLine = Math.max(1, Math.min(maxLine, rawLine));

    const variables: Record<string, string> = {};
    if (step.variables && typeof step.variables === 'object') {
      for (const [k, v] of Object.entries(step.variables)) {
        variables[k] = typeof v === 'string' ? v : JSON.stringify(v);
      }
    }

    return {
      id: idx + 1,
      phase,
      activeLine,
      isSuccess: Boolean(step.isSuccess),
      laymanNote: String(step.laymanNote || 'Advancing to the next step.'),
      spokenNarration: sanitizeSpokenNarration(
        String(step.spokenNarration || step.laymanNote || 'Advancing step.')
      ),
      flowDetail: String(step.flowDetail || `${phase} on line ${activeLine}`),
      visualState: step.visualState ?? {},
      variables,
      activeEdges: Array.isArray(step.activeEdges) ? step.activeEdges : [],
    };
  });

  return new AlgorithmProblem({
    id: data.id && typeof data.id === 'string' ? data.id : `lc-${number}-${slug}`,
    number,
    title: data.title.trim(),
    difficulty,
    pattern,
    timeComplexity: String(data.timeComplexity || 'O(n)'),
    spaceComplexity: String(data.spaceComplexity || 'O(n)'),
    inputSummary: String(data.inputSummary || 'Sample input'),
    goalSummary: String(data.goalSummary || 'Compute optimal output'),
    analogyTitle: String(data.analogyTitle || 'Visual Mental Model'),
    analogyText: String(
      data.analogyText ||
        'Watch how each element moves step by step through the data structure.'
    ),
    codeLines: data.codeLines.map((line) => String(line)),
    steps,
    isGenerated: Boolean(data.isGenerated),
  });
}
