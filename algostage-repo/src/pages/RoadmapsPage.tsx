import { ArrowRight, BrainCircuit, Code2, Globe } from 'lucide-react';
import { ROADMAPS } from '../content/roadmaps';
import type { Roadmap } from '../content/types';
import { useProgress } from '../lib/progress';
import { roadmapStats } from '../lib/roadmapProgress';
import { href } from '../lib/router';
import { ProgressBar } from '../components/ui';

export const ROADMAP_ICON: Record<Roadmap['id'], typeof Code2> = {
  dsa: Code2,
  'ai-ml': BrainCircuit,
  'web-dev': Globe,
};

export const ROADMAP_ACCENT: Record<Roadmap['id'], string> = {
  dsa: 'text-blue-700 bg-blue-50 border-blue-200',
  'ai-ml': 'text-violet-700 bg-violet-50 border-violet-200',
  'web-dev': 'text-teal-700 bg-teal-50 border-teal-200',
};

export function RoadmapCard({ roadmap }: { roadmap: Roadmap }) {
  const state = useProgress();
  const stats = roadmapStats(roadmap, state);
  const Icon = ROADMAP_ICON[roadmap.id];
  const started = stats.done > 0;
  return (
    <a
      href={href(`/roadmaps/${roadmap.id}`)}
      className="group flex flex-col rounded-xl border border-slate-200 bg-white p-5 hover:border-slate-300 hover:shadow-sm transition-all"
    >
      <div className={`w-10 h-10 rounded-lg border flex items-center justify-center ${ROADMAP_ACCENT[roadmap.id]}`}>
        <Icon className="w-5 h-5" aria-hidden="true" />
      </div>
      <h2 className="mt-4 text-lg font-bold text-slate-900">{roadmap.title}</h2>
      <p className="mt-1 text-sm text-slate-600 flex-1">{roadmap.tagline}</p>
      <div className="mt-4 text-xs text-slate-500 tabular-nums">
        {roadmap.stages.length} stages · {stats.total} steps · ~{roadmap.estimatedWeeks} weeks
      </div>
      <div className="mt-2 flex items-center gap-3">
        <ProgressBar value={stats.done} total={stats.total} />
        <span className="text-xs font-semibold text-slate-700 tabular-nums">{stats.done}/{stats.total}</span>
      </div>
      <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-blue-700 group-hover:gap-2 transition-all">
        {started ? 'Continue' : 'Start roadmap'} <ArrowRight className="w-4 h-4" aria-hidden="true" />
      </span>
    </a>
  );
}

export function RoadmapsPage() {
  return (
    <section className="space-y-6" aria-labelledby="roadmaps-title">
      <div className="max-w-2xl">
        <h1 id="roadmaps-title" className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">Roadmaps</h1>
        <p className="text-sm text-slate-600 mt-1">
          Step-by-step paths with a clear finish line. Each step tells you what to learn and why, links free material
          that's worth your time, and ends with something you actually do: solve problems, pass a quiz, or ship a project.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {ROADMAPS.map((r) => (
          <RoadmapCard key={r.id} roadmap={r} />
        ))}
      </div>
    </section>
  );
}
