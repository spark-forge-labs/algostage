import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ExternalLink,
  GitBranch,
  LayoutGrid,
  List,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { AlgorithmPattern, AlgorithmProblem, Difficulty } from '../engine/types';
import { PATTERN_MATRIX, getPatternLabel } from '../engine/skillSpec';
import {
  FULL_FISHERCODER_CATALOG,
  computeCategoryCounts,
  queryFisherCoderCatalog,
  type FisherCoderCategory,
} from '../engine/fishercoderCatalog';

interface ProblemLibraryProps {
  problems: AlgorithmProblem[];
  activeProblemId: string;
  onSelectProblem: (problemId: string) => void;
  onDeleteGenerated: (problemId: string) => void;
  onGenerateWithQuery: (
    initialQuery?: string,
    rawSolutionUrl?: string,
    sourceLabel?: string
  ) => void;
}

type LibraryMode = 'fishercoder' | 'ready';
type ViewLayout = 'table' | 'cards';

function getSourceLinkLabel(category: FisherCoderCategory): string {
  switch (category) {
    case 'Database':
      return 'SQL';
    case 'JavaScript':
      return 'JS';
    case 'Shell':
      return 'Shell';
    default:
      return 'Java';
  }
}

export function ProblemLibrary({
  problems,
  activeProblemId,
  onSelectProblem,
  onDeleteGenerated,
  onGenerateWithQuery,
}: ProblemLibraryProps) {
  // Default directly to the full bundled 2,070-problem fishercoder1534/Leetcode index (0ms load)
  const [libraryMode, setLibraryMode] = useState<LibraryMode>('fishercoder');
  const [viewLayout, setViewLayout] = useState<ViewLayout>('table');
  const [searchQuery, setSearchQuery] = useState('');
  const [patternFilter, setPatternFilter] = useState<AlgorithmPattern | 'all'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<FisherCoderCategory | 'all'>('all');
  const [pageSize, setPageSize] = useState<number>(60);
  const [catalogPage, setCatalogPage] = useState<number>(1);

  const categoryCounts = useMemo(
    () => computeCategoryCounts(FULL_FISHERCODER_CATALOG),
    []
  );

  // Map existing ready problems by LeetCode number for instant "Open Visualizer" linking
  const readyByNumber = useMemo(() => {
    const map = new Map<number, AlgorithmProblem>();
    problems.forEach((p) => {
      if (!map.has(p.number)) map.set(p.number, p);
    });
    return map;
  }, [problems]);

  const filteredReadyProblems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return problems.filter((p) => {
      if (patternFilter !== 'all' && p.pattern !== patternFilter) return false;
      if (difficultyFilter !== 'all' && p.difficulty !== difficultyFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        String(p.number).includes(q.replace(/^#/, '')) ||
        p.analogyTitle.toLowerCase().includes(q) ||
        getPatternLabel(p.pattern).toLowerCase().includes(q)
      );
    });
  }, [problems, searchQuery, patternFilter, difficultyFilter]);

  // Reset pagination whenever filters or page size change
  useEffect(() => {
    setCatalogPage(1);
  }, [searchQuery, patternFilter, difficultyFilter, categoryFilter, pageSize]);

  // Instant 0ms client-side query across all 2,070 bundled problems
  const catalogResult = useMemo(
    () =>
      queryFisherCoderCatalog(FULL_FISHERCODER_CATALOG, {
        q: searchQuery,
        difficulty: difficultyFilter,
        pattern: patternFilter,
        category: categoryFilter,
        page: catalogPage,
        limit: pageSize,
      }),
    [searchQuery, difficultyFilter, patternFilter, categoryFilter, catalogPage, pageSize]
  );

  const startIdx =
    catalogResult.total > 0 ? (catalogResult.page - 1) * catalogResult.limit + 1 : 0;
  const endIdx = Math.min(
    catalogResult.total,
    catalogResult.page * catalogResult.limit
  );

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    patternFilter !== 'all' ||
    difficultyFilter !== 'all' ||
    categoryFilter !== 'all';

  return (
    <section className="space-y-4" aria-label="LeetCode problem library">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Problem catalog
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            All{' '}
            <span className="font-mono font-semibold text-slate-800">
              {FULL_FISHERCODER_CATALOG.length.toLocaleString()}
            </span>{' '}
            problems indexed from{' '}
            <a
              href="https://github.com/fishercoder1534/Leetcode"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-blue-700 hover:underline"
            >
              fishercoder1534/Leetcode
            </a>{' '}
            (#1–#4126 across Algorithms, Database, JavaScript &amp; Shell). Search any problem, open it on LeetCode, or generate an AI walkthrough (beta, not hand-checked).
          </p>
        </div>

        {/* Search + Category + Difficulty Filters */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full lg:w-auto">
          <div className="relative flex-1 sm:w-64">
            <label htmlFor="library-search" className="sr-only">
              Search LeetCode problems
            </label>
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="library-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search #number, title, or tag..."
              className="w-full h-10 pl-10 pr-4 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          {libraryMode === 'fishercoder' && (
            <>
              <label htmlFor="library-category-filter" className="sr-only">
                Filter by category
              </label>
              <select
                id="library-category-filter"
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(e.target.value as FisherCoderCategory | 'all')
                }
                className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              >
                <option value="all">
                  All Categories ({FULL_FISHERCODER_CATALOG.length.toLocaleString()})
                </option>
                <option value="Algorithms">
                  Algorithms ({categoryCounts.Algorithms.toLocaleString()})
                </option>
                <option value="Database">
                  Database ({categoryCounts.Database.toLocaleString()})
                </option>
                <option value="JavaScript">
                  JavaScript ({categoryCounts.JavaScript})
                </option>
                <option value="Shell">Shell ({categoryCounts.Shell})</option>
              </select>
            </>
          )}

          <label htmlFor="library-difficulty-filter" className="sr-only">
            Filter by difficulty
          </label>
          <select
            id="library-difficulty-filter"
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value as Difficulty | 'all')}
            className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
          >
            <option value="all">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>
      </div>

      {/* Primary Source Switcher + View Layout + Page Size Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div
          role="tablist"
          aria-label="Library catalog source"
          className="inline-flex items-center p-1 bg-slate-100 rounded-xl self-start"
        >
          <button
            type="button"
            role="tab"
            aria-selected={libraryMode === 'fishercoder'}
            onClick={() => setLibraryMode('fishercoder')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
              libraryMode === 'fishercoder'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <GitBranch className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
            <span>
              fishercoder1534/Leetcode ({FULL_FISHERCODER_CATALOG.length.toLocaleString()})
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={libraryMode === 'ready'}
            onClick={() => setLibraryMode('ready')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              libraryMode === 'ready'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Ready Visualizations ({problems.length})
          </button>
        </div>

        {libraryMode === 'fishercoder' && (
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono text-slate-600 tabular-nums">
            <span>
              {catalogResult.total > 0
                ? `Showing ${startIdx.toLocaleString()}–${endIdx.toLocaleString()} of ${catalogResult.total.toLocaleString()}`
                : '0 matching problems'}
            </span>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setPatternFilter('all');
                  setDifficultyFilter('all');
                  setCategoryFilter('all');
                }}
                className="font-sans text-xs font-semibold text-blue-700 hover:underline"
              >
                Reset filters
              </button>
            )}

            {/* Table vs Cards View Toggle */}
            <div
              role="group"
              aria-label="Catalog layout view"
              className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 border border-slate-200"
            >
              <button
                type="button"
                onClick={() => setViewLayout('table')}
                aria-pressed={viewLayout === 'table'}
                className={`h-7 px-2.5 inline-flex items-center gap-1 rounded-md font-sans text-xs font-semibold transition-colors ${
                  viewLayout === 'table'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <List className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Table</span>
              </button>
              <button
                type="button"
                onClick={() => setViewLayout('cards')}
                aria-pressed={viewLayout === 'cards'}
                className={`h-7 px-2.5 inline-flex items-center gap-1 rounded-md font-sans text-xs font-semibold transition-colors ${
                  viewLayout === 'cards'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Cards</span>
              </button>
            </div>

            <label htmlFor="library-page-size" className="sr-only">
              Problems per page
            </label>
            <select
              id="library-page-size"
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className="h-8 px-2 rounded-md border border-slate-300 bg-white text-xs font-mono text-slate-700"
            >
              <option value={24}>24 / page</option>
              <option value={60}>60 / page</option>
              <option value={150}>150 / page</option>
              <option value={3000}>Show All ({catalogResult.total.toLocaleString()})</option>
            </select>
          </div>
        )}
      </div>

      {/* Interactive Pattern Filter Bar */}
      <div
        role="group"
        aria-label="Filter by algorithmic pattern"
        className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 rounded-xl"
      >
        <button
          type="button"
          onClick={() => setPatternFilter('all')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
            patternFilter === 'all'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          All Patterns
        </button>
        {PATTERN_MATRIX.map((spec) => {
          const isActive = patternFilter === spec.pattern;
          return (
            <button
              key={spec.pattern}
              type="button"
              onClick={() => setPatternFilter(spec.pattern)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {spec.label}
            </button>
          );
        })}
      </div>

      {/* Mode 1: Full fishercoder1534/Leetcode Repository Index (ALL 2,070 PROBLEMS) */}
      {libraryMode === 'fishercoder' && (
        <div className="space-y-4">
          {catalogResult.items.length > 0 ? (
            <>
              {viewLayout === 'table' ? (
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-mono uppercase tracking-wider text-slate-500">
                          <th className="py-2.5 pl-4 pr-3 w-20">#</th>
                          <th className="py-2.5 px-3">Problem Title</th>
                          <th className="py-2.5 px-3 w-24">Difficulty</th>
                          <th className="py-2.5 px-3 w-36 hidden md:table-cell">Category / Pattern</th>
                          <th className="py-2.5 px-3 w-24 hidden sm:table-cell">Source</th>
                          <th className="py-2.5 pl-3 pr-4 w-44 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-sm">
                        {catalogResult.items.map((entry) => {
                          const existingReady = readyByNumber.get(entry.number);
                          return (
                            <tr
                              key={`${entry.category}-${entry.number}-${entry.title}`}
                              className="hover:bg-slate-50/80 transition-colors"
                            >
                              <td className="py-2.5 pl-4 pr-3 font-mono text-xs font-semibold text-slate-600 tabular-nums">
                                #{entry.number}
                              </td>
                              <td className="py-2.5 px-3">
                                <div className="font-semibold text-slate-900 leading-snug">
                                  {entry.title}
                                </div>
                                {entry.tags.length > 0 && (
                                  <div className="text-[11px] text-slate-500 truncate max-w-md mt-0.5">
                                    {entry.tags.slice(0, 4).join(' · ')}
                                  </div>
                                )}
                              </td>
                              <td className="py-2.5 px-3 font-mono text-xs font-semibold">
                                <span
                                  className={
                                    entry.difficulty === 'Easy'
                                      ? 'text-emerald-700'
                                      : entry.difficulty === 'Medium'
                                      ? 'text-amber-700'
                                      : 'text-rose-700'
                                  }
                                >
                                  {entry.difficulty}
                                </span>
                              </td>
                              <td className="py-2.5 px-3 text-xs text-slate-600 hidden md:table-cell whitespace-nowrap">
                                {entry.category === 'Algorithms'
                                  ? getPatternLabel(entry.inferredPattern)
                                  : entry.category}
                              </td>
                              <td className="py-2.5 px-3 hidden sm:table-cell">
                                <a
                                  href={entry.githubSolutionUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-blue-700 transition-colors"
                                >
                                  <span>{getSourceLinkLabel(entry.category)}</span>
                                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                                </a>
                              </td>
                              <td className="py-2.5 pl-3 pr-4 text-right">
                                {existingReady ? (
                                  <button
                                    type="button"
                                    onClick={() => onSelectProblem(existingReady.id)}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 hover:bg-emerald-100 text-xs font-semibold transition-colors whitespace-nowrap"
                                  >
                                    <span>Open Visualizer</span>
                                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onGenerateWithQuery(
                                        `LeetCode ${entry.number}: ${entry.title}`,
                                        entry.rawSolutionUrl,
                                        `fishercoder1534/Leetcode #${entry.number}`
                                      )
                                    }
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 text-xs font-semibold transition-colors whitespace-nowrap"
                                  >
                                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>AI walkthrough</span>
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {catalogResult.items.map((entry) => {
                    const existingReady = readyByNumber.get(entry.number);
                    return (
                      <article
                        key={`${entry.category}-${entry.number}-${entry.title}`}
                        className="bg-white rounded-xl border border-slate-200 hover:border-slate-300 p-4 flex flex-col justify-between transition-colors"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 text-xs font-mono text-slate-500 tabular-nums">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-semibold text-slate-800">
                                #{entry.number}
                              </span>
                              <span aria-hidden="true">·</span>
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
                            {existingReady && (
                              <span className="text-[11px] font-semibold text-emerald-700">
                                Ready
                              </span>
                            )}
                          </div>

                          <h2 className="text-base font-bold text-slate-900 mt-1.5 leading-snug">
                            {entry.title}
                          </h2>

                          {entry.tags.length > 0 && (
                            <p className="text-xs text-slate-500 mt-1.5 truncate">
                              {entry.tags.slice(0, 4).join(' · ')}
                            </p>
                          )}
                        </div>

                        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                          <a
                            href={entry.githubSolutionUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-blue-700 transition-colors"
                          >
                            <span>{getSourceLinkLabel(entry.category)} Source</span>
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </a>

                          {existingReady ? (
                            <button
                              type="button"
                              onClick={() => onSelectProblem(existingReady.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 hover:bg-emerald-100 text-xs font-semibold transition-colors whitespace-nowrap"
                            >
                              <span>Open Visualizer</span>
                              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                onGenerateWithQuery(
                                  `LeetCode ${entry.number}: ${entry.title}`,
                                  entry.rawSolutionUrl,
                                  `fishercoder1534/Leetcode #${entry.number}`
                                )
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 text-xs font-semibold transition-colors whitespace-nowrap"
                            >
                              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>AI walkthrough</span>
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {/* Full Pagination Bar + Show All Shortcut */}
              {catalogResult.totalPages > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setCatalogPage(1)}
                      disabled={catalogResult.page <= 1}
                      aria-label="First page"
                      className="h-9 px-2.5 inline-flex items-center rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors"
                    >
                      <ChevronsLeft className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setCatalogPage((p) => Math.max(1, p - 1))}
                      disabled={catalogResult.page <= 1}
                      className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                      <span>Previous</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-slate-600 tabular-nums">
                      Page {catalogResult.page} of {catalogResult.totalPages} ·{' '}
                      {catalogResult.total.toLocaleString()} problems
                    </span>
                    <button
                      type="button"
                      onClick={() => setPageSize(3000)}
                      className="h-8 px-2.5 rounded-lg border border-blue-200 bg-blue-50 text-xs font-semibold text-blue-700 hover:bg-blue-100 transition-colors"
                    >
                      Show All {catalogResult.total.toLocaleString()}
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setCatalogPage((p) => Math.min(catalogResult.totalPages, p + 1))
                      }
                      disabled={catalogResult.page >= catalogResult.totalPages}
                      className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setCatalogPage(catalogResult.totalPages)}
                      disabled={catalogResult.page >= catalogResult.totalPages}
                      aria-label="Last page"
                      className="h-9 px-2.5 inline-flex items-center rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors"
                    >
                      <ChevronsRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
              <h2 className="text-lg font-semibold text-slate-900">
                No matching entry in fishercoder1534/Leetcode
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Try clearing filters or synthesize &ldquo;{searchQuery}&rdquo; directly with the agent.
              </p>
              <button
                type="button"
                onClick={() => onGenerateWithQuery(searchQuery)}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>Generate AI walkthrough</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Mode 2: Ready Visualizations */}
      {libraryMode === 'ready' && (
        <>
          {filteredReadyProblems.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredReadyProblems.map((prob) => {
                const isActive = prob.id === activeProblemId;
                return (
                  <article
                    key={prob.id}
                    className={`bg-white rounded-xl border p-5 flex flex-col justify-between transition-colors ${
                      isActive
                        ? 'border-blue-500 ring-1 ring-blue-500/20'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500 font-mono tabular-nums">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-semibold text-slate-700">
                            #{prob.number}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              prob.difficulty === 'Easy'
                                ? 'text-emerald-700 font-semibold'
                                : prob.difficulty === 'Medium'
                                ? 'text-amber-700 font-semibold'
                                : 'text-rose-700 font-semibold'
                            }
                          >
                            {prob.difficulty}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{getPatternLabel(prob.pattern)}</span>
                        </div>
                        {prob.isGenerated && (
                          <button
                            type="button"
                            onClick={() => onDeleteGenerated(prob.id)}
                            aria-label={`Delete generated problem ${prob.title}`}
                            className="p-1 text-slate-400 hover:text-rose-600 transition-colors rounded"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>

                      <h2 className="text-lg font-bold text-slate-900 mt-2 leading-snug">
                        {prob.title}
                      </h2>

                      <p className="text-xs font-medium text-blue-700 mt-1.5">
                        Metaphor: {prob.analogyTitle}
                      </p>
                      <p className="text-sm text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                        {prob.goalSummary}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                      <div className="font-mono text-xs text-slate-500 tabular-nums truncate">
                        {prob.timeComplexity} · {prob.totalSteps} steps
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectProblem(prob.id)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-600 ${
                          isActive
                            ? 'bg-slate-900 text-white hover:bg-slate-800'
                            : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                        }`}
                      >
                        <span>{isActive ? 'Open Active' : 'Visualize'}</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
              <h2 className="text-lg font-semibold text-slate-900">
                No ready visualization matches &ldquo;{searchQuery}&rdquo;
              </h2>
              <p className="text-sm text-slate-600 mt-1.5 max-w-md mx-auto">
                Browse all {FULL_FISHERCODER_CATALOG.length.toLocaleString()} fishercoder1534/Leetcode problems or generate an AI walkthrough for any problem.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setLibraryMode('fishercoder')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-50 transition-colors"
                >
                  <GitBranch className="w-4 h-4 text-blue-600" aria-hidden="true" />
                  <span>
                    Browse All {FULL_FISHERCODER_CATALOG.length.toLocaleString()} Problems
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onGenerateWithQuery(searchQuery)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
                >
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>Synthesize &ldquo;{searchQuery || 'New Problem'}&rdquo;</span>
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
