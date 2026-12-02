import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { keymap } from '@codemirror/view';
import { Prec } from '@codemirror/state';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Eye,
  Lightbulb,
  Loader2,
  Play,
  PlayCircle,
  RotateCcw,
  Send,
  Footprints,
  XCircle,
} from 'lucide-react';
import type { PracticeProblem, PracticeTest } from '../content/types';
import { PRACTICE_PROBLEM_IDS } from '../content/types';
import { getPracticeProblem } from '../content/practice';
import { pythonRunner, RunOutcome, RuntimeStatus } from '../practice/runner';
import { progress, useProgress } from '../lib/progress';
import { href } from '../lib/router';
import { DifficultyBadge, EmptyState, RichText } from '../components/ui';
import { TracePanel } from '../components/TraceVisualizer';
import { SpeakButton } from '../components/SpeakButton';
import { leetcodeNumberFor } from '../content/lookup';

type LeftTab = 'problem' | 'hints' | 'solution';

function paramNames(problem: PracticeProblem): string[] {
  if (problem.mode === 'design') return ['operations', 'arguments'];
  const m = problem.starterCode.match(new RegExp(`def\\s+${problem.functionName}\\s*\\(([^)]*)\\)`));
  if (!m) return [];
  return m[1]
    .split(',')
    .map((s) => s.split(':')[0].split('=')[0].trim())
    .filter((s) => s && s !== 'self');
}

function fmt(v: unknown): string {
  try {
    return JSON.stringify(v);
  } catch {
    return String(v);
  }
}

function useRuntimeStatus(): RuntimeStatus {
  const [status, setStatus] = useState<RuntimeStatus>(pythonRunner.status);
  useEffect(() => pythonRunner.onStatus(setStatus), []);
  return status;
}

export function PracticeWorkspacePage({ problemId }: { problemId: string }) {
  const problem = getPracticeProblem(problemId);
  if (!problem) {
    return (
      <EmptyState title="Problem not found">
        <a className="text-blue-700 font-semibold hover:underline" href={href('/practice')}>
          Back to all practice problems
        </a>
      </EmptyState>
    );
  }
  // Remount per problem so editor state and results reset cleanly.
  return <Workspace key={problem.id} problem={problem} />;
}

function Workspace({ problem }: { problem: PracticeProblem }) {
  const state = useProgress();
  const solved = Boolean(state.solved[problem.id]);
  const [code, setCode] = useState<string>(() => progress.get().drafts[problem.id] ?? problem.starterCode);
  const [tab, setTab] = useState<LeftTab>('problem');
  const [hintsShown, setHintsShown] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [running, setRunning] = useState<'run' | 'submit' | null>(null);
  const [showTrace, setShowTrace] = useState(false);
  const [traceCode, setTraceCode] = useState('');
  const [outcome, setOutcome] = useState<{ id: number; mode: 'run' | 'submit'; result: RunOutcome } | null>(null);
  const runtime = useRuntimeStatus();
  const names = useMemo(() => paramNames(problem), [problem]);

  const idx = PRACTICE_PROBLEM_IDS.indexOf(problem.id);
  const prevId = idx > 0 ? PRACTICE_PROBLEM_IDS[idx - 1] : null;
  const nextId = idx >= 0 && idx < PRACTICE_PROBLEM_IDS.length - 1 ? PRACTICE_PROBLEM_IDS[idx + 1] : null;

  useEffect(() => {
    void pythonRunner.warmUp().catch(() => undefined);
    progress.setLastVisited(`/practice/${problem.id}`, `Practice: ${problem.title}`);
  }, [problem.id, problem.title]);

  // Debounced draft save.
  const draftTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onChange = useCallback(
    (value: string) => {
      setCode(value);
      if (draftTimer.current) clearTimeout(draftTimer.current);
      draftTimer.current = setTimeout(() => progress.saveDraft(problem.id, value), 600);
    },
    [problem.id]
  );
  useEffect(() => () => {
    if (draftTimer.current) clearTimeout(draftTimer.current);
  }, []);

  const visibleTests = useMemo(() => problem.tests.filter((t) => !t.hidden), [problem.tests]);

  const execute = useCallback(
    async (mode: 'run' | 'submit') => {
      if (running) return;
      setRunning(mode);
      const tests: PracticeTest[] = mode === 'run' ? visibleTests : problem.tests;
      const result = await pythonRunner.run(problem, code, tests);
      setOutcome({ id: Date.now(), mode, result });
      setRunning(null);
      if (mode === 'submit' && result.kind === 'results' && result.results.every((r) => r.ok)) {
        progress.markSolved(problem.id);
      }
    },
    [running, visibleTests, problem, code]
  );

  // Ctrl/Cmd+Enter = Run, Ctrl/Cmd+Shift+Enter = Submit (inside the editor).
  const executeRef = useRef(execute);
  executeRef.current = execute;
  const extensions = useMemo(
    () => [
      python(),
      Prec.highest(
        keymap.of([
          { key: 'Mod-Enter', run: () => (void executeRef.current('run'), true) },
          { key: 'Mod-Shift-Enter', run: () => (void executeRef.current('submit'), true) },
        ])
      ),
    ],
    []
  );

  const allPassed = outcome?.result.kind === 'results' && outcome.result.results.every((r) => r.ok);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <a href={href('/sheet')} className="text-xs font-semibold text-slate-500 hover:text-slate-800 inline-flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" /> DSA Sheet
          </a>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">{problem.title}</h1>
            <DifficultyBadge difficulty={problem.difficulty} />
            <span className="text-xs text-slate-500">{problem.topic}</span>
            {solved && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" /> Solved
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {leetcodeNumberFor(problem.id) && (
            <a
              href={href(`/leetcode/${leetcodeNumberFor(problem.id)}`)}
              className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Explanation &amp; C++/Java
            </a>
          )}
          {problem.visualProblemId && (
            <a
              href={href(`/learn/${problem.visualProblemId}`)}
              className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 text-xs font-semibold text-blue-700 hover:bg-blue-100"
            >
              <PlayCircle className="w-4 h-4" aria-hidden="true" /> Watch it animated
            </a>
          )}
          {prevId && (
            <a href={href(`/practice/${prevId}`)} className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white hover:bg-slate-50" aria-label="Previous problem">
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </a>
          )}
          {nextId && (
            <a href={href(`/practice/${nextId}`)} className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white hover:bg-slate-50" aria-label="Next problem">
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: statement / hints / solution */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div role="tablist" aria-label="Problem details" className="flex border-b border-slate-200 text-sm">
            {(['problem', 'hints', 'solution'] as LeftTab[]).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`px-4 py-2.5 font-semibold capitalize border-b-2 -mb-px transition-colors ${
                  tab === t ? 'border-blue-600 text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="p-5 max-h-[70vh] overflow-y-auto">
            {tab === 'problem' && (
              <div className="space-y-5">
                <SpeakButton text={problem.statement} label="Read it to me" />
                <RichText text={problem.statement} />
                {problem.examples.map((ex, i) => (
                  <div key={i}>
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">Example {i + 1}</h3>
                    <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 font-mono text-xs space-y-1 text-slate-800">
                      <div><span className="text-slate-500">Input: </span>{ex.input}</div>
                      <div><span className="text-slate-500">Output: </span>{ex.output}</div>
                      {ex.explanation && <div className="font-sans text-slate-600 pt-1">{ex.explanation}</div>}
                    </div>
                  </div>
                ))}
                {problem.constraints.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">Constraints</h3>
                    <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
                      {problem.constraints.map((c, i) => (
                        <li key={i}><RichText text={c} className="!space-y-0" /></li>
                      ))}
                    </ul>
                  </div>
                )}
                {problem.leetcodeUrl && (
                  <a
                    href={problem.leetcodeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
                  >
                    Also on LeetCode <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                )}
              </div>
            )}

            {tab === 'hints' && (
              <div className="space-y-3">
                {problem.hints.slice(0, hintsShown).map((h, i) => (
                  <div key={i} className="rounded-lg border border-amber-200 bg-amber-50 p-3">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-semibold text-amber-800">Hint {i + 1}</span>
                      <SpeakButton text={h} />
                    </div>
                    <RichText text={h} />
                  </div>
                ))}
                {hintsShown < problem.hints.length ? (
                  <button
                    type="button"
                    onClick={() => setHintsShown((n) => n + 1)}
                    className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-amber-300 bg-white text-xs font-semibold text-amber-800 hover:bg-amber-50"
                  >
                    <Lightbulb className="w-4 h-4" aria-hidden="true" />
                    {hintsShown === 0 ? 'Show first hint' : 'Show next hint'} ({hintsShown}/{problem.hints.length})
                  </button>
                ) : (
                  <p className="text-xs text-slate-500">That's all the hints. You've got this.</p>
                )}
              </div>
            )}

            {tab === 'solution' &&
              (solved || revealed ? (
                <div className="space-y-4">
                  <div className="flex gap-4 text-xs font-mono text-slate-600">
                    <span>Time: <strong className="text-slate-900">{problem.timeComplexity}</strong></span>
                    <span>Space: <strong className="text-slate-900">{problem.spaceComplexity}</strong></span>
                  </div>
                  <SpeakButton text={problem.approach} label="Explain it to me" />
                  <RichText text={problem.approach} />
                  <pre className="rounded-lg bg-slate-900 text-slate-100 p-4 text-xs font-mono overflow-x-auto leading-relaxed">
                    {problem.solution}
                  </pre>
                  {problem.visualProblemId && (
                    <a href={href(`/learn/${problem.visualProblemId}`)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline">
                      <PlayCircle className="w-4 h-4" aria-hidden="true" /> See this idea animated step by step
                    </a>
                  )}
                </div>
              ) : (
                <div className="text-center py-8 space-y-3">
                  <p className="text-sm text-slate-600">
                    The solution unlocks when you pass every test. Stuck? Try the hints first.
                  </p>
                  <button
                    type="button"
                    onClick={() => setRevealed(true)}
                    className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Eye className="w-4 h-4" aria-hidden="true" /> Reveal anyway
                  </button>
                </div>
              ))}
          </div>
        </div>

        {/* Right: editor + results */}
        <div className="lg:col-span-7 space-y-3">
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-slate-200 bg-slate-50">
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <span className="font-semibold text-slate-800">Python 3</span>
                <RuntimeBadge status={runtime} />
              </div>
              <button
                type="button"
                onClick={() => {
                  if (code === problem.starterCode || window.confirm('Reset your code to the starter template?')) {
                    setCode(problem.starterCode);
                    progress.clearDraft(problem.id);
                    setOutcome(null);
                  }
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" /> Reset
              </button>
            </div>
            <CodeMirror
              value={code}
              height="380px"
              extensions={extensions}
              onChange={onChange}
              basicSetup={{ tabSize: 4, indentOnInput: true }}
              aria-label="Code editor"
              className="text-[13px]"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-t border-slate-200">
              <span className="text-[11px] text-slate-500 hidden sm:inline">
                Ctrl/⌘ + Enter to run · add Shift to submit
              </span>
              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={() => {
                    setTraceCode(code);
                    setShowTrace(true);
                  }}
                  title="Step through your own code line by line"
                  className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 text-sm font-semibold text-blue-700 hover:bg-blue-100"
                >
                  <Footprints className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Visualize</span>
                </button>
                <button
                  type="button"
                  disabled={running !== null}
                  onClick={() => void execute('run')}
                  className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60"
                >
                  {running === 'run' ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <Play className="w-4 h-4" aria-hidden="true" />}
                  Run
                </button>
                <button
                  type="button"
                  disabled={running !== null}
                  onClick={() => void execute('submit')}
                  className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {running === 'submit' ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <Send className="w-4 h-4" aria-hidden="true" />}
                  Submit
                </button>
              </div>
            </div>
          </div>

          {running && runtime === 'loading' && (
            <p className="text-xs text-slate-500">Loading Python in your browser. The first run takes a few seconds.</p>
          )}

          {showTrace && traceCode && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">Your code, step by step</h2>
                <button type="button" onClick={() => setShowTrace(false)} className="text-xs font-semibold text-slate-500 hover:text-slate-800">Close</button>
              </div>
              <TracePanel problem={problem} code={traceCode} />
            </div>
          )}

          {outcome && (
            <ResultsPanel
              key={outcome.id}
              mode={outcome.mode}
              outcome={outcome.result}
              names={names}
              allPassed={Boolean(allPassed)}
              nextId={nextId}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function RuntimeBadge({ status }: { status: RuntimeStatus }) {
  if (status === 'ready') return <span className="inline-flex items-center gap-1 text-emerald-700"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />ready</span>;
  if (status === 'loading') return <span className="inline-flex items-center gap-1 text-amber-700"><Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />loading runtime</span>;
  if (status === 'error') return <span className="text-rose-700">runtime failed to load</span>;
  return null;
}

function ResultsPanel({
  mode,
  outcome,
  names,
  allPassed,
  nextId,
}: {
  mode: 'run' | 'submit';
  outcome: RunOutcome;
  names: string[];
  allPassed: boolean;
  nextId: string | null;
}) {
  const [selected, setSelected] = useState(() =>
    outcome.kind === 'results' ? Math.max(0, outcome.results.findIndex((x) => !x.ok)) : 0
  );

  if (outcome.kind === 'compile-error') {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-rose-800"><XCircle className="w-4 h-4" aria-hidden="true" />Your code didn't run</div>
        <pre className="mt-2 text-xs font-mono text-rose-900 whitespace-pre-wrap">{outcome.message}</pre>
      </div>
    );
  }
  if (outcome.kind === 'timeout') {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
        <div className="font-semibold">Time limit exceeded ({outcome.seconds}s)</div>
        <p className="mt-1">Your code is probably stuck in an infinite loop, or is much slower than needed. Check your loop conditions and pointer updates.</p>
      </div>
    );
  }
  if (outcome.kind === 'runtime-unavailable') {
    return <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">{outcome.message}</div>;
  }

  const { results, tests } = outcome;
  const passed = results.filter((r) => r.ok).length;
  const active = Math.min(selected, results.length - 1);
  const r = results[active];
  const t = tests[active];

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className={`px-4 py-3 flex flex-wrap items-center justify-between gap-2 ${allPassed ? 'bg-emerald-50 border-b border-emerald-200' : 'bg-rose-50 border-b border-rose-200'}`}>
        <div className={`flex items-center gap-2 text-sm font-semibold ${allPassed ? 'text-emerald-800' : 'text-rose-800'}`}>
          {allPassed ? <CheckCircle2 className="w-5 h-5" aria-hidden="true" /> : <XCircle className="w-5 h-5" aria-hidden="true" />}
          {allPassed
            ? mode === 'submit'
              ? `Accepted. All ${results.length} tests passed, including hidden ones.`
              : `All ${results.length} sample tests passed. Now hit Submit.`
            : `${passed}/${results.length} tests passed`}
        </div>
        {allPassed && mode === 'submit' && nextId && (
          <a href={href(`/practice/${nextId}`)} className="h-8 px-3 inline-flex items-center gap-1 rounded-lg bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-700">
            Next problem <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        )}
      </div>

      <div className="px-4 pt-3 flex flex-wrap gap-1.5">
        {results.map((res, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setSelected(i)}
            className={`h-7 px-2.5 rounded-md text-xs font-semibold border inline-flex items-center gap-1 ${
              i === active ? 'ring-2 ring-blue-600/30' : ''
            } ${res.ok ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-rose-200 bg-rose-50 text-rose-800'}`}
          >
            {res.ok ? '✓' : '✗'} {tests[i]?.hidden ? `Hidden ${i + 1}` : `Case ${i + 1}`}
          </button>
        ))}
      </div>

      {r && t && (
        <div className="p-4 space-y-2 font-mono text-xs">
          <div>
            <div className="text-slate-500 font-sans font-semibold mb-1">Input</div>
            <div className="rounded-md bg-slate-50 border border-slate-200 p-2 space-y-0.5 break-all">
              {t.args.map((a, i) => (
                <div key={i}>
                  <span className="text-slate-500">{names[i] ?? `arg${i + 1}`} = </span>
                  {fmt(a)}
                </div>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <div className="text-slate-500 font-sans font-semibold mb-1">Expected</div>
              <div className="rounded-md bg-slate-50 border border-slate-200 p-2 break-all">{fmt(t.expected)}</div>
            </div>
            <div>
              <div className="text-slate-500 font-sans font-semibold mb-1">Your output</div>
              <div className={`rounded-md border p-2 break-all ${r.ok ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'}`}>
                {r.error ? <span className="text-rose-800 whitespace-pre-wrap">{r.error}</span> : fmt(r.actual)}
              </div>
            </div>
          </div>
          {r.stdout && (
            <div>
              <div className="text-slate-500 font-sans font-semibold mb-1">Printed output</div>
              <pre className="rounded-md bg-slate-900 text-slate-100 p-2 whitespace-pre-wrap">{r.stdout}</pre>
            </div>
          )}
          {typeof r.ms === 'number' && <div className="text-slate-400">{r.ms} ms</div>}
        </div>
      )}
    </div>
  );
}
