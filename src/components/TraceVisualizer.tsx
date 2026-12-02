import { ReactElement, ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, CornerDownLeft, Pause, Play, RotateCcw } from 'lucide-react';
import type { PracticeProblem } from '../content/types';
import { pythonRunner, type TraceData, type TraceOutcome, type TraceStep } from '../practice/runner';

import { fmt, isPrim, isTagged, pickTraceTest, same, type Snap } from '../practice/snapshot';

export { pickTraceTest };

/** Variable names that usually hold an index into a sequence. */
const POINTER_NAME = /^(i|j|k|l|r|c|lo|hi|low|high|left|right|mid|start|end|slow|fast|idx|index|p1|p2|ptr|top|bottom|row|col|pos|write|read|lp|rp|begin)$/i;
const POINTER_COLORS = ['#2563EB', '#DC2626', '#059669', '#D97706', '#7C3AED', '#0891B2'];

/* ------------------------------------------------------------------ */
/* Structure renderers                                                 */
/* ------------------------------------------------------------------ */

function ArrayStrip({
  items,
  prevItems,
  pointers,
  truncated,
}: {
  items: Snap[];
  prevItems?: Snap[];
  pointers: { name: string; index: number; color: string }[];
  truncated: boolean;
}) {
  return (
    <div className="overflow-x-auto pb-1">
      <div className="inline-flex gap-1 pt-5 relative">
        {items.map((it, i) => {
          const here = pointers.filter((p) => p.index === i);
          const changed = prevItems !== undefined && !same(prevItems[i], it);
          return (
            <div key={i} className="relative flex flex-col items-center">
              {here.length > 0 && (
                <div className="absolute -top-5 flex gap-0.5">
                  {here.map((p) => (
                    <span key={p.name} className="px-1 rounded text-[10px] font-bold text-white leading-4" style={{ backgroundColor: p.color }}>
                      {p.name}
                    </span>
                  ))}
                </div>
              )}
              <div
                className={`min-w-9 h-9 px-1.5 flex items-center justify-center rounded-md border font-mono text-xs font-semibold transition-colors ${
                  changed ? 'bg-amber-100 border-amber-400 text-amber-900' : here.length ? 'bg-blue-50 border-blue-400 text-slate-900' : 'bg-white border-slate-300 text-slate-800'
                }`}
                style={here.length ? { borderColor: here[0].color } : undefined}
              >
                {fmt(it, 12)}
              </div>
              <span className="text-[10px] text-slate-400 font-mono mt-0.5">{i}</span>
            </div>
          );
        })}
        {truncated && <div className="self-center text-xs text-slate-400 px-1">…</div>}
        {items.length === 0 && <div className="text-xs text-slate-400 font-mono">[] (empty)</div>}
      </div>
    </div>
  );
}

function Grid2D({ rows, prevRows, focus }: { rows: Snap[][]; prevRows?: Snap[][]; focus: { r: number; c: number } | null }) {
  return (
    <div className="overflow-x-auto">
      <table className="border-collapse font-mono text-[11px]">
        <tbody>
          {rows.map((row, r) => (
            <tr key={r}>
              <td className="pr-1.5 text-right text-slate-400">{r}</td>
              {row.map((cell, c) => {
                const isFocus = focus?.r === r && focus?.c === c;
                const changed = prevRows !== undefined && !same(prevRows[r]?.[c], cell);
                return (
                  <td
                    key={c}
                    className={`w-8 h-8 text-center border ${
                      isFocus ? 'bg-blue-600 text-white border-blue-700 font-bold' : changed ? 'bg-amber-100 border-amber-300' : 'bg-white border-slate-200'
                    }`}
                  >
                    {fmt(cell, 6)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DictTable({ items, prevItems }: { items: [Snap, Snap][]; prevItems?: [Snap, Snap][] }) {
  const prevMap = new Map((prevItems ?? []).map(([k, v]) => [JSON.stringify(k), v]));
  if (items.length === 0) return <div className="text-xs text-slate-400 font-mono">{'{}'} (empty)</div>;
  return (
    <div className="flex flex-wrap gap-1">
      {items.map(([k, v], i) => {
        const key = JSON.stringify(k);
        const isNew = prevItems !== undefined && !prevMap.has(key);
        const changed = prevItems !== undefined && prevMap.has(key) && !same(prevMap.get(key), v);
        return (
          <div
            key={i}
            className={`inline-flex rounded-md border font-mono text-[11px] overflow-hidden ${
              isNew ? 'border-emerald-400' : changed ? 'border-amber-400' : 'border-slate-200'
            }`}
          >
            <span className={`px-1.5 py-1 ${isNew ? 'bg-emerald-100' : 'bg-slate-100'} text-slate-700 font-semibold`}>{fmt(k, 16)}</span>
            <span className={`px-1.5 py-1 ${changed ? 'bg-amber-100' : 'bg-white'} text-slate-900`}>{fmt(v, 24)}</span>
          </div>
        );
      })}
    </div>
  );
}

function LinkedChain({ items, cycle }: { items: Snap[]; cycle: boolean }) {
  if (items.length === 0) return <div className="text-xs text-slate-400 font-mono">None</div>;
  return (
    <div className="flex flex-wrap items-center gap-1 font-mono text-xs">
      {items.map((v, i) => (
        <span key={i} className="inline-flex items-center gap-1">
          <span className="h-8 min-w-8 px-2 inline-flex items-center justify-center rounded-md border border-teal-300 bg-teal-50 font-semibold text-teal-900">
            {fmt(v, 8)}
          </span>
          {i < items.length - 1 && <span className="text-slate-400">→</span>}
        </span>
      ))}
      <span className="text-slate-400">{cycle ? '↺ (cycle)' : '→ None'}</span>
    </div>
  );
}

function TreeView({ items }: { items: Snap[] }) {
  // Rebuild from level order, lay out by in-order position.
  type N = { v: Snap; l: N | null; r: N | null; x: number; y: number };
  const root = useMemo(() => {
    if (!items.length || items[0] === null) return null;
    const mk = (v: Snap): N => ({ v, l: null, r: null, x: 0, y: 0 });
    const r0 = mk(items[0]);
    const q: N[] = [r0];
    let i = 1;
    while (q.length && i < items.length) {
      const n = q.shift()!;
      if (i < items.length && items[i] !== null) q.push((n.l = mk(items[i])));
      i++;
      if (i < items.length && items[i] !== null) q.push((n.r = mk(items[i])));
      i++;
    }
    let counter = 0;
    const walk = (n: N | null, d: number) => {
      if (!n) return;
      walk(n.l, d + 1);
      n.x = counter++;
      n.y = d;
      walk(n.r, d + 1);
    };
    walk(r0, 0);
    return { r0, count: counter };
  }, [items]);
  if (!root) return <div className="text-xs text-slate-400 font-mono">None (empty tree)</div>;
  const nodes: N[] = [];
  const collect = (n: N | null) => {
    if (!n) return;
    nodes.push(n);
    collect(n.l);
    collect(n.r);
  };
  collect(root.r0);
  const W = 36, H = 44;
  const width = Math.max(1, root.count) * W;
  const height = (Math.max(...nodes.map((n) => n.y)) + 1) * H;
  const cx = (n: N) => n.x * W + W / 2;
  const cy = (n: N) => n.y * H + 16;
  return (
    <div className="overflow-x-auto">
      <svg width={width} height={height} className="block" role="img" aria-label="Binary tree">
        {nodes.flatMap((n) =>
          [n.l, n.r].filter(Boolean).map((c, i) => (
            <line key={`${cx(n)}-${cy(n)}-${i}`} x1={cx(n)} y1={cy(n)} x2={cx(c!)} y2={cy(c!)} stroke="#94A3B8" strokeWidth={1.5} />
          ))
        )}
        {nodes.map((n, i) => (
          <g key={i}>
            <circle cx={cx(n)} cy={cy(n)} r={13} fill="#EEF2FF" stroke="#6366F1" strokeWidth={1.5} />
            <text x={cx(n)} y={cy(n) + 4} textAnchor="middle" fontSize={11} fontFamily="IBM Plex Mono, monospace" fontWeight={600} fill="#1E1B4B">
              {fmt(n.v, 4)}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function StructureView({ name, value, prev, locals }: { name: string; value: Snap; prev: Snap | undefined; locals: Record<string, Snap> }) {
  if (!isTagged(value)) return null;
  const prevT = isTagged(prev) && prev.__t === value.__t ? prev : undefined;

  let body: ReactElement;
  let label = '';
  switch (value.__t) {
    case 'list': {
      const allLists = value.items.length > 0 && value.items.every((x) => isTagged(x) && x.__t === 'list');
      const rows = allLists ? (value.items as Extract<Snap, { __t: 'list' }>[]) : null;
      if (rows && rows.every((r) => r.items.every(isPrim)) && rows.length <= 20) {
        const ptrPairs: [string, string][] = [['r', 'c'], ['row', 'col'], ['i', 'j'], ['x', 'y']];
        let focus: { r: number; c: number } | null = null;
        for (const [a, b] of ptrPairs) {
          const rv = locals[a], cv = locals[b];
          if (typeof rv === 'number' && typeof cv === 'number' && rv >= 0 && rv < rows.length && cv >= 0 && cv < (rows[rv]?.items.length ?? 0)) {
            focus = { r: rv, c: cv };
            break;
          }
        }
        label = `${rows.length}×${rows[0]?.items.length ?? 0} grid`;
        body = (
          <Grid2D
            rows={rows.map((r) => r.items)}
            prevRows={prevT && prevT.__t === 'list' ? prevT.items.map((r) => (isTagged(r) && r.__t === 'list' ? r.items : [])) : undefined}
            focus={focus}
          />
        );
      } else if (value.items.every(isPrim)) {
        const pointers = Object.entries(locals)
          .filter(([k, v]) => k !== name && POINTER_NAME.test(k) && typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < value.items.length)
          .map(([k, v], i) => ({ name: k, index: v as number, color: POINTER_COLORS[i % POINTER_COLORS.length] }));
        label = `${value.kind} · len ${value.len}`;
        body = (
          <ArrayStrip
            items={value.items}
            prevItems={prevT && prevT.__t === 'list' ? prevT.items : undefined}
            pointers={pointers}
            truncated={value.len > value.items.length}
          />
        );
      } else {
        label = `${value.kind} · len ${value.len}`;
        body = (
          <div className="flex flex-wrap gap-1 font-mono text-[11px]">
            {value.items.length === 0 && <span className="text-slate-400">[] (empty)</span>}
            {value.items.map((x, i) => (
              <span key={i} className="px-1.5 py-1 rounded border border-slate-200 bg-white">{fmt(x, 40)}</span>
            ))}
          </div>
        );
      }
      break;
    }
    case 'dict':
      label = `dict · ${value.len} ${value.len === 1 ? 'entry' : 'entries'}`;
      body = <DictTable items={value.items} prevItems={prevT && prevT.__t === 'dict' ? prevT.items : undefined} />;
      break;
    case 'set':
      label = `set · ${value.len}`;
      body = <DictTable items={value.items.map((x) => [x, '✓'] as [Snap, Snap])} prevItems={prevT && prevT.__t === 'set' ? prevT.items.map((x) => [x, '✓'] as [Snap, Snap]) : undefined} />;
      break;
    case 'list_node':
      label = 'linked list';
      body = <LinkedChain items={value.items} cycle={value.cycle} />;
      break;
    case 'tree':
      label = 'binary tree';
      body = <TreeView items={value.items} />;
      break;
    case 'obj': {
      label = value.cls;
      const prevAttrs = new Map(prevT && prevT.__t === 'obj' ? prevT.attrs : []);
      const attrLocals = Object.fromEntries(value.attrs);
      body = (
        <div className="space-y-2">
          {value.attrs.map(([k, v]) =>
            isTagged(v) ? (
              <StructureView key={k} name={`self.${k}`} value={v} prev={prevAttrs.get(k)} locals={attrLocals} />
            ) : (
              <span key={k} className="inline-flex mr-1 font-mono text-xs px-1.5 py-1 rounded border border-slate-200 bg-white">
                self.{k} = {fmt(v)}
              </span>
            )
          )}
        </div>
      );
      break;
    }
    default:
      label = '';
      body = <span className="font-mono text-xs text-slate-700">{fmt(value)}</span>;
  }

  const changed = prev !== undefined && !same(prev, value);
  return (
    <div className={`rounded-lg border p-2.5 ${changed ? 'border-amber-300 bg-amber-50/40' : 'border-slate-200 bg-slate-50/60'}`}>
      <div className="flex items-baseline gap-2 mb-1.5">
        <span className="font-mono text-xs font-semibold text-slate-900">{name}</span>
        {label && <span className="text-[10px] text-slate-500">{label}</span>}
      </div>
      {body}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Main component                                                      */
/* ------------------------------------------------------------------ */

function prevSameFrame(steps: TraceStep[], idx: number): TraceStep | undefined {
  const cur = steps[idx];
  for (let i = idx - 1; i >= 0; i--) {
    if (steps[i].func === cur.func && steps[i].depth === cur.depth) return steps[i];
  }
  return undefined;
}

/** Dark code listing with the active line highlighted and kept in view. */
export function CodePanel({ code, activeLine, prevLine }: { code: string; activeLine: number; prevLine?: number }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const lines = useMemo(() => code.replace(/\n$/, '').split('\n'), [code]);
  useEffect(() => {
    const box = ref.current;
    const el = box?.querySelector('[data-active="true"]') as HTMLElement | null;
    if (el && box && (el.offsetTop < box.scrollTop || el.offsetTop > box.scrollTop + box.clientHeight - 24)) {
      box.scrollTop = el.offsetTop - box.clientHeight / 3;
    }
  }, [activeLine]);
  return (
    <div ref={ref} className="bg-slate-900 max-h-[420px] overflow-auto py-2 relative h-full">
      {lines.map((ln, i) => {
        const n = i + 1;
        const active = n === activeLine;
        const was = !active && prevLine === n;
        return (
          <div key={i} data-active={active ? 'true' : undefined} className={`flex font-mono text-[12px] leading-5 px-2 ${active ? 'bg-blue-500/30' : was ? 'bg-white/5' : ''}`}>
            <span className={`w-5 shrink-0 ${active ? 'text-blue-300' : 'text-transparent'}`}>{active ? '▶' : ''}</span>
            <span className="w-7 shrink-0 text-right pr-3 text-slate-500 select-none">{n}</span>
            <span className={`whitespace-pre ${active ? 'text-white font-semibold' : 'text-slate-300'}`}>{ln || ' '}</span>
          </div>
        );
      })}
    </div>
  );
}

/** Variables and data structures for one recorded step. */
export function StatePanel({
  step,
  prevLocals,
  hasPrev,
  labels,
  header = true,
  children,
}: {
  step: TraceStep;
  prevLocals: Record<string, unknown>;
  hasPrev: boolean;
  labels?: Record<string, string>;
  header?: boolean;
  children?: ReactNode;
}) {
  const locals = step.locals as Record<string, Snap>;
  const prev = prevLocals as Record<string, Snap>;
  const prims = Object.entries(locals).filter(([, v]) => isPrim(v) || (isTagged(v) && (v.__t === 'ref' || v.__t === 'num')));
  const structs = Object.entries(locals).filter(([, v]) => isTagged(v) && v.__t !== 'ref' && v.__t !== 'num');
  return (
    <div className="p-3 space-y-2.5 max-h-[420px] overflow-auto">
      {header && (
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="font-mono font-semibold text-slate-800">{step.func}()</span>
          {step.depth > 1 && <span className="px-1.5 py-0.5 rounded bg-violet-100 text-violet-800 font-semibold">call depth {step.depth}</span>}
          {step.event === 'call' && <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 font-semibold">called</span>}
          {step.event === 'return' && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold">
              <CornerDownLeft className="w-3 h-3" aria-hidden="true" /> returns {fmt(step.ret as Snap, 40)}
            </span>
          )}
          {step.event === 'line' && <span className="text-slate-500">about to run line {step.line}</span>}
        </div>
      )}
      {prims.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {prims.map(([k, v]) => {
            const changed = k in prev && !same(prev[k], v);
            const isNew = hasPrev && !(k in prev);
            return (
              <span key={k} title={labels?.[k]} className={`inline-flex font-mono text-xs rounded-md border overflow-hidden ${changed ? 'border-amber-400' : isNew ? 'border-emerald-400' : 'border-slate-200'}`}>
                <span className="px-1.5 py-1 bg-slate-100 text-slate-600">{k}{labels?.[k] && <span className="font-sans text-[10px] text-slate-400"> · {labels[k]}</span>}</span>
                <span className={`px-1.5 py-1 font-semibold ${changed ? 'bg-amber-100 text-amber-900' : isNew ? 'bg-emerald-50 text-emerald-900' : 'bg-white text-slate-900'}`}>{fmt(v, 30)}</span>
              </span>
            );
          })}
        </div>
      )}
      {structs.map(([k, v]) => (
        <StructureView key={k} name={labels?.[k] ? `${k} · ${labels[k]}` : k} value={v} prev={prev[k]} locals={locals} />
      ))}
      {children}
    </div>
  );
}

export function TraceVisualizer({ code, trace, title }: { code: string; trace: TraceData; title?: string }) {
  const steps = trace.steps;
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(700);

  useEffect(() => {
    setIdx(0);
    setPlaying(false);
  }, [trace]);

  useEffect(() => {
    if (!playing) return;
    if (idx >= steps.length - 1) {
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => setIdx((i) => Math.min(i + 1, steps.length - 1)), speed);
    return () => clearTimeout(t);
  }, [playing, idx, steps.length, speed]);

  if (steps.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
        {trace.error ? <pre className="text-rose-800 text-xs whitespace-pre-wrap">{trace.error}</pre> : 'Nothing ran. Check that the function name matches.'}
      </div>
    );
  }

  const step = steps[Math.min(idx, steps.length - 1)];
  const prev = prevSameFrame(steps, idx);
  const atEnd = idx === steps.length - 1;
  const go = (i: number) => {
    setPlaying(false);
    setIdx(Math.max(0, Math.min(i, steps.length - 1)));
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      {title && (
        <div className="px-4 py-2.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
          <span className="text-[11px] text-slate-500">Recorded from the code actually running, line by line</span>
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-2">
        <CodePanel code={code} activeLine={step.line} prevLine={idx > 0 ? steps[idx - 1].line : undefined} />
        <div className="border-t lg:border-t-0 lg:border-l border-slate-200">
          <StatePanel step={step} prevLocals={prev?.locals ?? {}} hasPrev={Boolean(prev)}>
            {atEnd && <FinalBanner trace={trace} />}
          </StatePanel>
        </div>
      </div>
      <StepControls
        index={idx}
        total={steps.length}
        playing={playing}
        onGo={go}
        onTogglePlay={() => {
          if (atEnd) setIdx(0);
          setPlaying((p) => !p);
        }}
      >
        <label className="sr-only" htmlFor="trace-speed">Speed</label>
        <select id="trace-speed" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="h-8 px-2 rounded-md border border-slate-300 bg-white text-xs">
          <option value={1200}>Slow</option>
          <option value={700}>Normal</option>
          <option value={300}>Fast</option>
        </select>
      </StepControls>
    </div>
  );
}

export function FinalBanner({ trace }: { trace: TraceData }) {
  return (
    <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-2.5 text-xs">
      {trace.truncated ? (
        <span className="text-amber-800">Stopped after {trace.steps.length} steps to keep the replay short.</span>
      ) : trace.error ? (
        <pre className="text-rose-800 whitespace-pre-wrap">{trace.error}</pre>
      ) : (
        <span className="text-emerald-900">
          <strong>Final result:</strong> <span className="font-mono">{fmt(trace.result as Snap, 120)}</span>
        </span>
      )}
    </div>
  );
}

export function StepControls({
  index,
  total,
  playing,
  onGo,
  onTogglePlay,
  children,
}: {
  index: number;
  total: number;
  playing: boolean;
  onGo: (i: number) => void;
  onTogglePlay: () => void;
  children?: ReactNode;
}) {
  const atEnd = index >= total - 1;
  return (
    <div className="px-3 py-2.5 border-t border-slate-200 flex flex-wrap items-center gap-2">
      <button type="button" onClick={() => onGo(0)} className="h-8 w-8 inline-flex items-center justify-center rounded-md border border-slate-300 hover:bg-slate-50" aria-label="Restart">
        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
      <button type="button" onClick={() => onGo(index - 1)} disabled={index === 0} className="h-8 w-8 inline-flex items-center justify-center rounded-md border border-slate-300 hover:bg-slate-50 disabled:opacity-40" aria-label="Previous step">
        <ChevronLeft className="w-4 h-4" aria-hidden="true" />
      </button>
      <button type="button" onClick={onTogglePlay} className="h-8 px-3 inline-flex items-center gap-1.5 rounded-md bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700">
        {playing ? <Pause className="w-3.5 h-3.5" aria-hidden="true" /> : <Play className="w-3.5 h-3.5" aria-hidden="true" />}
        {playing ? 'Pause' : atEnd ? 'Replay' : 'Play'}
      </button>
      <button type="button" onClick={() => onGo(index + 1)} disabled={atEnd} className="h-8 w-8 inline-flex items-center justify-center rounded-md border border-slate-300 hover:bg-slate-50 disabled:opacity-40" aria-label="Next step">
        <ChevronRight className="w-4 h-4" aria-hidden="true" />
      </button>
      <input
        type="range"
        min={0}
        max={Math.max(0, total - 1)}
        value={index}
        onChange={(e) => onGo(Number(e.target.value))}
        className="flex-1 min-w-[120px] accent-blue-600"
        aria-label="Execution step"
      />
      <span className="text-xs font-mono text-slate-600 tabular-nums w-20 text-right">
        {index + 1} / {total}
      </span>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* TracePanel: picks a test input, runs the tracer, shows the replay   */
/* ------------------------------------------------------------------ */

function argSummary(args: unknown[]): string {
  const s = args.map((a) => JSON.stringify(a)).join(', ');
  return s.length > 70 ? s.slice(0, 69) + '…' : s;
}

export function TestInputSelect({ problem, value, onChange }: { problem: PracticeProblem; value: number; onChange: (i: number) => void }) {
  const visible = problem.tests.map((t, i) => ({ t, i })).filter(({ t }) => !t.hidden);
  return (
    <>
      <label htmlFor={`trace-input-${problem.id}`} className="text-xs font-semibold text-slate-600">Input</label>
      <select
        id={`trace-input-${problem.id}`}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-8 max-w-full px-2 rounded-md border border-slate-300 bg-white font-mono text-xs"
      >
        {visible.map(({ t, i }) => (
          <option key={i} value={i}>{argSummary(t.args)}</option>
        ))}
      </select>
    </>
  );
}

/** Runs the tracer for `code` on one of the problem's visible tests. */
export function useTrace(problem: PracticeProblem, code: string, testIdx: number, enabled = true) {
  const [outcome, setOutcome] = useState<TraceOutcome | null>(null);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    setLoading(true);
    void pythonRunner.trace(problem, code, problem.tests[testIdx]?.args ?? []).then((res) => {
      if (!cancelled) {
        setOutcome(res);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [problem, code, testIdx, enabled]);
  return { outcome, loading };
}

export function TraceProblems({ outcome }: { outcome: TraceOutcome | null }) {
  if (!outcome || outcome.kind === 'trace') return null;
  if (outcome.kind === 'compile-error')
    return <pre className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900 whitespace-pre-wrap">{outcome.message}</pre>;
  if (outcome.kind === 'timeout')
    return <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900">The code ran too long to visualize ({outcome.seconds}s).</div>;
  return <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">{outcome.message}</div>;
}

export function TracePanel({ problem, code, title }: { problem: PracticeProblem; code: string; title?: string }) {
  const [testIdx, setTestIdx] = useState(() => pickTraceTest(problem));
  const { outcome, loading } = useTrace(problem, code, testIdx);
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <TestInputSelect problem={problem} value={testIdx} onChange={setTestIdx} />
        {loading && <span className="text-xs text-slate-500">Running your code with a tracer…</span>}
      </div>
      {outcome?.kind === 'trace' && <TraceVisualizer code={code} trace={outcome.trace} title={title} />}
      <TraceProblems outcome={outcome} />
    </div>
  );
}

