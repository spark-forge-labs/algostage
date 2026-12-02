import { useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Code2,
  ExternalLink,
  HelpCircle,
  Hammer,
  PlayCircle,
} from 'lucide-react';
import { getRoadmap } from '../content/roadmaps';
import { getPracticeProblem } from '../content/practice';
import type { Roadmap, RoadmapNode, RoadmapNodeKind } from '../content/types';
import { nodeKey, progress, useProgress } from '../lib/progress';
import { isNodeDone, roadmapStats } from '../lib/roadmapProgress';
import { href, navigate } from '../lib/router';
import { DifficultyBadge, EmptyState, ProgressBar, RichText } from '../components/ui';
import { Quiz } from '../components/Quiz';
import { ROADMAP_ACCENT, ROADMAP_ICON } from './RoadmapsPage';

const KIND_META: Record<RoadmapNodeKind, { label: string; Icon: typeof BookOpen; tone: string }> = {
  concept: { label: 'Learn', Icon: BookOpen, tone: 'text-blue-700 bg-blue-50 border-blue-200' },
  practice: { label: 'Practice', Icon: Code2, tone: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
  quiz: { label: 'Quiz', Icon: HelpCircle, tone: 'text-amber-700 bg-amber-50 border-amber-200' },
  project: { label: 'Project', Icon: Hammer, tone: 'text-violet-700 bg-violet-50 border-violet-200' },
};

export function RoadmapDetailPage({ roadmapId, nodeId }: { roadmapId: string; nodeId?: string }) {
  const roadmap = getRoadmap(roadmapId);
  const state = useProgress();

  const flat = useMemo(() => (roadmap ? roadmap.stages.flatMap((s) => s.nodes) : []), [roadmap]);
  const selected = nodeId ? flat.find((n) => n.id === nodeId) : undefined;

  useEffect(() => {
    // On small screens the panel replaces the list, so start it at the top.
    if (window.innerWidth < 1024) window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    if (roadmap) {
      progress.setLastVisited(
        `/roadmaps/${roadmap.id}${selected ? `/${selected.id}` : ''}`,
        selected ? `${roadmap.title}: ${selected.title}` : roadmap.title
      );
    }
  }, [roadmap, selected]);

  if (!roadmap) {
    return (
      <EmptyState title="Roadmap not found">
        <a className="text-blue-700 font-semibold hover:underline" href={href('/roadmaps')}>See all roadmaps</a>
      </EmptyState>
    );
  }

  const stats = roadmapStats(roadmap, state);
  const Icon = ROADMAP_ICON[roadmap.id];

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="max-w-2xl">
          <a href={href('/roadmaps')} className="text-xs font-semibold text-slate-500 hover:text-slate-800 inline-flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" /> All roadmaps
          </a>
          <div className="flex items-center gap-3 mt-2">
            <div className={`w-10 h-10 rounded-lg border flex items-center justify-center ${ROADMAP_ACCENT[roadmap.id]}`}>
              <Icon className="w-5 h-5" aria-hidden="true" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">{roadmap.title}</h1>
          </div>
          <p className="text-sm text-slate-600 mt-2">{roadmap.description}</p>
        </div>
        <div className="md:w-72 shrink-0">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700 tabular-nums mb-1.5">
            <span>{stats.done}/{stats.total} steps done</span>
            <span className="text-slate-500">~{stats.hours} hrs total</span>
          </div>
          <ProgressBar value={stats.done} total={stats.total} />
          {stats.nextNode && (
            <a
              href={href(`/roadmaps/${roadmap.id}/${stats.nextNode.id}`)}
              className="mt-3 w-full h-9 inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 text-xs font-semibold text-white hover:bg-slate-800"
            >
              {stats.done === 0 ? 'Start here' : 'Continue'}: {stats.nextNode.title}
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <ol className={`lg:col-span-5 space-y-4 ${selected ? 'hidden lg:block' : ''}`}>
          {roadmap.stages.map((stage, si) => {
            const stageDone = stage.nodes.filter((n) => isNodeDone(roadmap.id, n, state)).length;
            return (
              <li key={stage.id} className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Stage {si + 1}</div>
                    <h2 className="text-sm font-semibold text-slate-900">{stage.title}</h2>
                    <p className="text-xs text-slate-500 mt-0.5">{stage.description}</p>
                  </div>
                  <span className={`text-xs font-semibold tabular-nums shrink-0 ${stageDone === stage.nodes.length ? 'text-emerald-700' : 'text-slate-500'}`}>
                    {stageDone}/{stage.nodes.length}
                  </span>
                </div>
                <ul className="divide-y divide-slate-100">
                  {stage.nodes.map((node) => {
                    const done = isNodeDone(roadmap.id, node, state);
                    const meta = KIND_META[node.kind];
                    const isSel = selected?.id === node.id;
                    return (
                      <li key={node.id}>
                        <a
                          href={href(`/roadmaps/${roadmap.id}/${node.id}`)}
                          aria-current={isSel ? 'step' : undefined}
                          className={`flex items-center gap-3 px-4 py-2.5 transition-colors ${isSel ? 'bg-blue-50' : 'hover:bg-slate-50'}`}
                        >
                          {done ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-label="Done" />
                          ) : (
                            <Circle className="w-4 h-4 text-slate-300 shrink-0" aria-label="Not done" />
                          )}
                          <span className="flex-1 min-w-0 truncate text-sm font-medium text-slate-800">{node.title}</span>
                          <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${meta.tone}`}>{meta.label}</span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </li>
            );
          })}
        </ol>

        <div className={`lg:col-span-7 lg:sticky lg:top-20 ${selected ? '' : 'hidden lg:block'}`}>
          {selected ? (
            <NodePanel roadmap={roadmap} node={selected} flat={flat} />
          ) : (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
              Pick a step on the left to see what to learn, the best free material for it, and how to prove you've got it.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function NodePanel({ roadmap, node, flat }: { roadmap: Roadmap; node: RoadmapNode; flat: RoadmapNode[] }) {
  const state = useProgress();
  const key = nodeKey(roadmap.id, node.id);
  const done = isNodeDone(roadmap.id, node, state);
  const meta = KIND_META[node.kind];
  const idx = flat.findIndex((n) => n.id === node.id);
  const next = idx >= 0 && idx < flat.length - 1 ? flat[idx + 1] : null;
  const practice = (node.practiceIds ?? []).map((id) => getPracticeProblem(id)).filter(Boolean);
  const solvedCount = practice.filter((p) => p && state.solved[p.id]).length;

  return (
    <article className="rounded-xl border border-slate-200 bg-white overflow-hidden" aria-labelledby="node-title">
      <div className="px-5 py-4 border-b border-slate-200">
        <a href={href(`/roadmaps/${roadmap.id}`)} className="lg:hidden mb-2 text-xs font-semibold text-slate-500 inline-flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" /> Back to roadmap
        </a>
        <div className="flex flex-wrap items-center gap-2">
          <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border ${meta.tone}`}>
            <meta.Icon className="w-3.5 h-3.5" aria-hidden="true" /> {meta.label}
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-slate-500">
            <Clock className="w-3.5 h-3.5" aria-hidden="true" /> ~{node.estimatedHours}h
          </span>
          {done && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" /> Done
            </span>
          )}
        </div>
        <h2 id="node-title" className="mt-2 text-xl font-bold text-slate-900">{node.title}</h2>
      </div>

      <div className="p-5 space-y-6">
        <RichText text={node.summary} />

        {node.outcomes.length > 0 && (
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">You're done when you can</h3>
            <ul className="space-y-1.5">
              {node.outcomes.map((o, i) => (
                <li key={i} className="flex gap-2 text-sm text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{o}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {node.visualProblemId && (
          <a
            href={href(`/learn/${node.visualProblemId}`)}
            className="flex items-center gap-3 rounded-lg border border-blue-200 bg-blue-50 p-3 hover:bg-blue-100 transition-colors"
          >
            <PlayCircle className="w-8 h-8 text-blue-600 shrink-0" aria-hidden="true" />
            <div>
              <div className="text-sm font-semibold text-blue-900">Watch it run, step by step</div>
              <div className="text-xs text-blue-800">Animated walkthrough with narration and a live variable inspector.</div>
            </div>
          </a>
        )}

        {node.kind === 'practice' && practice.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Solve these</h3>
              <span className="text-xs font-semibold text-slate-600 tabular-nums">{solvedCount}/{practice.length} solved</span>
            </div>
            <ul className="rounded-lg border border-slate-200 divide-y divide-slate-100">
              {practice.map((p) =>
                p ? (
                  <li key={p.id}>
                    <a href={href(`/practice/${p.id}`)} className="flex items-center gap-3 px-3 py-2.5 hover:bg-slate-50">
                      {state.solved[p.id] ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-label="Solved" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-300 shrink-0" aria-label="Not solved" />
                      )}
                      <span className="flex-1 text-sm font-medium text-slate-800">{p.title}</span>
                      <DifficultyBadge difficulty={p.difficulty} />
                      <ArrowRight className="w-4 h-4 text-slate-400" aria-hidden="true" />
                    </a>
                  </li>
                ) : null
              )}
            </ul>
            <p className="mt-2 text-xs text-slate-500">This step completes automatically when every problem passes.</p>
          </section>
        )}

        {node.quiz && node.quiz.length > 0 && (
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">
              {node.kind === 'quiz' ? 'Quiz' : 'Quick check'}
            </h3>
            <Quiz
              key={key}
              questions={node.quiz}
              bestScore={state.quizScores[key]}
              onFinish={(correct, total) => {
                const prev = progress.get().quizScores[key];
                if (!prev || correct / total >= prev.correct / prev.total) progress.recordQuiz(key, correct, total);
              }}
            />
          </section>
        )}

        {node.projectBrief && (
          <section className="rounded-lg border border-violet-200 bg-violet-50/50 p-4">
            <h3 className="text-sm font-semibold text-violet-900">Build it</h3>
            <p className="mt-1 text-sm text-slate-700">{node.projectBrief.goal}</p>
            <h4 className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Requirements</h4>
            <ul className="mt-1 list-disc pl-5 space-y-1 text-sm text-slate-700">
              {node.projectBrief.requirements.map((r, i) => <li key={i}>{r}</li>)}
            </ul>
            {node.projectBrief.stretch && node.projectBrief.stretch.length > 0 && (
              <>
                <h4 className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Stretch goals</h4>
                <ul className="mt-1 list-disc pl-5 space-y-1 text-sm text-slate-700">
                  {node.projectBrief.stretch.map((r, i) => <li key={i}>{r}</li>)}
                </ul>
              </>
            )}
          </section>
        )}

        {node.resources.length > 0 && (
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">Free resources</h3>
            <ul className="space-y-1.5">
              {node.resources.map((r, i) => (
                <li key={i}>
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-sm hover:bg-slate-50"
                  >
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 w-14 shrink-0">{r.type}</span>
                    <span className="flex-1 font-medium text-slate-800">{r.title}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200">
          {node.kind === 'concept' || node.kind === 'project' ? (
            <button
              type="button"
              onClick={() => progress.setNodeDone(key, !done)}
              className={`h-9 px-4 inline-flex items-center gap-1.5 rounded-lg text-sm font-semibold ${
                done
                  ? 'border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              {done ? 'Marked as done' : node.kind === 'project' ? "I've built it" : "I've got this"}
            </button>
          ) : (
            <span className="text-xs text-slate-500">
              {node.kind === 'quiz' ? 'Pass the quiz to complete this step.' : ''}
            </span>
          )}
          {next && (
            <button
              type="button"
              onClick={() => navigate(`/roadmaps/${roadmap.id}/${next.id}`)}
              className="h-9 px-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              Next: {next.title} <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
