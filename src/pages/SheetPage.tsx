import { useMemo, useState } from 'react';
import { ChevronDown, Code2, ExternalLink, Eye, PlayCircle, Search, Star } from 'lucide-react';
import { DSA_SHEET, SHEET_PROBLEM_IDS } from '../content/sheet';
import { getPracticeProblem } from '../content/practice';
import { leetcodeNumberFor } from '../content/lookup';
import type { Difficulty } from '../engine/types';
import { isProblemDone, progress, useProgress } from '../lib/progress';
import { href } from '../lib/router';
import { DifficultyBadge, ProgressBar } from '../components/ui';

type StatusFilter = 'all' | 'todo' | 'done' | 'starred';

export function SheetPage() {
  const state = useProgress();
  const [query, setQuery] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty | 'all'>('all');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [showExtra, setShowExtra] = useState(true);
  const [open, setOpen] = useState<Record<string, boolean>>(() => ({ [DSA_SHEET[0].id]: true }));

  const unique = SHEET_PROBLEM_IDS.map((id) => getPracticeProblem(id)).filter((p): p is NonNullable<typeof p> => Boolean(p));
  const doneCount = unique.filter((p) => isProblemDone(state, p.id)).length;
  const byDiff = (d: Difficulty) => {
    const all = unique.filter((p) => p.difficulty === d);
    return { done: all.filter((p) => isProblemDone(state, p.id)).length, total: all.length };
  };

  const filtering = query.trim() !== '' || difficulty !== 'all' || status !== 'all';

  const topics = useMemo(
    () =>
      DSA_SHEET.map((t) => {
        const rows = t.problems
          .map((entry) => ({ entry, p: getPracticeProblem(entry.id) }))
          .filter((r): r is { entry: typeof r.entry; p: NonNullable<typeof r.p> } => Boolean(r.p));
        const visible = rows.filter(({ entry, p }) => {
          if (!showExtra && entry.extra) return false;
          if (difficulty !== 'all' && p.difficulty !== difficulty) return false;
          const done = isProblemDone(state, p.id);
          if (status === 'todo' && done) return false;
          if (status === 'done' && !done) return false;
          if (status === 'starred' && !state.starred[p.id]) return false;
          const q = query.trim().toLowerCase();
          if (q && !p.title.toLowerCase().includes(q) && !String(leetcodeNumberFor(p.id) ?? '').startsWith(q.replace('#', ''))) return false;
          return true;
        });
        const done = rows.filter(({ p }) => isProblemDone(state, p.id)).length;
        return { topic: t, rows, visible, done };
      }),
    [state, query, difficulty, status, showExtra]
  );

  const allOpen = DSA_SHEET.every((t) => open[t.id]);

  return (
    <section className="space-y-5" aria-labelledby="sheet-title">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="max-w-2xl">
          <h1 id="sheet-title" className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">DSA Sheet</h1>
          <p className="text-sm text-slate-600 mt-1">
            {unique.length} problems across {DSA_SHEET.length} topics. Each one comes with the best approach, a visual
            step-through, complexity, C++/Python/Java code, and a practice editor with real tests. Tick problems off as you
            go, or star them for revision.
          </p>
        </div>
        <div className="grid grid-cols-4 gap-2 shrink-0">
          <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
            <div className="text-lg font-bold text-slate-900 tabular-nums">{doneCount}/{unique.length}</div>
            <div className="text-[11px] text-slate-500">done</div>
          </div>
          {(['Easy', 'Medium', 'Hard'] as Difficulty[]).map((d) => {
            const s = byDiff(d);
            return (
              <div key={d} className="rounded-lg border border-slate-200 bg-white px-3 py-2">
                <div className={`text-lg font-bold tabular-nums ${d === 'Easy' ? 'text-emerald-700' : d === 'Medium' ? 'text-amber-700' : 'text-rose-700'}`}>
                  {s.done}/{s.total}
                </div>
                <div className="text-[11px] text-slate-500">{d}</div>
              </div>
            );
          })}
        </div>
      </div>
      <ProgressBar value={doneCount} total={unique.length} />

      <div className="flex flex-col md:flex-row gap-2 md:items-center">
        <div className="relative md:w-72">
          <label htmlFor="sheet-search" className="sr-only">Search the sheet</label>
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            id="sheet-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title or LeetCode #"
            className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-300 bg-white text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select aria-label="Difficulty" value={difficulty} onChange={(e) => setDifficulty(e.target.value as Difficulty | 'all')} className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700">
            <option value="all">All difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
          <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value as StatusFilter)} className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700">
            <option value="all">All problems</option>
            <option value="todo">To do</option>
            <option value="done">Done</option>
            <option value="starred">Starred for revision</option>
          </select>
          <label className="h-10 px-3 inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 cursor-pointer">
            <input type="checkbox" checked={showExtra} onChange={(e) => setShowExtra(e.target.checked)} className="accent-blue-600" />
            Extra practice
          </label>
          <button
            type="button"
            onClick={() => setOpen(allOpen ? {} : Object.fromEntries(DSA_SHEET.map((t) => [t.id, true])))}
            className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            {allOpen ? 'Collapse all' : 'Expand all'}
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {topics.map(({ topic, rows, visible, done }, ti) => {
          if (filtering && visible.length === 0) return null;
          const isOpen = filtering || Boolean(open[topic.id]);
          return (
            <div key={topic.id} className="rounded-xl border border-slate-200 bg-white overflow-hidden">
              <button
                type="button"
                onClick={() => setOpen((o) => ({ ...o, [topic.id]: !o[topic.id] }))}
                aria-expanded={isOpen}
                className="w-full px-4 py-3 flex items-center gap-3 text-left hover:bg-slate-50"
              >
                <span className="w-7 h-7 shrink-0 rounded-md bg-slate-100 text-xs font-bold text-slate-600 inline-flex items-center justify-center tabular-nums">{ti + 1}</span>
                <span className="flex-1 min-w-0">
                  <span className="block text-sm font-semibold text-slate-900">{topic.title}</span>
                  <span className="block text-[11px] text-slate-500 truncate">{topic.subtopics.join(' · ')}</span>
                </span>
                <span className="hidden sm:block w-28"><ProgressBar value={done} total={rows.length} /></span>
                <span className="text-xs font-semibold text-slate-600 tabular-nums w-10 text-right">{done}/{rows.length}</span>
                <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>

              {isOpen && (
                <div className="border-t border-slate-100 overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-[11px] uppercase tracking-wide text-slate-400 text-left">
                        <th className="pl-4 pr-2 py-2 w-10 font-semibold">Done</th>
                        <th className="px-2 py-2 font-semibold">Problem</th>
                        <th className="px-2 py-2 font-semibold hidden md:table-cell">Difficulty</th>
                        <th className="px-2 py-2 font-semibold text-center">Explain</th>
                        <th className="px-2 py-2 font-semibold text-center hidden sm:table-cell">Practice</th>
                        <th className="px-2 py-2 font-semibold text-center hidden sm:table-cell">LeetCode</th>
                        <th className="pl-2 pr-4 py-2 font-semibold text-center w-10">Star</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {visible.map(({ entry, p }) => {
                        const num = leetcodeNumberFor(p.id);
                        const solved = Boolean(state.solved[p.id]);
                        const done = isProblemDone(state, p.id);
                        const starred = Boolean(state.starred[p.id]);
                        const explainHref = num ? href(`/leetcode/${num}`) : href(`/practice/${p.id}`);
                        return (
                          <tr key={`${topic.id}-${p.id}`} className={done ? 'bg-emerald-50/40' : ''}>
                            <td className="pl-4 pr-2 py-2.5">
                              <input
                                type="checkbox"
                                checked={done}
                                disabled={solved}
                                title={solved ? 'Solved in Practice' : 'Mark as done'}
                                onChange={(e) => progress.setMarked(p.id, e.target.checked)}
                                className="w-4 h-4 accent-emerald-600 cursor-pointer disabled:cursor-default"
                                aria-label={`Mark ${p.title} as done`}
                              />
                            </td>
                            <td className="px-2 py-2.5">
                              <a href={explainHref} className="font-medium text-slate-900 hover:text-blue-700">
                                {num && <span className="font-mono text-xs text-slate-400 mr-1.5">#{num}</span>}
                                {p.title}
                              </a>
                              {entry.extra && <span className="ml-2 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">extra</span>}
                              {solved && <span className="ml-2 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700">passed tests</span>}
                              <span className="md:hidden ml-2"><DifficultyBadge difficulty={p.difficulty} /></span>
                            </td>
                            <td className="px-2 py-2.5 hidden md:table-cell"><DifficultyBadge difficulty={p.difficulty} /></td>
                            <td className="px-2 py-2.5 text-center">
                              <a href={explainHref} className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline" title="Approach, visual step-through, complexity, C++/Python/Java">
                                {p.visualProblemId ? <PlayCircle className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
                                <span className="hidden lg:inline">Explain</span>
                              </a>
                            </td>
                            <td className="px-2 py-2.5 text-center hidden sm:table-cell">
                              <a href={href(`/practice/${p.id}`)} className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline">
                                <Code2 className="w-4 h-4" aria-hidden="true" />
                                <span className="hidden lg:inline">Solve</span>
                              </a>
                            </td>
                            <td className="px-2 py-2.5 text-center hidden sm:table-cell">
                              {p.leetcodeUrl && (
                                <a href={p.leetcodeUrl} target="_blank" rel="noreferrer" className="inline-flex text-slate-400 hover:text-slate-800" aria-label={`${p.title} on LeetCode`}>
                                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                                </a>
                              )}
                            </td>
                            <td className="pl-2 pr-4 py-2.5 text-center">
                              <button
                                type="button"
                                onClick={() => progress.toggleStar(p.id)}
                                aria-pressed={starred}
                                aria-label={starred ? `Unstar ${p.title}` : `Star ${p.title} for revision`}
                                className={starred ? 'text-amber-500' : 'text-slate-300 hover:text-amber-400'}
                              >
                                <Star className="w-4 h-4" fill={starred ? 'currentColor' : 'none'} aria-hidden="true" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
