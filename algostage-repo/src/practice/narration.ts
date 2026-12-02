// Turns a real execution trace + a NarrationScript into walkthrough steps in the
// style of the original hand-built walkthroughs (analogy, phase, layman note,
// spoken narration). Pure: used by the UI and by scripts/verify-narration.ts.
import type { NarrationScript } from '../content/types';
import type { StepPhase } from '../engine/types';
import { sanitizeSpokenNarration } from '../engine/skillSpec';
import type { TraceData, TraceStep } from './runner';
import { fmtPlain, isTagged, Snap } from './snapshot';

export interface NarratedStep {
  kind: 'intro' | 'line' | 'outro';
  /** Code line to highlight. */
  line: number;
  /** Index into trace.steps whose locals should be displayed (state after this line ran). */
  stateIndex: number;
  phase: StepPhase;
  say: string;
  spoken: string;
  code?: string;
}

export interface NarrationBuild {
  steps: NarratedStep[];
  /** Problems found while filling placeholders (used by the checker; empty when the script is sound). */
  issues: string[];
  /** Line numbers with a note that never executed on this input. */
  unusedLines: number[];
}

const PLACEHOLDER = /\{(=?)([A-Za-z_][\w]*(?:\.[A-Za-z_]\w*)?)\}/g;

function lookup(locals: Record<string, unknown> | undefined, path: string): { found: boolean; value?: Snap } {
  if (!locals) return { found: false };
  if (path.startsWith('self.')) {
    const self = locals.self as Snap | undefined;
    if (isTagged(self) && self.__t === 'obj') {
      const attr = self.attrs.find(([k]) => k === path.slice(5));
      if (attr) return { found: true, value: attr[1] };
    }
    return { found: false };
  }
  if (path in locals) return { found: true, value: locals[path] as Snap };
  return { found: false };
}

function sameFrame(a: TraceStep, b: TraceStep) {
  return a.depth === b.depth && a.func === b.func;
}

/** The next step that belongs to the same function call (skipping deeper calls), if any. */
function nextInFrame(steps: TraceStep[], i: number): number | null {
  const s = steps[i];
  for (let j = i + 1; j < steps.length; j++) {
    const t = steps[j];
    if (t.depth < s.depth) return null;
    if (t.depth === s.depth) return sameFrame(s, t) && t.event !== 'call' ? j : null;
  }
  return null;
}

export function buildNarration(script: NarrationScript, trace: TraceData): NarrationBuild {
  const steps = trace.steps;
  const issues: string[] = [];
  const used = new Set<number>();
  const out: NarratedStep[] = [];

  const fill = (
    template: string,
    ctx: { before?: Record<string, unknown>; after?: Record<string, unknown>; ret?: Snap; hasRet?: boolean; depth?: number; result?: Snap },
    where: string
  ) =>
    template.replace(PLACEHOLDER, (m, eq: string, name: string) => {
      if (name === 'result') {
        if (!('result' in ctx)) issues.push(`${where}: {result} is only available in the outro`);
        return fmtPlain(ctx.result);
      }
      if (name === 'ret') {
        if (!ctx.hasRet) {
          issues.push(`${where}: {ret} used on a line that doesn't return`);
          return '?';
        }
        return fmtPlain(ctx.ret);
      }
      if (name === 'depth') return String(ctx.depth ?? 1);
      const r = lookup(eq ? ctx.after : ctx.before, name);
      if (!r.found) {
        issues.push(`${where}: ${m} is not a local variable ${eq ? 'after' : 'before'} this line runs`);
        return '?';
      }
      return fmtPlain(r.value);
    });

  if (steps.length === 0) {
    return { steps: [], issues: ['trace is empty'], unusedLines: Object.keys(script.lines).map(Number) };
  }

  out.push({
    kind: 'intro',
    line: steps[0].line,
    stateIndex: 0,
    phase: 'INIT',
    say: fill(script.intro, { before: steps[0].locals, after: steps[0].locals }, 'intro'),
    spoken: '',
  });

  for (let i = 0; i < steps.length; i++) {
    const s = steps[i];
    if (s.event !== 'line') continue;
    const note = script.lines[s.line];
    if (!note) continue;
    used.add(s.line);
    const j = nextInFrame(steps, i);
    const after = j !== null ? steps[j] : undefined;
    const entered = after?.event === 'line' && after.line === s.line + 1;
    const skipped = note.sayIfSkipped !== undefined && !entered;
    const ctx = {
      before: s.locals,
      after: after?.locals ?? s.locals,
      ret: after?.event === 'return' ? (after.ret as Snap) : undefined,
      hasRet: after?.event === 'return',
      depth: s.depth,
    };
    const where = `line ${s.line}`;
    const say = fill(skipped ? note.sayIfSkipped! : note.say, ctx, where);
    out.push({
      kind: 'line',
      line: s.line,
      stateIndex: j ?? i,
      phase: skipped ? note.phaseIfSkipped ?? note.phase : note.phase,
      say,
      spoken: '',
      code: note.code ? fill(note.code, ctx, `${where} (code)`) : undefined,
    });
  }

  const last = steps.length - 1;
  out.push({
    kind: 'outro',
    line: steps[last].line,
    stateIndex: last,
    phase: 'RETURN',
    say: fill(script.outro, { before: steps[last].locals, after: steps[last].locals, result: trace.result as Snap }, 'outro'),
    spoken: '',
  });

  for (const st of out) st.spoken = sanitizeSpokenNarration(st.say.replace(/`/g, ''));

  const unusedLines = Object.keys(script.lines)
    .map(Number)
    .filter((n) => !used.has(n));
  return { steps: out, issues: Array.from(new Set(issues)), unusedLines };
}
