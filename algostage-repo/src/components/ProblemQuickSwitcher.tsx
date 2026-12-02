import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  GitBranch,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type { AlgorithmProblem } from '../engine/types';
import {
  FULL_FISHERCODER_CATALOG,
  type FisherCoderCategory,
  type FisherCoderEntry,
} from '../engine/fishercoderCatalog';
import { getPatternLabel } from '../engine/skillSpec';

interface ProblemQuickSwitcherProps {
  activeProblem: AlgorithmProblem;
  readyProblems: AlgorithmProblem[];
  onSelectReady: (problemId: string) => void;
  onAnimateCatalogEntry: (entry: FisherCoderEntry) => void;
  onOpenFullLibrary: () => void;
}

export function ProblemQuickSwitcher({
  activeProblem,
  readyProblems,
  onSelectReady,
  onAnimateCatalogEntry,
  onOpenFullLibrary,
}: ProblemQuickSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [filterScope, setFilterScope] = useState<'all' | 'ready' | FisherCoderCategory>('all');
  const [visibleCount, setVisibleCount] = useState(80);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const readyByNumber = useMemo(() => {
    const map = new Map<number, AlgorithmProblem>();
    readyProblems.forEach((p) => {
      if (!map.has(p.number)) map.set(p.number, p);
    });
    return map;
  }, [readyProblems]);

  // Close popover on outside click or Escape
  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 30);
    return () => {
      clearTimeout(focusTimer);
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  useEffect(() => {
    setVisibleCount(80);
  }, [query, filterScope]);

  const filteredEntries = useMemo(() => {
    const clean = query.trim().toLowerCase();
    const numQuery = clean.replace(/^#/, '');

    return FULL_FISHERCODER_CATALOG.filter((entry) => {
      if (filterScope === 'ready' && !readyByNumber.has(entry.number)) return false;
      if (
        filterScope !== 'all' &&
        filterScope !== 'ready' &&
        entry.category !== filterScope
      ) {
        return false;
      }
      if (!clean) return true;
      return (
        String(entry.number).includes(numQuery) ||
        entry.title.toLowerCase().includes(clean) ||
        entry.category.toLowerCase().includes(clean) ||
        entry.tags.some((t) => t.toLowerCase().includes(clean))
      );
    });
  }, [query, filterScope, readyByNumber]);

  const displayed = filteredEntries.slice(0, visibleCount);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        id="quick-problem-switcher"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className="h-10 max-w-[300px] px-3 inline-flex items-center justify-between gap-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors focus-visible:outline-2 focus-visible:outline-blue-600"
      >
        <span className="truncate">
          #{activeProblem.number}. {activeProblem.title}
        </span>
        <span className="font-mono text-[11px] text-blue-700 shrink-0">
          {FULL_FISHERCODER_CATALOG.length.toLocaleString()}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-500 shrink-0 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Search all 2,070 fishercoder1534/Leetcode problems"
          className="absolute right-0 mt-2 w-[min(92vw,440px)] bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden"
        >
          {/* Search Input */}
          <div className="p-3 border-b border-slate-200 space-y-2.5 bg-slate-50">
            <div className="relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search all ${FULL_FISHERCODER_CATALOG.length.toLocaleString()} fishercoder1534 problems (#1–#4126)...`}
                className="w-full h-9 pl-9 pr-8 rounded-lg border border-slate-300 bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Scope Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1">
              {(
                [
                  { id: 'all', label: `All (${FULL_FISHERCODER_CATALOG.length.toLocaleString()})` },
                  { id: 'ready', label: `Ready (${readyProblems.length})` },
                  { id: 'Algorithms', label: 'Algorithms' },
                  { id: 'Database', label: 'Database' },
                  { id: 'JavaScript', label: 'JS' },
                  { id: 'Shell', label: 'Shell' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterScope(tab.id)}
                  className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                    filterScope === tab.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Scrollable Results List */}
          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
            {displayed.length > 0 ? (
              <>
                {displayed.map((entry) => {
                  const readyMatch = readyByNumber.get(entry.number);
                  const isCurrent = readyMatch?.id === activeProblem.id;
                  return (
                    <button
                      key={`${entry.category}-${entry.number}-${entry.title}`}
                      type="button"
                      onClick={() => {
                        setIsOpen(false);
                        if (readyMatch) {
                          onSelectReady(readyMatch.id);
                        } else {
                          onAnimateCatalogEntry(entry);
                        }
                      }}
                      className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-3 transition-colors ${
                        isCurrent
                          ? 'bg-blue-50'
                          : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-xs">
                          <span className="font-mono font-semibold text-slate-700 tabular-nums">
                            #{entry.number}
                          </span>
                          <span className="font-semibold text-slate-900 truncate">
                            {entry.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-500 mt-0.5">
                          <span
                            className={
                              entry.difficulty === 'Easy'
                                ? 'text-emerald-700 font-semibold'
                                : entry.difficulty === 'Medium'
                                ? 'text-amber-700 font-semibold'
                                : 'text-rose-700 font-semibold'
                            }
                          >
                            {entry.difficulty}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {entry.category === 'Algorithms'
                              ? getPatternLabel(entry.inferredPattern)
                              : entry.category}
                          </span>
                        </div>
                      </div>

                      {readyMatch ? (
                        <span className="shrink-0 text-[11px] font-semibold text-emerald-700">
                          {isCurrent ? 'Active' : 'Open'}
                        </span>
                      ) : (
                        <span className="shrink-0 inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700">
                          <Sparkles className="w-3 h-3" aria-hidden="true" />
                          <span>Animate</span>
                        </span>
                      )}
                    </button>
                  );
                })}

                {visibleCount < filteredEntries.length && (
                  <div className="p-2.5 bg-slate-50 flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((prev) => prev + 150)}
                      className="px-3 py-1.5 rounded-md border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Load more ({(filteredEntries.length - visibleCount).toLocaleString()} remaining)
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="p-6 text-center text-xs text-slate-500">
                No matching problem for &ldquo;{query}&rdquo;.
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-3.5 py-2.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-[11px] text-slate-500">
            <span className="font-mono tabular-nums">
              {filteredEntries.length.toLocaleString()} matching · fishercoder1534/Leetcode
            </span>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onOpenFullLibrary();
              }}
              className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline"
            >
              <GitBranch className="w-3 h-3" aria-hidden="true" />
              <span>Full Library</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
