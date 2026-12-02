import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Footprints, Lightbulb, Volume2, VolumeX } from 'lucide-react';
import type { NarrationScript, PracticeProblem } from '../content/types';
import { getPhaseTone } from '../engine/skillSpec';
import { NeuralVoiceName, VOICE_PERSONAS, VoiceNarrator } from '../engine/voiceNarrator';
import { buildNarration } from '../practice/narration';
import type { TraceData } from '../practice/runner';
import { pickTraceTest } from '../practice/snapshot';
import {
  CodePanel,
  FinalBanner,
  StatePanel,
  StepControls,
  TestInputSelect,
  TraceProblems,
  TraceVisualizer,
  useTrace,
} from './TraceVisualizer';

const VOICE_PREF_KEY = 'algostage_voice_on';

function loadVoicePref(): boolean {
  try {
    return window.localStorage.getItem(VOICE_PREF_KEY) !== 'off';
  } catch {
    return true;
  }
}

/**
 * Narrated walkthrough in the style of the original hand-built ones: an everyday
 * analogy, a plain-English note per step with a phase badge, and voice
 * narration — all attached to the solution's REAL execution trace.
 */
export function NarratedWalkthrough({ problem, script }: { problem: PracticeProblem; script: NarrationScript }) {
  const [testIdx, setTestIdx] = useState(() => script.inputTest ?? pickTraceTest(problem));
  const [everyLine, setEveryLine] = useState(false);
  const { outcome, loading } = useTrace(problem, problem.solution, testIdx);

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-indigo-200 bg-gradient-to-br from-indigo-50 to-white p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
            <Lightbulb className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-indigo-600">The everyday picture</div>
            <h3 className="text-base font-bold text-slate-900">{script.analogyTitle}</h3>
            <p className="mt-1 text-sm text-slate-700 leading-relaxed">{script.analogyText}</p>
            {script.labels && Object.keys(script.labels).length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {Object.entries(script.labels).map(([k, v]) => (
                  <span key={k} className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-white px-2 py-0.5 text-[11px]">
                    <span className="font-mono font-semibold text-slate-800">{k}</span>
                    <span className="text-slate-500">= {v}</span>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <TestInputSelect problem={problem} value={testIdx} onChange={setTestIdx} />
        <label className="ml-auto inline-flex items-center gap-2 text-xs font-semibold text-slate-600 cursor-pointer">
          <input type="checkbox" checked={everyLine} onChange={(e) => setEveryLine(e.target.checked)} className="accent-blue-600" />
          <Footprints className="w-3.5 h-3.5" aria-hidden="true" /> Show every line
        </label>
        {loading && <span className="w-full text-xs text-slate-500">Running the solution…</span>}
      </div>

      {outcome?.kind === 'trace' &&
        (everyLine ? (
          <TraceVisualizer code={problem.solution} trace={outcome.trace} />
        ) : (
          <NarratedPlayer key={testIdx} code={problem.solution} script={script} trace={outcome.trace} />
        ))}
      <TraceProblems outcome={outcome} />
    </div>
  );
}

function NarratedPlayer({ code, script, trace }: { code: string; script: NarrationScript; trace: TraceData }) {
  const built = useMemo(() => buildNarration(script, trace), [script, trace]);
  const steps = built.steps;
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [voiceOn, setVoiceOn] = useState(loadVoicePref);
  const [speaking, setSpeaking] = useState(false);
  const [voice, setVoice] = useState<NeuralVoiceName>('Kore');
  const narratorRef = useRef<VoiceNarrator | null>(null);
  if (!narratorRef.current) narratorRef.current = new VoiceNarrator();

  useEffect(() => () => narratorRef.current?.stop(), []);
  useEffect(() => {
    if (narratorRef.current && narratorRef.current.currentVoice !== voice) narratorRef.current.setVoice(voice);
  }, [voice]);

  const step = steps[Math.min(idx, steps.length - 1)];
  const prevStep = idx > 0 ? steps[idx - 1] : undefined;
  const traceStep = trace.steps[step.stateIndex];
  const prevTraceStep = prevStep ? trace.steps[prevStep.stateIndex] : undefined;
  const atEnd = idx >= steps.length - 1;
  const tone = getPhaseTone(step.phase);

  const stopVoice = useCallback(() => {
    narratorRef.current?.stop();
    setSpeaking(false);
  }, []);

  const go = (i: number) => {
    setPlaying(false);
    stopVoice();
    setIdx(Math.max(0, Math.min(i, steps.length - 1)));
  };

  const speakCurrent = useCallback(
    (onEnd?: () => void) => {
      const narrator = narratorRef.current!;
      narrator.setMuted(false);
      narrator.speak(step.spoken, {
        onStart: () => setSpeaking(true),
        onEnd: () => {
          setSpeaking(false);
          onEnd?.();
        },
      });
    },
    [step.spoken]
  );

  // Auto-advance: with voice, wait for the sentence to finish; without, time it by length.
  useEffect(() => {
    if (!playing) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const advance = () => {
      if (cancelled) return;
      if (idx >= steps.length - 1) setPlaying(false);
      else setIdx((i) => i + 1);
    };
    if (voiceOn) {
      if (idx + 1 < steps.length) narratorRef.current?.prefetch(steps[idx + 1].spoken);
      const watchdog = setTimeout(advance, Math.max(4500, step.spoken.length * 90));
      speakCurrent(() => {
        clearTimeout(watchdog);
        if (!cancelled) timer = setTimeout(advance, 350);
      });
      return () => {
        cancelled = true;
        clearTimeout(watchdog);
        if (timer) clearTimeout(timer);
        narratorRef.current?.stop();
        setSpeaking(false);
      };
    }
    timer = setTimeout(advance, Math.min(6000, Math.max(1600, step.say.length * 38)));
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [playing, idx, voiceOn, steps, step.spoken, step.say.length, speakCurrent]);

  if (steps.length === 0) return <TraceProblems outcome={null} />;

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      {/* Narration card */}
      <div className={`px-4 sm:px-5 py-4 border-b ${tone.border} ${tone.bg}`} aria-live="polite">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`inline-flex items-center px-2 py-0.5 rounded-full border bg-white text-[11px] font-bold tracking-wide ${tone.text} ${tone.border}`}>
            {step.phase}
          </span>
          <span className="text-xs font-mono text-slate-500 tabular-nums">Step {idx + 1} of {steps.length}</span>
          {step.kind === 'line' && <span className="text-xs text-slate-500">· line {step.line}</span>}
          <button
            type="button"
            onClick={() => (speaking ? stopVoice() : speakCurrent())}
            className="ml-auto inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
            aria-label={speaking ? 'Stop speaking' : 'Listen to this step'}
          >
            {speaking ? (
              <span className="flex items-end gap-0.5 h-3.5" aria-hidden="true">
                <span className="w-0.5 h-full bg-blue-600 origin-bottom animate-eq-1" />
                <span className="w-0.5 h-full bg-blue-600 origin-bottom animate-eq-2" />
                <span className="w-0.5 h-full bg-blue-600 origin-bottom animate-eq-3" />
              </span>
            ) : (
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            {speaking ? 'Stop' : 'Listen'}
          </button>
        </div>
        <p className="mt-2 text-base sm:text-lg leading-snug font-medium text-slate-900">{step.say}</p>
        {step.code && <p className="mt-1.5 font-mono text-xs text-slate-600">{step.code}</p>}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2">
        <CodePanel code={code} activeLine={step.line} prevLine={prevStep?.line} />
        <div className="border-t lg:border-t-0 lg:border-l border-slate-200">
          {traceStep && (
            <StatePanel step={traceStep} prevLocals={prevTraceStep?.locals ?? {}} hasPrev={Boolean(prevTraceStep)} labels={script.labels} header={false}>
              {atEnd && <FinalBanner trace={trace} />}
            </StatePanel>
          )}
        </div>
      </div>

      <StepControls
        index={idx}
        total={steps.length}
        playing={playing}
        onGo={go}
        onTogglePlay={() => {
          if (playing) {
            setPlaying(false);
            stopVoice();
          } else {
            if (atEnd) setIdx(0);
            setPlaying(true);
          }
        }}
      >
        <button
          type="button"
          onClick={() => {
            const next = !voiceOn;
            setVoiceOn(next);
            if (!next) stopVoice();
            try {
              window.localStorage.setItem(VOICE_PREF_KEY, next ? 'on' : 'off');
            } catch {
              // ignore
            }
          }}
          aria-pressed={voiceOn}
          className={`h-8 px-2.5 inline-flex items-center gap-1.5 rounded-md border text-xs font-semibold ${
            voiceOn ? 'border-blue-300 bg-blue-50 text-blue-700' : 'border-slate-300 bg-white text-slate-500'
          }`}
          title={voiceOn ? 'Play reads each step aloud' : 'Play advances silently'}
        >
          {voiceOn ? <Volume2 className="w-3.5 h-3.5" aria-hidden="true" /> : <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />}
          Voice {voiceOn ? 'on' : 'off'}
        </button>
        <label className="sr-only" htmlFor="narr-voice">Voice</label>
        <select
          id="narr-voice"
          value={voice}
          onChange={(e) => setVoice(e.target.value as NeuralVoiceName)}
          className="h-8 px-2 rounded-md border border-slate-300 bg-white text-xs"
        >
          {VOICE_PERSONAS.map((v) => (
            <option key={v.id} value={v.id}>{v.label}: {v.tone}</option>
          ))}
        </select>
      </StepControls>
    </div>
  );
}
