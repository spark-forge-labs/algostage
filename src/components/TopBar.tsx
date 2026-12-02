import { CheckCircle2, Sparkles } from 'lucide-react';
import { href } from '../lib/router';
import { isProblemDone, useProgress } from '../lib/progress';
import { SHEET_PROBLEM_IDS } from '../content/sheet';

export type Section = 'home' | 'sheet' | 'leetcode' | 'learn' | 'practice' | 'roadmaps' | 'catalog';

interface TopBarProps {
  section: Section;
  onOpenSynthesize: () => void;
}

const NAV: Array<{ id: Exclude<Section, 'home'>; label: string; path: string; also?: Section[] }> = [
  { id: 'sheet', label: 'DSA Sheet', path: '/sheet', also: ['practice'] },
  { id: 'leetcode', label: 'LeetCode', path: '/leetcode', also: ['catalog'] },
  { id: 'roadmaps', label: 'Roadmaps', path: '/roadmaps' },
  { id: 'learn', label: 'Walkthroughs', path: '/learn' },
];

export function TopBar({ section, onOpenSynthesize }: TopBarProps) {
  const state = useProgress();
  const doneCount = SHEET_PROBLEM_IDS.filter((id) => isProblemDone(state, id)).length;

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-6">
        <a
          href={href('/')}
          className="font-display text-base sm:text-xl font-bold tracking-tight text-slate-900 hover:text-blue-600 transition-colors whitespace-nowrap shrink-0 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          AlgoStage
        </a>

        <nav aria-label="Primary" className="flex items-center gap-3 sm:gap-7 text-xs sm:text-sm font-medium overflow-x-auto">
          {NAV.map((item) => {
            const isActive = section === item.id || Boolean(item.also?.includes(section));
            return (
              <a
                key={item.id}
                href={href(item.path)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                  isActive ? 'text-slate-900 font-semibold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
                {isActive && <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 bg-blue-600" />}
              </a>
            );
          })}
        </nav>

        <div className="shrink-0 flex items-center gap-2">
          <a
            href={href('/sheet')}
            title="Sheet problems done (saved in this browser)"
            className="hidden md:inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-emerald-200 bg-emerald-50 text-xs font-semibold text-emerald-800 tabular-nums"
          >
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            {doneCount}/{SHEET_PROBLEM_IDS.length} done
          </a>
          <button
            type="button"
            onClick={onOpenSynthesize}
            className="inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3.5 text-xs sm:text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 active:bg-blue-800 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="sm:hidden">AI</span>
            <span className="hidden sm:inline">AI walkthrough</span>
          </button>
        </div>
      </div>
    </header>
  );
}
