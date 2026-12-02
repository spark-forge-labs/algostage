import { useEffect, useRef } from 'react';
import { Code2, Cpu, History } from 'lucide-react';
import { AlgorithmProblem, ExecutionStep, VariableChange } from '../engine/types';
import { getPhaseTone } from '../engine/skillSpec';

interface CodeTracePanelProps {
  problem: AlgorithmProblem;
  step: ExecutionStep;
  stepIndex: number;
  variableChanges: VariableChange[];
  onJumpToStep: (index: number) => void;
}

const PY_KEYWORDS = new Set([
  'def',
  'for',
  'in',
  'if',
  'elif',
  'else',
  'while',
  'return',
  'not',
  'or',
  'and',
  'True',
  'False',
  'None',
]);

const PY_BUILTINS = new Set([
  'enumerate',
  'len',
  'range',
  'max',
  'min',
  'set',
  'deque',
  'int',
  'abs',
]);

function renderPythonLine(line: string) {
  const tokenRegex = /(".*?"|'.*?'|\b[A-Za-z_][A-Za-z0-9_]*\b|\b\d+\b)/g;
  const parts: Array<{ text: string; type: 'plain' | 'kw' | 'builtin' | 'str' | 'num' }> = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ text: line.slice(lastIndex, match.index), type: 'plain' });
    }
    const token = match[0];
    if (token.startsWith('"') || token.startsWith("'")) {
      parts.push({ text: token, type: 'str' });
    } else if (/^\d+$/.test(token)) {
      parts.push({ text: token, type: 'num' });
    } else if (PY_KEYWORDS.has(token)) {
      parts.push({ text: token, type: 'kw' });
    } else if (PY_BUILTINS.has(token)) {
      parts.push({ text: token, type: 'builtin' });
    } else {
      parts.push({ text: token, type: 'plain' });
    }
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < line.length) {
    parts.push({ text: line.slice(lastIndex), type: 'plain' });
  }

  return parts.map((part, i) => {
    switch (part.type) {
      case 'kw':
        return (
          <span key={i} className="text-sky-400 font-medium">
            {part.text}
          </span>
        );
      case 'builtin':
        return (
          <span key={i} className="text-amber-300">
            {part.text}
          </span>
        );
      case 'str':
        return (
          <span key={i} className="text-emerald-300">
            {part.text}
          </span>
        );
      case 'num':
        return (
          <span key={i} className="text-orange-300">
            {part.text}
          </span>
        );
      default:
        return <span key={i}>{part.text}</span>;
    }
  });
}

/**
 * LAYER 3: Synchronized Python Code, Live Variable Inspector & Data Flow Log
 */
export function CodeTracePanel({
  problem,
  step,
  stepIndex,
  variableChanges,
  onJumpToStep,
}: CodeTracePanelProps) {
  const logContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = logContainerRef.current;
    if (!container) return;
    const activeBtn = container.querySelector<HTMLButtonElement>(
      '[data-current-log="true"]'
    );
    if (activeBtn) {
      const targetTop =
        activeBtn.offsetTop - container.clientHeight + activeBtn.offsetHeight + 8;
      if (targetTop > container.scrollTop) {
        container.scrollTop = targetTop;
      } else if (activeBtn.offsetTop < container.scrollTop) {
        container.scrollTop = Math.max(0, activeBtn.offsetTop - 8);
      }
    }
  }, [stepIndex]);

  return (
    <section
      aria-label="Synchronized Python code and data flow trace frame"
      className="h-full bg-white border border-slate-200 rounded-xl flex flex-col overflow-hidden"
    >
      {/* Frame Header */}
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Code2 className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
          <span>Line-by-Line Python &amp; Data Flow</span>
        </div>
        <div className="font-mono text-xs text-slate-500 tabular-nums">
          Line {step.activeLine} · Step {stepIndex + 1} / {problem.totalSteps}
        </div>
      </div>

      {/* Python Code Execution Well */}
      <div
        data-testid="code-trace-view"
        className="bg-[#0F172A] text-slate-200 font-mono text-[13px] leading-6 py-3.5 px-3 overflow-x-auto"
      >
        {problem.codeLines.map((line, idx) => {
          const lineNumber = idx + 1;
          const isActive = lineNumber === step.activeLine;
          return (
            <div
              key={lineNumber}
              data-active-line={isActive ? 'true' : undefined}
              className={`flex items-center px-2.5 py-0.5 rounded-md transition-colors duration-150 ${
                isActive
                  ? 'bg-blue-500/25 text-white ring-1 ring-blue-400/40'
                  : 'text-slate-300'
              }`}
            >
              <span className="w-5 shrink-0 text-blue-400 font-bold select-none">
                {isActive ? '▸' : ''}
              </span>
              <span className="w-6 shrink-0 text-slate-500 text-right pr-3 select-none tabular-nums">
                {lineNumber}
              </span>
              <pre className="whitespace-pre m-0 tracking-[0.01em]">
                {renderPythonLine(line)}
              </pre>
            </div>
          );
        })}
      </div>

      {/* Live Variable Memory Inspector */}
      <div className="p-4 border-t border-slate-200 bg-white">
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
            <Cpu className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            <span>Live Variable Inspector</span>
          </div>
          <span className="text-[11px] text-slate-400">
            Amber highlights changed state
          </span>
        </div>
        <div
          data-testid="variable-inspector"
          className="grid grid-cols-2 sm:grid-cols-3 gap-2"
        >
          {variableChanges.map((item) => (
            <div
              key={item.name}
              className={`px-3 py-2 rounded-lg border transition-colors duration-200 ${
                item.changed
                  ? 'border-amber-400 bg-amber-50/80'
                  : 'border-slate-200 bg-slate-50/70'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-mono text-[11px] font-medium text-slate-500 truncate">
                  {item.name}
                </span>
                {item.changed && (
                  <span className="font-mono text-[10px] font-semibold text-amber-700">
                    updated
                  </span>
                )}
              </div>
              <div
                className="font-mono text-xs font-semibold text-slate-900 mt-0.5 truncate tabular-nums"
                title={item.value}
              >
                {item.value}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cumulative Execution Data Flow Log */}
      <div className="p-3.5 border-t border-slate-200 bg-slate-50/80 flex-1 flex flex-col min-h-[120px] max-h-[156px]">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
            <History className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            <span>Execution Data Flow Log</span>
          </div>
          <span className="text-[11px] text-slate-400">
            Click any step to jump
          </span>
        </div>
        <div
          ref={logContainerRef}
          data-testid="flow-log"
          className="relative flex-1 overflow-y-auto space-y-1 pr-1"
        >
          {problem.steps.slice(0, stepIndex + 1).map((logStep, idx) => {
            const isCurrent = idx === stepIndex;
            const tone = getPhaseTone(logStep.phase);
            return (
              <button
                key={logStep.id}
                data-current-log={isCurrent ? 'true' : undefined}
                type="button"
                onClick={() => onJumpToStep(idx)}
                className={`w-full text-left px-2.5 py-1.5 rounded-md font-mono text-xs flex items-center gap-2 transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                  isCurrent
                    ? 'bg-white border border-blue-200 text-slate-900 font-semibold shadow-xs'
                    : 'text-slate-600 hover:bg-white/80'
                }`}
              >
                <span className="text-slate-400 tabular-nums shrink-0">
                  #{logStep.id}
                </span>
                <span className={`font-semibold shrink-0 ${tone.text}`}>
                  {logStep.phase}
                </span>
                <span className="truncate">{logStep.flowDetail}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
