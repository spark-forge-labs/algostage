import { useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CircleAlert,
  Layers,
  Search,
} from 'lucide-react';
import {
  AlgorithmProblem,
  AnchorPort,
  DataFlowEdge,
  ExecutionStep,
  ItemVisualState,
  TreeNodeVisual,
} from '../engine/types';
import { getPhaseTone } from '../engine/skillSpec';

interface DiagramStageProps {
  problem: AlgorithmProblem;
  step: ExecutionStep;
}

interface ComputedEdge {
  id: string;
  d: string;
  labelX: number;
  labelY: number;
  color: string;
  label: string;
}

function getAnchorPoint(
  el: HTMLElement,
  stageRect: DOMRect,
  port: AnchorPort = 'center'
): { x: number; y: number } {
  const rect = el.getBoundingClientRect();
  const cx = rect.left - stageRect.left + rect.width / 2;
  const cy = rect.top - stageRect.top + rect.height / 2;
  switch (port) {
    case 'top':
      return { x: cx, y: rect.top - stageRect.top };
    case 'bottom':
      return { x: cx, y: rect.bottom - stageRect.top };
    case 'left':
      return { x: rect.left - stageRect.left, y: cy };
    case 'right':
      return { x: rect.right - stageRect.left, y: cy };
    default:
      return { x: cx, y: cy };
  }
}

function itemStateClasses(state: ItemVisualState): string {
  switch (state) {
    case 'matched':
      return 'bg-emerald-50 border-emerald-500 text-emerald-900 ring-2 ring-emerald-500/25 -translate-y-0.5 shadow-md';
    case 'active':
      return 'bg-blue-50 border-blue-600 text-blue-950 ring-2 ring-blue-600/25 -translate-y-0.5 shadow-md';
    case 'highlight':
      return 'bg-amber-50 border-amber-500 text-amber-950 ring-2 ring-amber-500/25 -translate-y-0.5 shadow-sm';
    case 'window':
      return 'bg-sky-50 border-sky-400 text-sky-950';
    case 'visited':
      return 'bg-slate-100 border-slate-300 text-slate-700';
    case 'eliminated':
      return 'bg-slate-50 border-slate-200 text-slate-400 line-through opacity-55';
    default:
      return 'bg-white border-slate-300 text-slate-900';
  }
}

function treeNodeClasses(state: TreeNodeVisual['state']): string {
  switch (state) {
    case 'active':
      return 'bg-blue-600 border-blue-700 text-white shadow-sm';
    case 'queued':
      return 'bg-amber-50 border-amber-500 text-amber-950';
    case 'visited':
      return 'bg-emerald-50 border-emerald-500 text-emerald-900';
    default:
      return 'bg-white border-slate-300 text-slate-900';
  }
}

function secondaryEntryClasses(state?: string): string {
  switch (state) {
    case 'matched':
      return 'bg-emerald-50 border-emerald-400 text-emerald-900';
    case 'new':
      return 'bg-teal-50 border-teal-400 text-teal-950';
    case 'highlight':
      return 'bg-rose-50 border-rose-400 text-rose-900';
    case 'active':
      return 'bg-blue-50 border-blue-400 text-blue-950';
    default:
      return 'bg-slate-50 border-slate-200 text-slate-800';
  }
}

/**
 * LAYER 2: Polymorphic Layman Diagram Stage + SVG DataFlowOverlay
 */
export function DiagramStage({ problem, step }: DiagramStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState<ComputedEdge[]>([]);
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });

  const vs = step.visualState;
  const phaseTone = getPhaseTone(step.phase);

  useLayoutEffect(() => {
    const computeEdges = () => {
      const stageEl = stageRef.current;
      if (!stageEl) return;
      const stageRect = stageEl.getBoundingClientRect();
      setStageSize({ width: stageRect.width, height: stageRect.height });

      const resolveNode = (nodeId: string): HTMLElement | null => {
        const direct = stageEl.querySelector<HTMLElement>(
          `[data-node-id="${CSS.escape(nodeId)}"]`
        );
        if (direct) return direct;
        if (nodeId.startsWith('item-') || nodeId.startsWith('tree-')) {
          return stageEl.querySelector<HTMLElement>('[data-node-id="primary"]');
        }
        return (
          stageEl.querySelector<HTMLElement>('[data-node-id="workbench"]') ??
          stageEl.querySelector<HTMLElement>('[data-node-id="secondary"]')
        );
      };

      const nextEdges: ComputedEdge[] = [];
      (step.activeEdges as readonly DataFlowEdge[]).forEach((edge, idx) => {
        const fromEl = resolveNode(edge.from);
        const toEl = resolveNode(edge.to);
        if (!fromEl || !toEl || fromEl === toEl) return;

        const isHorizontalPair =
          (edge.from === 'workbench' && edge.to === 'secondary') ||
          (edge.from === 'secondary' && edge.to === 'workbench');

        let p1: { x: number; y: number };
        let p2: { x: number; y: number };
        let d: string;
        let labelX: number;
        let labelY: number;

        if (isHorizontalPair) {
          // Arch cleanly above the top edges of Workbench & Secondary cards into the open dot-grid channel
          p1 = getAnchorPoint(fromEl, stageRect, 'top');
          p2 = getAnchorPoint(toEl, stageRect, 'top');
          const apexY = Math.min(p1.y, p2.y) - 34;
          const c1x = p1.x + (p2.x - p1.x) * 0.28;
          const c2x = p1.x + (p2.x - p1.x) * 0.72;
          d = `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} C ${c1x.toFixed(1)} ${apexY.toFixed(1)}, ${c2x.toFixed(1)} ${apexY.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
          labelX = (p1.x + p2.x) / 2;
          labelY = apexY + 4;
        } else {
          p1 = getAnchorPoint(fromEl, stageRect, edge.fromPort ?? 'bottom');
          p2 = getAnchorPoint(toEl, stageRect, edge.toPort ?? 'top');
          const dx = p2.x - p1.x;
          const dy = p2.y - p1.y;
          const c1x = p1.x + dx * 0.25;
          const c1y = p1.y + dy * 0.55;
          const c2x = p1.x + dx * 0.75;
          const c2y = p1.y + dy * 0.45;
          d = `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
          labelX = (p1.x + p2.x) / 2;
          labelY = (p1.y + p2.y) / 2 - 4;
        }

        nextEdges.push({
          id: `edge-${step.id}-${idx}`,
          d,
          labelX,
          labelY,
          color: edge.color || '#2563EB',
          label: edge.label,
        });
      });

      setEdges(nextEdges);
    };

    const raf = requestAnimationFrame(computeEdges);
    const stageEl = stageRef.current;
    const observer =
      typeof ResizeObserver !== 'undefined' && stageEl
        ? new ResizeObserver(() => requestAnimationFrame(computeEdges))
        : null;
    if (observer && stageEl) {
      observer.observe(stageEl);
    }

    return () => {
      cancelAnimationFrame(raf);
      observer?.disconnect();
    };
  }, [problem.id, step]);

  const pointersByIndex = new Map<number, Array<{ name: string; color: string }>>();
  (vs.pointers ?? []).forEach((ptr) => {
    const existing = pointersByIndex.get(ptr.targetIndex) ?? [];
    existing.push({ name: ptr.name, color: ptr.color });
    pointersByIndex.set(ptr.targetIndex, existing);
  });

  const renderPrimaryNode = () => {
    // Pattern: Binary Tree Canvas
    if (problem.pattern === 'tree_traversal' && vs.treeNodes && vs.treeNodes.length > 0) {
      const nodeMap = new Map(vs.treeNodes.map((n) => [n.id, n]));
      return (
        <div
          data-node-id="primary"
          className="relative z-10 bg-white/95 border border-slate-200 rounded-xl p-4"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-600">
              {vs.stageLabel || 'Binary Tree'}
            </span>
            <span className="text-xs text-slate-500">
              Queued · Active · Visited
            </span>
          </div>
          <div className="relative h-52 w-full">
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              {vs.treeNodes.map((node) => {
                const lines: Array<{ to: TreeNodeVisual; key: string }> = [];
                if (node.leftId && nodeMap.has(node.leftId)) {
                  lines.push({ to: nodeMap.get(node.leftId)!, key: `${node.id}-L` });
                }
                if (node.rightId && nodeMap.has(node.rightId)) {
                  lines.push({ to: nodeMap.get(node.rightId)!, key: `${node.id}-R` });
                }
                return lines.map(({ to, key }) => (
                  <line
                    key={key}
                    x1={node.x}
                    y1={node.y}
                    x2={to.x}
                    y2={to.y}
                    stroke="#CBD5E1"
                    strokeWidth="0.9"
                  />
                ));
              })}
            </svg>
            {vs.treeNodes.map((node) => (
              <div
                key={node.id}
                data-node-id={node.id}
                style={{ left: `${node.x}%`, top: `${node.y}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full border-2 flex items-center justify-center font-mono text-sm font-semibold transition-all duration-200 ${treeNodeClasses(
                  node.state
                )}`}
              >
                {node.value}
              </div>
            ))}
          </div>
        </div>
      );
    }

    // Pattern: Two Pointers Wall Bars (Container With Most Water)
    if (
      problem.pattern === 'two_pointers' &&
      vs.items &&
      vs.items.some((item) => typeof item.barHeight === 'number')
    ) {
      return (
        <div
          data-node-id="primary"
          className="relative z-10 bg-white/95 border border-slate-200 rounded-xl p-4"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-600">
              {vs.stageLabel || 'Wall Heights'}
            </span>
            <span className="text-xs font-mono text-slate-500">
              Scouts step inward from outer walls
            </span>
          </div>
          <div className="grid grid-cols-6 gap-3 items-end h-44 pt-4 px-2">
            {vs.items.map((item) => {
              const ptrs = pointersByIndex.get(item.index) ?? [];
              const heightPct = Math.max(14, item.barHeight ?? 50);
              const barColor =
                item.state === 'matched'
                  ? 'bg-emerald-500 border-emerald-600 text-white'
                  : item.state === 'active'
                  ? 'bg-blue-600 border-blue-700 text-white'
                  : item.state === 'highlight'
                  ? 'bg-amber-500 border-amber-600 text-white'
                  : item.state === 'window'
                  ? 'bg-sky-200 border-sky-400 text-sky-900'
                  : item.state === 'eliminated'
                  ? 'bg-slate-100 border-slate-200 text-slate-400'
                  : 'bg-slate-200 border-slate-300 text-slate-800';

              return (
                <div
                  key={item.id}
                  className="flex flex-col items-center justify-end h-full"
                >
                  <div
                    data-node-id={item.id}
                    style={{ height: `${heightPct}%` }}
                    className={`w-full max-w-[46px] rounded-t-md border flex items-start justify-center pt-1.5 font-mono text-xs font-semibold transition-all duration-200 ${barColor}`}
                  >
                    {item.value}
                  </div>
                  <div className="mt-1.5 text-[11px] font-mono text-slate-500">
                    [{item.index}]
                  </div>
                  <div className="h-5 flex items-center gap-1 mt-0.5">
                    {ptrs.map((p) => (
                      <span
                        key={p.name}
                        style={{ color: p.color }}
                        className="font-mono text-[11px] font-bold"
                      >
                        ▲{p.name}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    // Pattern: Linked List Train Cars
    if (problem.pattern === 'linked_list' && vs.items) {
      const edgeList = vs.linkedEdges ?? [];
      return (
        <div
          data-node-id="primary"
          className="relative z-10 bg-white/95 border border-slate-200 rounded-xl p-4"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold text-slate-600">
              {vs.stageLabel || 'Linked Train Cars'}
            </span>
            <span className="text-xs font-mono text-slate-500">
              Coupling arrows flip in-place
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-y-4 gap-x-1 py-2">
            {vs.items.map((item, idx) => {
              const ptrs = pointersByIndex.get(item.index) ?? [];
              const forwardEdge = edgeList.find(
                (e) => e.fromIndex === idx && e.toIndex === idx + 1 && !e.reversed
              );
              const reverseEdge = edgeList.find(
                (e) => e.fromIndex === idx + 1 && e.toIndex === idx && e.reversed
              );

              return (
                <div key={item.id} className="flex items-center">
                  <div className="flex flex-col items-center">
                    <div
                      data-node-id={item.id}
                      className={`w-14 h-14 rounded-lg border-2 flex flex-col items-center justify-center font-mono transition-all duration-200 ${itemStateClasses(
                        item.state
                      )}`}
                    >
                      <span className="text-base font-bold">{item.value}</span>
                      <span className="text-[10px] opacity-70">node</span>
                    </div>
                    <div className="min-h-[20px] mt-1.5 flex items-center gap-1.5">
                      {ptrs.map((p) => (
                        <span
                          key={p.name}
                          style={{ color: p.color }}
                          className="font-mono text-[11px] font-bold"
                        >
                          {p.name}
                        </span>
                      ))}
                    </div>
                  </div>

                  {idx < vs.items!.length - 1 && (
                    <div className="w-9 flex items-center justify-center pb-5">
                      {reverseEdge ? (
                        <ArrowLeft
                          className={`w-5 h-5 ${
                            reverseEdge.active ? 'text-emerald-600' : 'text-teal-600'
                          }`}
                          aria-label="Reversed link pointing left"
                        />
                      ) : forwardEdge ? (
                        <ArrowRight
                          className="w-5 h-5 text-slate-400"
                          aria-label="Original link pointing right"
                        />
                      ) : (
                        <span
                          className="text-xs font-mono text-slate-300"
                          aria-label="Uncoupled link"
                        >
                          ✕
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    // Default Sequence / Hash Map / Stack Conveyor / Sliding Window / Binary Search / DP Stones
    const items = vs.items ?? [];
    return (
      <div
        data-node-id="primary"
        className="relative z-10 bg-white/95 border border-slate-200 rounded-xl p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
          <span className="text-xs font-semibold text-slate-600">
            {vs.stageLabel || 'Input Sequence'}
          </span>
          {vs.windowRange && (
            <span className="font-mono text-xs font-medium text-blue-700">
              {vs.windowRange.label}
              {vs.windowRange.bestLabel ? ` · ${vs.windowRange.bestLabel}` : ''}
            </span>
          )}
          {vs.dpDependencies && vs.dpDependencies.length > 0 && (
            <span className="font-mono text-xs font-medium text-teal-700">
              {vs.dpDependencies
                .map((d) => `dp[${d.fromIndex}] → dp[${d.toIndex}]`)
                .join(' · ')}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-start justify-center gap-2.5 py-1">
          {items.map((item) => {
            const ptrs = pointersByIndex.get(item.index) ?? [];
            const inWindow =
              vs.windowRange &&
              item.index >= vs.windowRange.left &&
              item.index <= vs.windowRange.right;

            return (
              <div key={item.id} className="flex flex-col items-center">
                <div
                  data-node-id={item.id}
                  className={`min-w-[52px] h-14 px-2.5 rounded-lg border-2 flex flex-col items-center justify-center font-mono transition-all duration-200 ${itemStateClasses(
                    item.state
                  )} ${inWindow ? 'shadow-sm' : ''}`}
                >
                  <span className="text-base font-bold leading-none">
                    {item.value}
                  </span>
                  <span className="text-[10px] mt-1 opacity-70 tabular-nums">
                    {item.label ?? `[${item.index}]`}
                  </span>
                </div>
                <div className="min-h-[20px] mt-1 flex flex-wrap justify-center gap-1">
                  {ptrs.map((p) => (
                    <span
                      key={p.name}
                      style={{ color: p.color }}
                      className="font-mono text-[11px] font-bold leading-tight"
                    >
                      ▲{p.name}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const wb = vs.workbench;
  const sec = vs.secondary;

  return (
    <section
      aria-label="Layman visual diagram frame"
      className="h-full bg-white border border-slate-200 rounded-xl flex flex-col overflow-hidden"
    >
      {/* Frame Header & Metaphor Context */}
      <div className="px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Layers className="w-3.5 h-3.5 text-blue-600 shrink-0" aria-hidden="true" />
            <span>Visual Mental Model</span>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-slate-700 truncate">
              {problem.analogyTitle}
            </span>
          </div>
          <p className="text-sm text-slate-600 mt-1 leading-relaxed">
            {problem.analogyText}
          </p>
        </div>
        <div
          className={`shrink-0 px-2.5 py-1 rounded-md border font-mono text-xs font-semibold ${phaseTone.bg} ${phaseTone.border} ${phaseTone.text}`}
        >
          {step.phase}
        </div>
      </div>

      {/* Interactive Dot-Grid Stage + SVG DataFlowOverlay */}
      <div
        ref={stageRef}
        data-testid="diagram-stage"
        className="relative flex-1 min-h-[310px] p-4 sm:p-5 diagram-grid-bg flex flex-col justify-between gap-9"
      >
        {/* SVG DataFlowOverlay (Layer 2) */}
        <svg
          aria-hidden="true"
          width={stageSize.width}
          height={stageSize.height}
          className="pointer-events-none absolute inset-0 w-full h-full z-20 overflow-visible"
        >
          <defs>
            <filter id="flow-glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="2.4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            {edges.map((edge) => (
              <marker
                key={`marker-${edge.id}`}
                id={`arrow-${edge.id}`}
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="5.5"
                markerHeight="5.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill={edge.color} />
              </marker>
            ))}
          </defs>
          {edges.map((edge) => (
            <g key={edge.id}>
              {/* Soft halo under-stroke */}
              <path
                d={edge.d}
                fill="none"
                stroke={edge.color}
                strokeWidth="6"
                strokeLinecap="round"
                opacity="0.14"
              />
              <path
                id={edge.id}
                d={edge.d}
                fill="none"
                stroke={edge.color}
                strokeWidth="2.35"
                strokeDasharray="6 4"
                markerEnd={`url(#arrow-${edge.id})`}
                className="animate-dash-flow"
                opacity="0.92"
              />
              {/* Dual staggered luminous data packets */}
              <circle r="4.8" fill={edge.color} filter="url(#flow-glow)">
                <animateMotion dur="1.35s" begin="0s" repeatCount="indefinite">
                  <mpath href={`#${edge.id}`} />
                </animateMotion>
              </circle>
              <circle r="3.4" fill="#FFFFFF" stroke={edge.color} strokeWidth="1.6">
                <animateMotion dur="1.35s" begin="0.675s" repeatCount="indefinite">
                  <mpath href={`#${edge.id}`} />
                </animateMotion>
              </circle>
              <g transform={`translate(${edge.labelX}, ${edge.labelY})`}>
                <rect
                  x={-Math.max(36, edge.label.length * 3.8 + 8)}
                  y="-11"
                  width={Math.max(72, edge.label.length * 7.6 + 16)}
                  height="20"
                  rx="5"
                  fill="#FFFFFF"
                  stroke={edge.color}
                  strokeWidth="1.25"
                />
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={edge.color}
                  fontSize="10.5"
                  fontWeight="600"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {edge.label}
                </text>
              </g>
            </g>
          ))}
        </svg>

        {/* Primary Diagram Node */}
        {renderPrimaryNode()}

        {/* Secondary Operational Nodes (Workbench + Memory Structure) */}
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Calculation / Decision Workbench */}
          <div
            data-node-id="workbench"
            className={`rounded-xl border p-4 bg-white/95 transition-colors duration-200 ${
              wb?.status === 'hit'
                ? 'border-emerald-400 bg-emerald-50/40'
                : wb?.status === 'miss'
                ? 'border-rose-300 bg-rose-50/40'
                : wb?.status === 'checking'
                ? 'border-amber-300 bg-amber-50/30'
                : 'border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-semibold text-slate-600">
                {wb?.title || 'Operation Desk'}
              </span>
              {wb?.verdict && (
                <span
                  className={`inline-flex items-center gap-1 font-mono text-[11px] font-semibold ${
                    wb.status === 'hit'
                      ? 'text-emerald-700'
                      : wb.status === 'miss'
                      ? 'text-rose-700'
                      : 'text-amber-700'
                  }`}
                >
                  {wb.status === 'hit' ? (
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : wb.status === 'miss' ? (
                    <CircleAlert className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Search className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  {wb.verdict}
                </span>
              )}
            </div>
            <div className="font-mono text-sm font-semibold text-slate-900">
              {wb?.expression || '—'}
            </div>
            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
              {wb?.result || 'Evaluating step state'}
            </p>
          </div>

          {/* Auxiliary Memory Structure (HashMap / Stack / Queue / Stats) */}
          <div
            data-node-id="secondary"
            className="rounded-xl border border-slate-200 bg-white/95 p-4"
          >
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="text-xs font-semibold text-slate-600">
                {sec?.title || 'Memory Notebook'}
              </span>
              {sec?.subtitle && (
                <span className="text-[11px] text-slate-400">
                  {sec.subtitle}
                </span>
              )}
            </div>
            {sec && sec.entries.length > 0 ? (
              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                {sec.entries.map((entry, idx) => (
                  <div
                    key={`${entry.key}-${idx}`}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-md border font-mono text-xs transition-colors ${secondaryEntryClasses(
                      entry.state
                    )}`}
                  >
                    <span className="font-medium">{entry.key}</span>
                    <span className="font-semibold tabular-nums">
                      {entry.value}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-16 rounded-lg border border-dashed border-slate-200 flex items-center justify-center text-xs text-slate-400 font-mono">
                Empty
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Layman Plain-English Story Banner */}
      <div
        className={`px-5 py-4 border-t transition-colors ${
          step.isSuccess
            ? 'bg-emerald-50/70 border-emerald-200'
            : 'bg-slate-50 border-slate-200'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-slate-500 mb-1">
              In Plain English
            </div>
            <p
              data-testid="layman-note"
              className="text-sm font-medium text-slate-900 leading-relaxed"
            >
              {step.laymanNote}
            </p>
          </div>
          {vs.outputBanner && (
            <span className="shrink-0 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 font-mono">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              {vs.outputBanner}
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
