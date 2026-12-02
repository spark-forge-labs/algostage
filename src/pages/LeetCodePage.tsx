import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Code2,
  Cpu,
  ExternalLink,
  Lightbulb,
  Loader2,
  PlayCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { curatedEntries, LookupEntry, lookupByNumber, searchLookup } from '../content/lookup';
import { LANGUAGE_SOLUTIONS } from '../content/solutions';
import { DSA_SHEET } from '../content/sheet';
import { href, navigate } from '../lib/router';
import { isProblemDone, progress, useProgress } from '../lib/progress';
import { CodeTabs } from '../components/CodeTabs';
import { TracePanel } from '../components/TraceVisualizer';
import { NarratedWalkthrough } from '../components/NarratedWalkthrough';
import { SpeakButton } from '../components/SpeakButton';
import { NARRATIONS } from '../content/narration';
import { DifficultyBadge, EmptyState, RichText } from '../components/ui';

/* ------------------------------------------------------------------ */
/* Search box (also used on the home page)                             */
/* ------------------------------------------------------------------ */

export function LeetCodeSearch({ autoFocus = false, size = 'lg' }: { autoFocus?: boolean; size?: 'lg' | 'md' }) {
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const [focused, setFocused] = useState(false);
  const results = useMemo(() => searchLookup(q, 8), [q]);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  const open = (e: LookupEntry | undefined) => {
    if (!e) return;
    setQ('');
    navigate(`/leetcode/${e.number}`);
  };

  const onSubmit = (ev: FormEvent) => {
    ev.preventDefault();
    if (results[active]) open(results[active]);
    else if (/^\d+$/.test(q.trim())) navigate(`/leetcode/${Number(q.trim())}`);
  };

  return (
    <form onSubmit={onSubmit} className="relative" role="search">
      <label htmlFor="lc-search" className="sr-only">LeetCode problem number or title</label>
      <Search className={`absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none ${size === 'lg' ? 'w-5 h-5' : 'w-4 h-4'}`} aria-hidden="true" />
      <input
        ref={inputRef}
        id="lc-search"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setActive(0);
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setTimeout(() => setFocused(false), 150)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActive((a) => Math.min(a + 1, results.length - 1));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, 0));
          }
        }}
        placeholder="Type a LeetCode number or title, e.g. 42 or trapping rain water"
        autoComplete="off"
        role="combobox"
        aria-expanded={focused && results.length > 0}
        aria-controls="lc-search-results"
        className={`w-full rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-4 focus:ring-blue-600/15 focus:border-blue-600 ${
          size === 'lg' ? 'h-14 pl-12 pr-28 text-base' : 'h-11 pl-10 pr-24 text-sm'
        }`}
      />
      <button
        type="submit"
        className={`absolute right-2 top-1/2 -translate-y-1/2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 ${size === 'lg' ? 'h-10 px-4 text-sm' : 'h-8 px-3 text-xs'}`}
      >
        Explain
      </button>
      {focused && results.length > 0 && (
        <ul id="lc-search-results" role="listbox" className="absolute z-20 left-0 right-0 mt-1.5 rounded-xl border border-slate-200 bg-white shadow-lg overflow-hidden">
          {results.map((e, i) => (
            <li key={e.number} role="option" aria-selected={i === active}>
              <button
                type="button"
                onMouseDown={(ev) => ev.preventDefault()}
                onClick={() => open(e)}
                onMouseEnter={() => setActive(i)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-left ${i === active ? 'bg-blue-50' : ''}`}
              >
                <span className="font-mono text-xs text-slate-400 w-12 shrink-0">#{e.number}</span>
                <span className="flex-1 min-w-0 truncate text-sm font-medium text-slate-900">{e.title}</span>
                {e.curated ? (
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 whitespace-nowrap">Verified</span>
                ) : (
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 whitespace-nowrap">AI explain</span>
                )}
                <DifficultyBadge difficulty={e.difficulty} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export function LeetCodePage({ numberParam }: { numberParam?: string }) {
  if (!numberParam) return <LeetCodeHome />;
  const n = Number(numberParam);
  const entry = Number.isInteger(n) ? lookupByNumber(n) : undefined;
  if (!entry) {
    return (
      <div className="space-y-6">
        <LeetCodeSearch size="md" />
        <EmptyState title={`No LeetCode problem #${numberParam} in our index`}>
          Try another number, or search by title.
        </EmptyState>
      </div>
    );
  }
  return (
    <div className="space-y-5">
      <div className="max-w-2xl"><LeetCodeSearch size="md" /></div>
      {entry.curated ? <CuratedView key={entry.number} entry={entry} /> : <AiView key={entry.number} entry={entry} />}
    </div>
  );
}

function LeetCodeHome() {
  const curated = curatedEntries();
  const state = useProgress();
  const topicOf = useMemo(() => {
    const m = new Map<string, string>();
    for (const t of DSA_SHEET) for (const p of t.problems) if (!m.has(p.id)) m.set(p.id, t.title);
    return m;
  }, []);
  return (
    <div className="space-y-8">
      <div className="max-w-3xl mx-auto text-center pt-4 sm:pt-8 space-y-3">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">Any LeetCode problem, explained</h1>
        <p className="text-sm sm:text-base text-slate-600">
          Type a problem number to get the best approach, time and space complexity, a visual step-through, and code in
          C++, Python and Java.
        </p>
        <div className="pt-2 text-left"><LeetCodeSearch autoFocus /></div>
        <div className="flex flex-wrap justify-center gap-x-5 gap-y-1 pt-1 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" /> {curated.length} verified: code tested in all 3 languages</span>
          <span className="inline-flex items-center gap-1"><Sparkles className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" /> Everything else: AI explanation (beta)</span>
        </div>
      </div>

      <section aria-labelledby="lc-verified" className="space-y-3">
        <h2 id="lc-verified" className="text-lg font-bold text-slate-900">Verified explanations</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {curated.map((e) => (
            <a key={e.number} href={href(`/leetcode/${e.number}`)} className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2.5 hover:border-slate-300 hover:shadow-sm">
              <span className="font-mono text-xs text-slate-400 w-10 shrink-0">#{e.number}</span>
              <span className="flex-1 min-w-0">
                <span className="block truncate text-sm font-medium text-slate-900">{e.title}</span>
                <span className="block text-[11px] text-slate-500">{topicOf.get(e.curated!.id) ?? e.curated!.topic}</span>
              </span>
              {isProblemDone(state, e.curated!.id) && <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-label="Done" />}
              <DifficultyBadge difficulty={e.difficulty} />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}

function Header({ entry, verified }: { entry: LookupEntry; verified: boolean }) {
  const state = useProgress();
  const id = entry.curated?.id;
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-4 border-b border-slate-200">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-mono font-semibold text-slate-500">LeetCode #{entry.number}</span>
          <DifficultyBadge difficulty={entry.difficulty} />
          {verified ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-emerald-300 bg-emerald-50 font-semibold text-emerald-800">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" /> Verified: tested in Python, C++ and Java
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-amber-300 bg-amber-50 font-semibold text-amber-800">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" /> AI-generated (beta): not verified
            </span>
          )}
        </div>
        <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">{entry.title}</h1>
      </div>
      <div className="flex flex-wrap gap-2">
        {id && (
          <>
            <a href={href(`/practice/${id}`)} className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 text-xs font-semibold text-white hover:bg-slate-800">
              <Code2 className="w-4 h-4" aria-hidden="true" /> Solve it yourself
            </a>
            <button
              type="button"
              onClick={() => progress.toggleStar(id)}
              aria-pressed={Boolean(state.starred[id])}
              className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Star className={`w-4 h-4 ${state.starred[id] ? 'text-amber-500' : ''}`} fill={state.starred[id] ? 'currentColor' : 'none'} aria-hidden="true" />
              {state.starred[id] ? 'Starred' : 'Star for revision'}
            </button>
          </>
        )}
        {entry.leetcodeUrl && (
          <a href={entry.leetcodeUrl} target="_blank" rel="noreferrer" className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50">
            Open on LeetCode <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        )}
      </div>
    </div>
  );
}

function ComplexityCards({ time, space }: { time: string; space: string }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          <Clock className="w-3.5 h-3.5" aria-hidden="true" /> Time complexity
        </div>
        <div className="mt-1 font-mono text-base font-bold text-slate-900 break-words">{time}</div>
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          <Cpu className="w-3.5 h-3.5" aria-hidden="true" /> Space complexity
        </div>
        <div className="mt-1 font-mono text-base font-bold text-slate-900 break-words">{space}</div>
      </div>
    </div>
  );
}

function CuratedView({ entry }: { entry: LookupEntry }) {
  const p = entry.curated!;
  const langs = LANGUAGE_SOLUTIONS[p.id];
  const [showStatement, setShowStatement] = useState(false);
  const [hintsShown, setHintsShown] = useState(0);

  useEffect(() => {
    progress.setLastVisited(`/leetcode/${entry.number}`, `#${entry.number} ${entry.title}`);
  }, [entry.number, entry.title]);

  return (
    <article className="space-y-6">
      <Header entry={entry} verified={Boolean(langs)} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 space-y-5">
          <section aria-labelledby="approach-h" className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 id="approach-h" className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Lightbulb className="w-4 h-4 text-amber-500" aria-hidden="true" /> Best approach
              </h2>
              <SpeakButton text={`${p.approach} The time complexity is ${p.timeComplexity}, and the space complexity is ${p.spaceComplexity}.`} />
            </div>
            <RichText text={p.approach} className="mt-3" />
            {p.hints.length > 0 && (
              <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
                {p.hints.slice(0, hintsShown).map((h, i) => (
                  <div key={i} className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-amber-800">Hint {i + 1}</span>
                      <SpeakButton text={h} />
                    </div>
                    <RichText text={h} className="mt-1" />
                  </div>
                ))}
                {hintsShown < p.hints.length && (
                  <button type="button" onClick={() => setHintsShown((n) => n + 1)} className="text-xs font-semibold text-amber-800 hover:underline">
                    Want to think it through first? Show a hint ({hintsShown}/{p.hints.length})
                  </button>
                )}
              </div>
            )}
          </section>

          <section aria-labelledby="problem-h" className="rounded-xl border border-slate-200 bg-white">
            <button
              type="button"
              onClick={() => setShowStatement((s) => !s)}
              aria-expanded={showStatement}
              className="w-full px-5 py-3.5 flex items-center justify-between text-left"
            >
              <h2 id="problem-h" className="text-base font-bold text-slate-900">The problem, in plain words</h2>
              <span className="text-xs font-semibold text-blue-700">{showStatement ? 'Hide' : 'Show'}</span>
            </button>
            {showStatement && (
              <div className="px-5 pb-5 space-y-4">
                <SpeakButton text={p.statement} label="Read it to me" />
                <RichText text={p.statement} />
                {p.examples.map((ex, i) => (
                  <div key={i} className="rounded-lg bg-slate-50 border border-slate-200 p-3 font-mono text-xs space-y-1 text-slate-800">
                    <div><span className="text-slate-500">Input: </span>{ex.input}</div>
                    <div><span className="text-slate-500">Output: </span>{ex.output}</div>
                    {ex.explanation && <div className="font-sans text-slate-600 pt-1">{ex.explanation}</div>}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-20">
          <ComplexityCards time={p.timeComplexity} space={p.spaceComplexity} />
          {p.visualProblemId && (
            <a href={href(`/learn/${p.visualProblemId}`)} className="flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 hover:bg-blue-100 transition-colors">
              <PlayCircle className="w-9 h-9 text-blue-600 shrink-0" aria-hidden="true" />
              <div>
                <div className="text-sm font-semibold text-blue-900">Narrated animated walkthrough</div>
                <div className="text-xs text-blue-800">An everyday analogy, voice narration and data-flow animation.</div>
              </div>
              <ArrowRight className="w-4 h-4 text-blue-700 ml-auto" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>

      <section aria-labelledby="visual-h" className="space-y-2" id="visual">
        <h2 id="visual-h" className="text-lg font-bold text-slate-900">Visual walkthrough</h2>
        <p className="text-sm text-slate-600">
          {NARRATIONS[p.id]
            ? 'Every step explained in plain English, with voice narration, on the solution as it actually runs. Press Play to hear it, or Listen on any step.'
            : 'Step through the solution as it actually runs. Watch the pointers move, the data structures fill up, and every variable change.'}
        </p>
        {NARRATIONS[p.id] ? (
          <NarratedWalkthrough problem={p} script={NARRATIONS[p.id]} />
        ) : (
          <TracePanel problem={p} code={p.solution} title={`${entry.title}: step by step`} />
        )}
      </section>

      <section aria-labelledby="code-h" className="space-y-2">
        <h2 id="code-h" className="text-lg font-bold text-slate-900">Code</h2>
        <CodeTabs
          code={langs ? { python: langs.python, cpp: langs.cpp, java: langs.java } : { python: p.solution }}
          note={
            langs
              ? 'LeetCode submission format. Each solution was compiled and run against our test cases before publishing.'
              : 'Python reference solution, tested against every case on this problem.'
          }
        />
      </section>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* AI explanation for problems outside the verified set                */
/* ------------------------------------------------------------------ */

interface AiExplanation {
  number: number;
  title: string;
  summary: string;
  pattern: string;
  approach: string;
  keySteps: string[];
  timeComplexity: string;
  spaceComplexity: string;
  code: { python: string; cpp: string; java: string };
  pitfalls: string[];
}

const AI_CACHE_KEY = 'algostage_ai_explain_v1';

function readAiCache(n: number): AiExplanation | null {
  try {
    const all = JSON.parse(window.localStorage.getItem(AI_CACHE_KEY) || '{}') as Record<string, AiExplanation>;
    return all[n] ?? null;
  } catch {
    return null;
  }
}
function writeAiCache(n: number, v: AiExplanation) {
  try {
    const all = JSON.parse(window.localStorage.getItem(AI_CACHE_KEY) || '{}') as Record<string, AiExplanation>;
    all[n] = v;
    const keys = Object.keys(all);
    if (keys.length > 40) delete all[keys[0]];
    window.localStorage.setItem(AI_CACHE_KEY, JSON.stringify(all));
  } catch {
    // ignore
  }
}

function AiView({ entry }: { entry: LookupEntry }) {
  const [data, setData] = useState<AiExplanation | null>(() => readAiCache(entry.number));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generate = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/leetcode/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ number: entry.number }),
      });
      const body = (await res.json().catch(() => ({}))) as AiExplanation & { error?: string };
      if (!res.ok) throw new Error(body.error || 'Could not generate an explanation.');
      setData(body);
      writeAiCache(entry.number, body);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not generate an explanation.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <article className="space-y-6">
      <Header entry={entry} verified={false} />

      {!data && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 text-center space-y-3">
          <p className="text-sm text-slate-600 max-w-xl mx-auto">
            This problem isn't in our verified set yet. Generate an AI explanation with the best approach, complexity, and
            code in C++, Python and Java. It isn't hand-checked, so test the code before you rely on it.
          </p>
          {entry.tags.length > 0 && <p className="text-xs text-slate-500">Tags: {entry.tags.join(', ')}</p>}
          <button
            type="button"
            onClick={() => void generate()}
            disabled={loading}
            className="h-10 px-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <Sparkles className="w-4 h-4" aria-hidden="true" />}
            {loading ? 'Generating… (about 10–20 seconds)' : 'Generate AI explanation'}
          </button>
          {error && (
            <p role="alert" className="text-sm text-rose-700 inline-flex items-center gap-1.5 justify-center w-full">
              <AlertTriangle className="w-4 h-4" aria-hidden="true" /> {error}
            </p>
          )}
          {entry.catalog?.githubSolutionUrl && (
            <p className="text-xs text-slate-500">
              Prefer a human-written reference?{' '}
              <a className="underline" href={entry.catalog.githubSolutionUrl} target="_blank" rel="noreferrer">
                See the open-source Java solution
              </a>
            </p>
          )}
        </div>
      )}

      {data && (
        <>
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            AI-generated explanation. It's usually right but not verified, so run the code on LeetCode before trusting it.
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <section className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              {data.summary && <p className="text-sm text-slate-700"><strong className="text-slate-900">The problem: </strong>{data.summary}</p>}
              <div>
                <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                  <Lightbulb className="w-4 h-4 text-amber-500" aria-hidden="true" /> Best approach
                  {data.pattern && <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">{data.pattern}</span>}
                </h2>
                <div className="mt-2"><SpeakButton text={`${data.approach} Time: ${data.timeComplexity}. Space: ${data.spaceComplexity}.`} /></div>
                <RichText text={data.approach} className="mt-2" />
              </div>
              {data.keySteps.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">Steps</h3>
                  <ol className="list-decimal pl-5 space-y-1 text-sm text-slate-700">
                    {data.keySteps.map((s, i) => <li key={i}>{s}</li>)}
                  </ol>
                </div>
              )}
              {data.pitfalls.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">Watch out for</h3>
                  <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
                    {data.pitfalls.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
              )}
            </section>
            <div className="lg:col-span-5 space-y-4">
              <ComplexityCards time={data.timeComplexity} space={data.spaceComplexity} />
              <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
                Visual step-throughs are available for the {curatedEntries().length} verified problems.{' '}
                <a href={href('/sheet')} className="font-semibold text-blue-700 hover:underline">Browse the DSA Sheet</a>
              </div>
            </div>
          </div>
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">Code</h2>
            <CodeTabs code={data.code} note="AI-generated, LeetCode submission format. Not verified." />
          </section>
        </>
      )}
    </article>
  );
}
