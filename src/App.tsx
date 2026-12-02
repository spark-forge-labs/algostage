import { ReactElement, useCallback, useEffect, useMemo, useState } from 'react';
import { CANONICAL_PROBLEMS } from './data/problems';
import { AlgorithmProblem, AlgorithmProblemInit } from './engine/types';
import { validateAndHydrateProblem } from './engine/skillSpec';
import { generateStandaloneHtml } from './engine/htmlExporter';
import { Section, TopBar } from './components/TopBar';
import { ProblemLibrary } from './components/ProblemLibrary';
import { SynthesizeModal } from './components/SynthesizeModal';
import { EmptyState } from './components/ui';
import { HomePage } from './pages/HomePage';
import { LearnPage } from './pages/LearnPage';
import { SheetPage } from './pages/SheetPage';
import { LeetCodePage } from './pages/LeetCodePage';
import { PracticeWorkspacePage } from './pages/PracticeWorkspacePage';
import { RoadmapsPage } from './pages/RoadmapsPage';
import { RoadmapDetailPage } from './pages/RoadmapDetailPage';
import { href, navigate, useRoute } from './lib/router';

const STORAGE_KEY = 'algostage_generated_problems_v1';

function loadSavedGeneratedProblems(): AlgorithmProblem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as AlgorithmProblemInit[];
    if (!Array.isArray(parsed)) return [];
    const out: AlgorithmProblem[] = [];
    for (const item of parsed) {
      try {
        out.push(validateAndHydrateProblem({ ...item, isGenerated: true }));
      } catch {
        // Skip a corrupt entry instead of losing all of them.
      }
    }
    return out;
  } catch {
    return [];
  }
}

const SECTIONS: Section[] = ['sheet', 'leetcode', 'learn', 'practice', 'roadmaps', 'catalog'];

export default function App() {
  const route = useRoute();
  const [generatedProblems, setGeneratedProblems] = useState<AlgorithmProblem[]>(loadSavedGeneratedProblems);
  const allProblems = useMemo(() => [...generatedProblems, ...CANONICAL_PROBLEMS], [generatedProblems]);

  const [modal, setModal] = useState<{ open: boolean; query: string; rawUrl: string; label: string }>({
    open: false,
    query: '',
    rawUrl: '',
    label: '',
  });
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(generatedProblems.map((p) => p.toJSON())));
    } catch {
      // Ignore storage quota issues
    }
  }, [generatedProblems]);

  // Scroll to top when moving between sections or items (not between roadmap steps).
  const scrollKey = route.slice(0, route[0] === 'roadmaps' ? 2 : 3).join('/');
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [scrollKey]);

  const openSynthesize = useCallback((query = '', rawUrl = '', label = '') => {
    setModal({ open: true, query, rawUrl, label });
  }, []);

  const handleExportStandaloneHtml = useCallback((problem: AlgorithmProblem) => {
    const html = generateStandaloneHtml(problem);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leetcode-${problem.number}-${problem.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setExportNotice(`Exported a standalone HTML walkthrough for #${problem.number} ${problem.title}`);
    setTimeout(() => setExportNotice(null), 3200);
  }, []);

  const handleSynthesized = useCallback((newProblem: AlgorithmProblem) => {
    setGeneratedProblems((prev) => [newProblem, ...prev]);
    navigate(`/learn/${newProblem.id}`);
  }, []);

  const handleDeleteGenerated = useCallback((problemId: string) => {
    setGeneratedProblems((prev) => prev.filter((p) => p.id !== problemId));
  }, []);

  const section: Section = SECTIONS.includes(route[0] as Section) ? (route[0] as Section) : 'home';

  let page: ReactElement;
  switch (section) {
    case 'learn': {
      const problem = route[1] ? allProblems.find((p) => p.id === route[1]) : CANONICAL_PROBLEMS[0];
      page = problem ? (
        <LearnPage
          problem={problem}
          allProblems={allProblems}
          onOpenSynthesize={openSynthesize}
          onExportHtml={handleExportStandaloneHtml}
        />
      ) : (
        <EmptyState title="Walkthrough not found">
          It may have been an AI-generated walkthrough saved in another browser.{' '}
          <a className="text-blue-700 font-semibold hover:underline" href={href('/learn')}>Open the first walkthrough</a>
        </EmptyState>
      );
      break;
    }
    case 'sheet':
      page = <SheetPage />;
      break;
    case 'leetcode':
      page = <LeetCodePage numberParam={route[1]} />;
      break;
    case 'practice':
      page = route[1] ? <PracticeWorkspacePage problemId={route[1]} /> : <SheetPage />;
      break;
    case 'roadmaps':
      page = route[1] ? <RoadmapDetailPage roadmapId={route[1]} nodeId={route[2]} /> : <RoadmapsPage />;
      break;
    case 'catalog':
      page = (
        <ProblemLibrary
          problems={allProblems}
          activeProblemId={route[1] ?? ''}
          onSelectProblem={(id) => navigate(`/learn/${id}`)}
          onDeleteGenerated={handleDeleteGenerated}
          onGenerateWithQuery={(q, rawUrl, label) => openSynthesize(q ?? '', rawUrl ?? '', label ?? '')}
        />
      );
      break;
    default:
      page = <HomePage />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      <TopBar section={section} onOpenSynthesize={() => openSynthesize('')} />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-4 sm:py-5">
        {exportNotice && (
          <div role="status" className="mb-4 px-4 py-2.5 rounded-lg border border-emerald-200 bg-emerald-50 text-xs font-semibold text-emerald-800">
            {exportNotice}
          </div>
        )}
        {page}
      </main>

      <SynthesizeModal
        isOpen={modal.open}
        initialQuery={modal.query}
        rawSolutionUrl={modal.rawUrl || undefined}
        sourceLabel={modal.label || undefined}
        onClose={() => setModal((m) => ({ ...m, open: false }))}
        onSynthesized={handleSynthesized}
      />
    </div>
  );
}
