import { FormEvent, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Sparkles, X } from 'lucide-react';
import { AlgorithmProblem } from '../engine/types';
import { validateAndHydrateProblem } from '../engine/skillSpec';

interface SynthesizeModalProps {
  isOpen: boolean;
  initialQuery?: string;
  rawSolutionUrl?: string;
  sourceLabel?: string;
  onClose: () => void;
  onSynthesized: (problem: AlgorithmProblem) => void;
}

const SUGGESTED_PROBLEMS = [
  {
    label: '121. Best Time to Buy and Sell Stock',
    input: 'prices = [7, 1, 5, 3, 6]',
  },
  {
    label: '53. Maximum Subarray',
    input: 'nums = [-2, 1, -3, 4, -1, 2]',
  },
  {
    label: '198. House Robber',
    input: 'nums = [2, 7, 9, 3, 1]',
  },
  {
    label: '217. Contains Duplicate',
    input: 'nums = [1, 4, 2, 4]',
  },
];

const AGENT_PHASES = [
  'Working out the pattern and a clean Python solution',
  'Picking an everyday analogy for the data structures',
  'Tracing the code step by step',
  'Building the animated walkthrough',
];

export function SynthesizeModal({
  isOpen,
  initialQuery = '',
  rawSolutionUrl,
  sourceLabel,
  onClose,
  onSynthesized,
}: SynthesizeModalProps) {
  const [problemQuery, setProblemQuery] = useState(initialQuery);
  const [customInput, setCustomInput] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isRetryableError, setIsRetryableError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activePhaseIdx, setActivePhaseIdx] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setProblemQuery(initialQuery);
      setCustomInput('');
      setValidationError(null);
      setApiError(null);
      setIsRetryableError(false);
    }
  }, [isOpen, initialQuery]);

  useEffect(() => {
    if (!isLoading) {
      setActivePhaseIdx(0);
      return;
    }
    const interval = setInterval(() => {
      setActivePhaseIdx((prev) => (prev < AGENT_PHASES.length - 1 ? prev + 1 : prev));
    }, 1700);
    return () => clearInterval(interval);
  }, [isLoading]);

  if (!isOpen) return null;

  const runSynthesis = async () => {
    const trimmed = problemQuery.trim();
    if (!trimmed) {
      setValidationError(
        'Please enter a LeetCode problem number, title, or description.'
      );
      return;
    }

    setValidationError(null);
    setApiError(null);
    setIsRetryableError(false);
    setIsLoading(true);

    try {
      const response = await fetch('/api/agent/synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problemQuery: trimmed,
          customInput: customInput.trim(),
          rawSolutionUrl: rawSolutionUrl || undefined,
        }),
      });

      const payload = (await response.json()) as {
        problem?: unknown;
        error?: string;
        retryable?: boolean;
      };

      if (!response.ok || !payload.problem) {
        setIsRetryableError(
          Boolean(payload.retryable) || response.status === 503 || response.status === 429
        );
        throw new Error(
          payload.error || 'Could not generate this walkthrough. Please try again.'
        );
      }

      const hydrated = validateAndHydrateProblem(payload.problem);
      onSynthesized(hydrated);
      onClose();
    } catch (err: unknown) {
      setApiError(
        err instanceof Error
          ? err.message
          : 'Unexpected network error while running the visualization agent.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await runSynthesis();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="synthesize-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
    >
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-xl shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2
              id="synthesize-modal-title"
              className="text-lg font-bold text-slate-900"
            >
              AI walkthrough (beta)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Gemini drafts an animated walkthrough for any problem. AI output isn't hand-checked, so double-check it against the code.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            aria-label="Close generator modal"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-40 transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5" noValidate>
          {rawSolutionUrl && (
            <div className="rounded-lg border border-blue-200 bg-blue-50/70 px-3.5 py-2.5 text-xs text-blue-900">
              <span className="font-semibold">Reference solution:</span>{' '}
              <span className="font-mono">
                {sourceLabel || 'fishercoder1534/Leetcode'}
              </span>{' '}
              is used as a reference so the walkthrough follows a known-good approach.
            </div>
          )}

          <div>
            <label
              htmlFor="agent-problem-query"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              LeetCode Problem (Number, Name, or Statement)
            </label>
            <input
              id="agent-problem-query"
              type="text"
              value={problemQuery}
              onChange={(e) => {
                setProblemQuery(e.target.value);
                if (validationError) setValidationError(null);
              }}
              disabled={isLoading}
              placeholder="e.g., LeetCode 121: Best Time to Buy and Sell Stock"
              className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 disabled:bg-slate-50"
            />
            {validationError && (
              <p
                role="alert"
                className="mt-1.5 text-xs font-medium text-rose-600 flex items-center gap-1.5"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{validationError}</span>
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="agent-custom-input"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              Custom Small Example Input{' '}
              <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <input
              id="agent-custom-input"
              type="text"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              disabled={isLoading}
              placeholder="e.g., prices = [7, 1, 5, 3, 6]"
              className="w-full h-10 px-3.5 rounded-lg border border-slate-300 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 disabled:bg-slate-50"
            />
          </div>

          {/* Quick-Fill Examples */}
          <div>
            <div className="text-xs font-semibold text-slate-500 mb-2">
              Quick-Pick Examples
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {SUGGESTED_PROBLEMS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  disabled={isLoading}
                  onClick={() => {
                    setProblemQuery(item.label);
                    setCustomInput(item.input);
                    setValidationError(null);
                  }}
                  className="text-left px-3 py-2 rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50/40 transition-colors disabled:opacity-50"
                >
                  <div className="text-xs font-semibold text-slate-800 truncate">
                    {item.label}
                  </div>
                  <div className="font-mono text-[11px] text-slate-500 truncate mt-0.5">
                    {item.input}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Generation progress */}
          {isLoading && (
            <div
              aria-live="polite"
              className="rounded-xl border border-blue-200 bg-blue-50/60 p-4 space-y-2"
            >
              {AGENT_PHASES.map((label, idx) => {
                const done = idx < activePhaseIdx;
                const active = idx === activePhaseIdx;
                return (
                  <div
                    key={label}
                    className={`flex items-center gap-2.5 text-xs ${
                      active
                        ? 'text-blue-900 font-semibold'
                        : done
                        ? 'text-emerald-700'
                        : 'text-slate-400'
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    ) : active ? (
                      <Loader2
                        className="w-4 h-4 shrink-0 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <span className="w-4 h-4 inline-flex items-center justify-center font-mono">
                        ·
                      </span>
                    )}
                    <span>{label}</span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Honest API Error Display */}
          {apiError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800 flex items-start justify-between gap-3"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle
                  className="w-4 h-4 text-rose-600 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span className="leading-relaxed">{apiError}</span>
              </div>
              {isRetryableError && !isLoading && (
                <button
                  type="button"
                  onClick={() => void runSynthesis()}
                  className="shrink-0 px-2.5 py-1.5 rounded-md bg-rose-700 text-white font-semibold hover:bg-rose-800 transition-colors"
                >
                  Try Again
                </button>
              )}
            </div>
          )}

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Synthesizing...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>Synthesize Visualization</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
