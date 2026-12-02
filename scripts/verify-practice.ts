// Verifies every practice problem: the reference solution must pass every test,
// and the starter code must NOT pass (it should be a stub).
// Usage: npx tsx scripts/verify-practice.ts [problem-id ...]
import { spawnSync } from 'node:child_process';
import { PY_HARNESS } from '../src/practice/harness.ts';
import { PRACTICE_PROBLEMS } from '../src/content/practice/index.ts';
import { PRACTICE_PROBLEM_IDS } from '../src/content/types.ts';
import type { PracticeProblem } from '../src/content/types.ts';

function runPython(problem: PracticeProblem, code: string): { ok: boolean; detail: string } {
  const script = `${PY_HARNESS}
_ns = dict(globals())
exec(compile(${JSON.stringify(code)}, "<user>", "exec"), _ns)
print("@@RESULT@@" + _algostage_run(_ns, ${JSON.stringify(problem.functionName)}, ${JSON.stringify(
    JSON.stringify(problem.tests)
  )}, ${JSON.stringify(JSON.stringify(problem.paramKinds ?? []))}, ${JSON.stringify(
    problem.returnKind ?? 'plain'
  )}, ${JSON.stringify(problem.compare ?? 'exact')}, ${JSON.stringify(problem.mode ?? 'function')}))
`;
  const proc = spawnSync('python3', ['-I', '-'], { input: script, encoding: 'utf8', timeout: 20000 });
  if (proc.error) return { ok: false, detail: String(proc.error) };
  const line = (proc.stdout || '').split('\n').find((l) => l.startsWith('@@RESULT@@'));
  if (!line) return { ok: false, detail: (proc.stderr || proc.stdout || 'no output').slice(-1500) };
  const results = JSON.parse(line.slice('@@RESULT@@'.length)) as {
    ok: boolean;
    actual?: unknown;
    error?: string;
  }[];
  const failures = results
    .map((r, i) => ({ r, i }))
    .filter(({ r }) => !r.ok)
    .map(
      ({ r, i }) =>
        `  test ${i}: args=${JSON.stringify(problem.tests[i]?.args)} expected=${JSON.stringify(
          problem.tests[i]?.expected
        )} got=${r.error ? `ERROR ${r.error}` : JSON.stringify(r.actual)}`
    );
  return { ok: failures.length === 0, detail: failures.join('\n') };
}

const only = new Set(process.argv.slice(2));
let failed = 0;

const ids = new Set(PRACTICE_PROBLEMS.map((p) => p.id));
const missing = PRACTICE_PROBLEM_IDS.filter((id) => !ids.has(id));
const extra = PRACTICE_PROBLEMS.filter((p) => !PRACTICE_PROBLEM_IDS.includes(p.id)).map((p) => p.id);
if (!only.size) {
  if (missing.length) console.log(`MISSING problems: ${missing.join(', ')}`);
  if (extra.length) console.log(`UNKNOWN ids (not in PRACTICE_PROBLEM_IDS): ${extra.join(', ')}`);
}

for (const p of PRACTICE_PROBLEMS) {
  if (only.size && !only.has(p.id)) continue;
  const problems: string[] = [];
  if (p.tests.length < 5) problems.push(`only ${p.tests.length} tests (need >= 5)`);
  if (!p.tests.some((t) => t.hidden)) problems.push('no hidden tests');
  const header = p.mode === 'design' ? `class ${p.functionName}` : `def ${p.functionName}`;
  if (!p.starterCode.includes(header)) problems.push(`starterCode missing "${header}"`);
  const sol = runPython(p, p.solution);
  if (!sol.ok) problems.push(`solution fails:\n${sol.detail}`);
  const stub = runPython(p, p.starterCode);
  if (stub.ok) problems.push('starter code passes all tests (should be a stub)');
  if (problems.length) {
    failed++;
    console.log(`FAIL ${p.id}: ${problems.join('; ')}`);
  } else {
    console.log(`ok   ${p.id} (${p.tests.length} tests)`);
  }
}

console.log(`\n${PRACTICE_PROBLEMS.length} problems checked, ${failed} failing.`);
process.exit(failed || (!only.size && missing.length) ? 1 : 0);
