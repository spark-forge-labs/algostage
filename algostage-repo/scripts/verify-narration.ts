// Verifies narration scripts against the REAL execution trace of each problem's
// Python reference solution.
// Usage:
//   npx tsx scripts/verify-narration.ts                 # check all
//   npx tsx scripts/verify-narration.ts two-sum 3sum    # check some
//   npx tsx scripts/verify-narration.ts --show two-sum  # print the walkthrough text
import { spawnSync } from 'node:child_process';
import { PY_HARNESS } from '../src/practice/harness.ts';
import { PRACTICE_PROBLEMS } from '../src/content/practice/index.ts';
import { NARRATIONS } from '../src/content/narration/index.ts';
import { buildNarration } from '../src/practice/narration.ts';
import { pickTraceTest } from '../src/practice/snapshot.ts';
import type { TraceData } from '../src/practice/runner.ts';
import type { PracticeProblem } from '../src/content/types.ts';

const MIN_STEPS = 6;
const MAX_STEPS = 45;

function trace(problem: PracticeProblem, args: unknown[]): TraceData | string {
  const script = `${PY_HARNESS}
_ns = dict(globals())
exec(compile(${JSON.stringify(problem.solution)}, "<user>", "exec"), _ns)
print("@@TRACE@@" + _algostage_trace(_ns, ${JSON.stringify(problem.functionName)}, ${JSON.stringify(
    JSON.stringify(args)
  )}, ${JSON.stringify(JSON.stringify(problem.paramKinds ?? []))}, ${JSON.stringify(problem.mode ?? 'function')}))
`;
  const proc = spawnSync('python3', ['-I', '-'], { input: script, encoding: 'utf8', timeout: 20000 });
  const line = (proc.stdout || '').split('\n').find((l) => l.startsWith('@@TRACE@@'));
  if (!line) return (proc.stderr || 'no output').slice(-800);
  return JSON.parse(line.slice('@@TRACE@@'.length)) as TraceData;
}

const argv = process.argv.slice(2);
const show = argv.includes('--show');
const only = new Set(argv.filter((a) => !a.startsWith('--')));
let failed = 0;
let checked = 0;

const missing = PRACTICE_PROBLEMS.filter((p) => !NARRATIONS[p.id]).map((p) => p.id);
if (!only.size && missing.length) console.log(`MISSING narration (${missing.length}): ${missing.join(', ')}`);

for (const p of PRACTICE_PROBLEMS) {
  if (only.size && !only.has(p.id)) continue;
  const script = NARRATIONS[p.id];
  if (!script) continue;
  checked++;
  const problems: string[] = [];
  const warnings: string[] = [];
  const codeLines = p.solution.replace(/\n$/, '').split('\n');

  for (const f of ['analogyTitle', 'analogyText', 'intro', 'outro'] as const) {
    if (!script[f] || !script[f].trim()) problems.push(`${f} is empty`);
  }
  for (const key of Object.keys(script.lines)) {
    const n = Number(key);
    const src = codeLines[n - 1];
    if (src === undefined) problems.push(`line ${n} does not exist (solution has ${codeLines.length} lines)`);
    else if (!src.trim() || src.trim().startsWith('#')) problems.push(`line ${n} is blank or a comment: ${JSON.stringify(src)}`);
    else if (/^\s*(def|class)\s/.test(src)) problems.push(`line ${n} is a def/class line, which never emits a line event: ${src.trim()}`);
  }

  const testIdx = script.inputTest ?? pickTraceTest(p);
  const test = p.tests[testIdx];
  if (!test) problems.push(`inputTest ${testIdx} does not exist`);
  else if (test.hidden) problems.push(`inputTest ${testIdx} is a hidden test; use a visible one`);

  if (test) {
    const t = trace(p, test.args);
    if (typeof t === 'string') {
      problems.push(`trace failed: ${t}`);
    } else {
      if (t.error) problems.push(`solution raised while tracing: ${t.error}`);
      if (t.truncated) problems.push(`trace truncated at ${t.steps.length} steps; pick a smaller inputTest`);
      const built = buildNarration(script, t);
      problems.push(...built.issues);
      const lineSteps = built.steps.filter((s) => s.kind === 'line').length;
      if (lineSteps < MIN_STEPS) problems.push(`only ${lineSteps} narrated steps on this input (need >= ${MIN_STEPS}); narrate more lines`);
      if (lineSteps > MAX_STEPS) problems.push(`${lineSteps} narrated steps on this input (max ${MAX_STEPS}); narrate fewer lines or pick a smaller inputTest`);
      if (built.unusedLines.length) warnings.push(`notes on lines never reached with this input: ${built.unusedLines.join(', ')}`);
      if (show) {
        console.log(`\n=== ${p.id} · ${script.analogyTitle} · input ${JSON.stringify(test.args)}`);
        console.log(`    ${script.analogyText}`);
        built.steps.forEach((s, i) => {
          console.log(`${String(i + 1).padStart(3)}. [${s.phase}] L${s.line}: ${s.say}${s.code ? `   ‹${s.code}›` : ''}`);
        });
      }
    }
  }

  if (problems.length) {
    failed++;
    console.log(`FAIL ${p.id}:\n  - ${problems.join('\n  - ')}`);
  } else {
    console.log(`ok   ${p.id}${warnings.length ? `  (warning: ${warnings.join('; ')})` : ''}`);
  }
}

console.log(`\n${checked} narrations checked, ${failed} failing${!only.size && missing.length ? `, ${missing.length} missing` : ''}.`);
process.exit(failed || (!only.size && missing.length) ? 1 : 0);
