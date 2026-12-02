export type AlgorithmPattern =
  | 'hash_map'
  | 'stack'
  | 'sliding_window'
  | 'two_pointers'
  | 'binary_search'
  | 'linked_list'
  | 'tree_traversal'
  | 'dynamic_programming';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type StepPhase =
  | 'INIT'
  | 'SCAN'
  | 'CALC'
  | 'LOOKUP'
  | 'MISS'
  | 'STORE'
  | 'HIT'
  | 'PUSH'
  | 'POP'
  | 'EXPAND'
  | 'SHRINK'
  | 'SPLIT'
  | 'LINK'
  | 'VISIT'
  | 'RETURN';

export type AnchorPort = 'top' | 'bottom' | 'left' | 'right' | 'center';

export interface DataFlowEdge {
  from: string;
  to: string;
  fromPort?: AnchorPort;
  toPort?: AnchorPort;
  color: string;
  label: string;
}

export type ItemVisualState =
  | 'default'
  | 'active'
  | 'highlight'
  | 'matched'
  | 'eliminated'
  | 'visited'
  | 'window';

export interface VisualItem {
  id: string;
  index: number;
  value: string;
  label?: string;
  barHeight?: number;
  state: ItemVisualState;
}

export interface VisualPointer {
  name: string;
  targetIndex: number;
  color: string;
}

export interface SecondaryEntry {
  key: string;
  value: string;
  state?: 'default' | 'active' | 'highlight' | 'matched' | 'new' | 'popped';
}

export interface SecondaryStructureState {
  id: string;
  title: string;
  subtitle?: string;
  kind: 'map' | 'stack' | 'queue' | 'stats' | 'dp_table' | 'result';
  entries: SecondaryEntry[];
}

export interface WorkbenchState {
  id: string;
  title: string;
  expression: string;
  result: string;
  verdict?: string;
  status: 'neutral' | 'checking' | 'miss' | 'hit';
}

export interface WindowRangeState {
  left: number;
  right: number;
  label?: string;
  bestLabel?: string;
}

export interface TreeNodeVisual {
  id: string;
  value: string;
  x: number;
  y: number;
  leftId?: string;
  rightId?: string;
  state: 'default' | 'active' | 'queued' | 'visited';
}

export interface LinkedEdgeVisual {
  fromIndex: number;
  toIndex: number;
  reversed?: boolean;
  active?: boolean;
}

export interface DpDependencyVisual {
  fromIndex: number;
  toIndex: number;
  label?: string;
}

export interface VisualState {
  stageLabel?: string;
  items?: VisualItem[];
  pointers?: VisualPointer[];
  workbench?: WorkbenchState;
  secondary?: SecondaryStructureState;
  windowRange?: WindowRangeState;
  treeNodes?: TreeNodeVisual[];
  linkedEdges?: LinkedEdgeVisual[];
  dpDependencies?: DpDependencyVisual[];
  outputBanner?: string;
}

export interface ExecutionStepInit {
  id: number;
  phase: StepPhase;
  activeLine: number;
  isSuccess?: boolean;
  laymanNote: string;
  spokenNarration: string;
  flowDetail: string;
  visualState: VisualState;
  variables: Record<string, string>;
  activeEdges?: DataFlowEdge[];
}

/**
 * LAYER 1: Immutable Step Value Object
 */
export class ExecutionStep {
  readonly id: number;
  readonly phase: StepPhase;
  readonly activeLine: number;
  readonly isSuccess: boolean;
  readonly laymanNote: string;
  readonly spokenNarration: string;
  readonly flowDetail: string;
  readonly visualState: VisualState;
  readonly variables: Record<string, string>;
  readonly activeEdges: readonly DataFlowEdge[];

  constructor(init: ExecutionStepInit) {
    this.id = init.id;
    this.phase = init.phase;
    this.activeLine = init.activeLine;
    this.isSuccess = Boolean(init.isSuccess);
    this.laymanNote = init.laymanNote;
    this.spokenNarration = init.spokenNarration;
    this.flowDetail = init.flowDetail;
    this.visualState = init.visualState;
    this.variables = Object.freeze({ ...init.variables });
    this.activeEdges = Object.freeze([...(init.activeEdges ?? [])]);
    Object.freeze(this);
  }
}

export interface AlgorithmProblemInit {
  id: string;
  number: number;
  title: string;
  difficulty: Difficulty;
  pattern: AlgorithmPattern;
  timeComplexity: string;
  spaceComplexity: string;
  inputSummary: string;
  goalSummary: string;
  analogyTitle: string;
  analogyText: string;
  codeLines: string[];
  steps: ExecutionStepInit[];
  isGenerated?: boolean;
}

export interface VariableChange {
  name: string;
  value: string;
  previousValue?: string;
  changed: boolean;
}

/**
 * LAYER 1: Algorithm Problem Aggregate
 */
export class AlgorithmProblem {
  readonly id: string;
  readonly number: number;
  readonly title: string;
  readonly difficulty: Difficulty;
  readonly pattern: AlgorithmPattern;
  readonly timeComplexity: string;
  readonly spaceComplexity: string;
  readonly inputSummary: string;
  readonly goalSummary: string;
  readonly analogyTitle: string;
  readonly analogyText: string;
  readonly codeLines: readonly string[];
  readonly steps: readonly ExecutionStep[];
  readonly isGenerated: boolean;

  constructor(init: AlgorithmProblemInit) {
    this.id = init.id;
    this.number = init.number;
    this.title = init.title;
    this.difficulty = init.difficulty;
    this.pattern = init.pattern;
    this.timeComplexity = init.timeComplexity;
    this.spaceComplexity = init.spaceComplexity;
    this.inputSummary = init.inputSummary;
    this.goalSummary = init.goalSummary;
    this.analogyTitle = init.analogyTitle;
    this.analogyText = init.analogyText;
    this.codeLines = Object.freeze([...init.codeLines]);
    this.steps = Object.freeze(
      init.steps.map((step) =>
        step instanceof ExecutionStep ? step : new ExecutionStep(step)
      )
    );
    this.isGenerated = Boolean(init.isGenerated);
  }

  get totalSteps(): number {
    return this.steps.length;
  }

  getStep(index: number): ExecutionStep {
    if (this.steps.length === 0) {
      throw new Error(`AlgorithmProblem "${this.title}" has no steps.`);
    }
    const clamped = Math.max(0, Math.min(index, this.steps.length - 1));
    return this.steps[clamped];
  }

  getVariableChanges(index: number): VariableChange[] {
    const current = this.getStep(index);
    const previous = index > 0 ? this.getStep(index - 1) : null;
    return Object.entries(current.variables).map(([name, value]) => {
      const prevVal = previous?.variables[name];
      const changed = previous !== null && prevVal !== value;
      return {
        name,
        value,
        previousValue: prevVal,
        changed,
      };
    });
  }

  toJSON(): AlgorithmProblemInit {
    return {
      id: this.id,
      number: this.number,
      title: this.title,
      difficulty: this.difficulty,
      pattern: this.pattern,
      timeComplexity: this.timeComplexity,
      spaceComplexity: this.spaceComplexity,
      inputSummary: this.inputSummary,
      goalSummary: this.goalSummary,
      analogyTitle: this.analogyTitle,
      analogyText: this.analogyText,
      codeLines: [...this.codeLines],
      isGenerated: this.isGenerated,
      steps: this.steps.map((s) => ({
        id: s.id,
        phase: s.phase,
        activeLine: s.activeLine,
        isSuccess: s.isSuccess,
        laymanNote: s.laymanNote,
        spokenNarration: s.spokenNarration,
        flowDetail: s.flowDetail,
        visualState: s.visualState,
        variables: { ...s.variables },
        activeEdges: [...s.activeEdges],
      })),
    };
  }

  static fromJSON(raw: AlgorithmProblemInit): AlgorithmProblem {
    return new AlgorithmProblem(raw);
  }
}
