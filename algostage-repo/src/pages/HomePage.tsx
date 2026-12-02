import { ArrowRight, CheckCircle2, Code2, ListChecks, Map, PlayCircle } from 'lucide-react';
import { SHEET_PROBLEM_IDS, DSA_SHEET } from '../content/sheet';
import { isProblemDone } from '../lib/progress';
import { LeetCodeSearch } from './LeetCodePage';
import { ROADMAPS } from '../content/roadmaps';
import { VISUAL_PROBLEM_IDS } from '../content/types';
import { useProgress } from '../lib/progress';
import { href } from '../lib/router';
import { RoadmapCard } from './RoadmapsPage';

export function HomePage() {
  const state = useProgress();
  const solved = SHEET_PROBLEM_IDS.filter((id) => isProblemDone(state, id)).length;
  const last = state.lastVisited;

  return (
    <div className="space-y-12 pb-8">
      {/* Hero */}
      <section className="pt-6 sm:pt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            Free. No sign-up. Runs in your browser.
          </p>
          <h1 className="mt-4 text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.05]">
            Watch the algorithm run.
            <br />
            <span className="text-blue-600">Then write it yourself.</span>
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-600 max-w-xl">
            Look up any LeetCode problem and get the best approach, its complexity, a step-by-step visual, and code in
            C++, Python and Java. Then solve it yourself in a real editor with test cases, and track it all on one DSA
            sheet.
          </p>
          <div className="mt-6 max-w-xl">
            <LeetCodeSearch />
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <a
              href={href('/sheet')}
              className="h-11 px-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <ListChecks className="w-4 h-4" aria-hidden="true" /> Open the DSA Sheet <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <a
              href={href('/roadmaps')}
              className="h-11 px-5 inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              <Map className="w-4 h-4" aria-hidden="true" /> Browse roadmaps
            </a>
          </div>
          {last && (
            <a href={href(last.path)} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-blue-700">
              Pick up where you left off: <span className="underline underline-offset-2">{last.label}</span>
            </a>
          )}
        </div>

        {/* The loop */}
        <ol className="lg:col-span-5 space-y-3">
          {[
            { Icon: ListChecks, title: 'Pick a problem from the sheet', text: `${SHEET_PROBLEM_IDS.length} problems across ${DSA_SHEET.length} topics, from arrays to graphs.`, path: '/sheet', tone: 'text-violet-700 bg-violet-50 border-violet-200' },
            { Icon: PlayCircle, title: 'Watch it run', text: 'Step through the real execution: pointers, maps, trees.', path: '/leetcode/1', tone: 'text-blue-700 bg-blue-50 border-blue-200' },
            { Icon: Code2, title: 'Solve it yourself', text: 'Real Python in the browser, real tests, instant feedback.', path: '/practice/two-sum', tone: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
          ].map((s, i) => (
            <li key={s.title}>
              <a href={href(s.path)} className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-4 hover:border-slate-300 hover:shadow-sm transition-all">
                <div className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${s.tone}`}>
                  <s.Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-400">Step {i + 1}</div>
                  <div className="text-sm font-semibold text-slate-900">{s.title}</div>
                  <div className="text-sm text-slate-600">{s.text}</div>
                </div>
              </a>
            </li>
          ))}
        </ol>
      </section>

      {/* Honest numbers */}
      <section aria-label="What's inside" className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { value: SHEET_PROBLEM_IDS.length, label: 'sheet problems: visual, tested, explained' },
          { value: 3, label: 'languages per solution: C++, Python, Java' },
          { value: ROADMAPS.length, label: 'roadmaps: DSA, AI/ML, web dev' },
          { value: `${solved}`, label: 'sheet problems you have done', icon: true },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-3xl font-bold text-slate-900 tabular-nums flex items-center gap-2">
              {s.value}
              {s.icon && <CheckCircle2 className="w-6 h-6 text-emerald-500" aria-hidden="true" />}
            </div>
            <div className="mt-1 text-xs text-slate-600">{s.label}</div>
          </div>
        ))}
      </section>

      {/* Roadmaps */}
      <section aria-labelledby="home-roadmaps" className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <h2 id="home-roadmaps" className="text-xl font-bold text-slate-900">Pick a path</h2>
          <a href={href('/roadmaps')} className="text-sm font-semibold text-blue-700 hover:underline">All roadmaps</a>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {ROADMAPS.map((r) => (
            <RoadmapCard key={r.id} roadmap={r} />
          ))}
        </div>
      </section>

      <footer className="pt-6 border-t border-slate-200 text-xs text-slate-500 space-y-1">
        <p>
          Progress is saved in this browser. Problem statements and explanations are written for AlgoStage; "Also on
          LeetCode" links go to the original problems. Catalog index from the open-source{' '}
          <a className="underline" href="https://github.com/fishercoder1534/Leetcode" target="_blank" rel="noreferrer">fishercoder1534/Leetcode</a>{' '}
          repository.
        </p>
      </footer>
    </div>
  );
}
