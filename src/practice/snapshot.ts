// Shared helpers for the JSON value snapshots produced by the Python tracer
// (`_snap` in src/practice/harness.ts). Pure functions: used by the UI and by
// the offline narration checker.
import type { PracticeProblem } from '../content/types';

export type Snap =
  | null
  | boolean
  | number
  | string
  | { __t: 'list'; kind: string; items: Snap[]; len: number }
  | { __t: 'set'; items: Snap[]; len: number }
  | { __t: 'dict'; items: [Snap, Snap][]; len: number }
  | { __t: 'list_node'; items: Snap[]; cycle: boolean }
  | { __t: 'tree'; items: Snap[] }
  | { __t: 'obj'; cls: string; attrs: [string, Snap][] }
  | { __t: 'ref' | 'num'; repr: string };

export type Tagged = Exclude<Snap, null | boolean | number | string>;

export const isTagged = (v: unknown): v is Tagged => typeof v === 'object' && v !== null && '__t' in (v as object);
export const isPrim = (v: unknown): v is null | boolean | number | string => !isTagged(v);
export const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Python-flavoured display of a snapshot value. */
export function fmt(v: Snap | undefined, max = 80): string {
  let out: string;
  if (v === undefined) out = '';
  else if (v === null) out = 'None';
  else if (typeof v === 'boolean') out = v ? 'True' : 'False';
  else if (typeof v === 'string') out = JSON.stringify(v);
  else if (typeof v === 'number') out = String(v);
  else if (Array.isArray(v)) out = '[' + (v as Snap[]).map((x) => fmt(x, 30)).join(', ') + ']';
  else if (!isTagged(v)) out = JSON.stringify(v);
  else {
    switch (v.__t) {
      case 'list':
        out = (v.kind === 'tuple' ? '(' : '[') + v.items.map((x) => fmt(x, 30)).join(', ') + (v.len > v.items.length ? ', …' : '') + (v.kind === 'tuple' ? ')' : ']');
        if (v.kind === 'deque') out = `deque(${out})`;
        break;
      case 'set':
        out = v.len === 0 ? 'set()' : '{' + v.items.map((x) => fmt(x, 30)).join(', ') + '}';
        break;
      case 'dict':
        out = '{' + v.items.map(([k, x]) => `${fmt(k, 20)}: ${fmt(x, 30)}`).join(', ') + '}';
        break;
      case 'list_node':
        out = v.items.length ? v.items.map((x) => fmt(x, 10)).join(' → ') + (v.cycle ? ' ↺' : '') : 'None';
        break;
      case 'tree':
        out = v.items.length ? `tree rooted at ${fmt(v.items[0], 10)}` : 'None';
        break;
      case 'obj':
        out = `${v.cls}(…)`;
        break;
      default:
        out = 'repr' in v && typeof v.repr === 'string' ? v.repr : JSON.stringify(v);
    }
  }
  return out.length > max ? out.slice(0, max - 1) + '…' : out;
}

/** Friendlier wording for narration text: strings without quotes, empty containers in words. */
export function fmtPlain(v: Snap | undefined): string {
  if (typeof v === 'string') return v;
  if (v === null) return 'nothing';
  if (typeof v === 'boolean') return v ? 'true' : 'false';
  if (isTagged(v)) {
    if ((v.__t === 'list' || v.__t === 'set' || v.__t === 'dict') && v.len === 0) return v.__t === 'dict' ? 'empty' : 'empty';
    if (v.__t === 'list' && v.items.every(isPrim)) return '[' + v.items.map((x) => fmt(x, 20)).join(', ') + ']';
  }
  return fmt(v, 60);
}

/** Default to the richest visible example that still replays in a sensible number of steps. */
export function pickTraceTest(problem: PracticeProblem): number {
  const visible = problem.tests.map((t, i) => ({ t, i })).filter(({ t }) => !t.hidden);
  const scored = visible
    .map(({ t, i }) => ({ i, size: JSON.stringify(t.args).length }))
    .filter((x) => x.size <= 160)
    .sort((a, b) => b.size - a.size);
  return scored[0]?.i ?? visible[0]?.i ?? 0;
}
