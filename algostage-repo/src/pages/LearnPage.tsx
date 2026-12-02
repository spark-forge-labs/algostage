import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Code2, Download, Library, SlidersHorizontal, Sparkles } from 'lucide-react';
import { AlgorithmProblem } from '../engine/types';
import { getPatternLabel } from '../engine/skillSpec';
import { NeuralVoiceName, VoiceEngineMode, VoiceNarrator } from '../engine/voiceNarrator';
import { DiagramStage } from '../components/DiagramStage';
import { CodeTracePanel } from '../components/CodeTracePanel';
import { PlaybackBar } from '../components/PlaybackBar';
import { ProblemQuickSwitcher } from '../components/ProblemQuickSwitcher';
import { PRACTICE_PROBLEMS } from '../content/practice';
import { href, navigate } from '../lib/router';
import { progress } from '../lib/progress';

interface LearnPageProps {
  problem: AlgorithmProblem;
  allProblems: AlgorithmProblem[];
  onOpenSynthesize: (query?: string, rawSolutionUrl?: string, sourceLabel?: string) => void;
  onExportHtml: (problem: AlgorithmProblem) => void;
}

export function LearnPage({ problem: activeProblem, allProblems, onOpenSynthesize, onExportHtml }: LearnPageProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechRate, setSpeechRate] = useState(1.0);
  const [voiceName, setVoiceName] = useState<NeuralVoiceName>('Kore');
  const [voiceEngine, setVoiceEngine] = useState<VoiceEngineMode>('neural');

  const narratorRef = useRef<VoiceNarrator | null>(null);
  if (!narratorRef.current) narratorRef.current = new VoiceNarrator();

  const practiceMatch = useMemo(
    () => PRACTICE_PROBLEMS.find((p) => p.visualProblemId === activeProblem.id),
    [activeProblem.id]
  );

  const currentStep = activeProblem.getStep(stepIndex);
  const variableChanges = useMemo(
    () => activeProblem.getVariableChanges(stepIndex),
    [activeProblem, stepIndex]
  );

  const stopPlaybackAndVoice = useCallback(() => {
    setIsPlaying(false);
    setIsSpeaking(false);
    narratorRef.current?.stop();
  }, []);

  // New problem: rewind and silence.
  useEffect(() => {
    stopPlaybackAndVoice();
    setStepIndex(0);
    progress.setLastVisited(`/learn/${activeProblem.id}`, `Walkthrough: ${activeProblem.title}`);
  }, [activeProblem.id, activeProblem.title, stopPlaybackAndVoice]);

  useEffect(() => () => narratorRef.current?.stop(), []);

  // Voice-synced auto-advance, with next-step TTS prefetch.
  useEffect(() => {
    if (!isPlaying) return;
    let timerId: ReturnType<typeof setTimeout> | null = null;
    let cancelled = false;
    const narrator = narratorRef.current!;

    const advance = () => {
      if (cancelled) return;
      if (stepIndex < activeProblem.totalSteps - 1) {
        setStepIndex((prev) => Math.min(prev + 1, activeProblem.totalSteps - 1));
      } else {
        setIsPlaying(false);
        setIsSpeaking(false);
      }
    };

    if (!isMuted && narrator.isSupported) {
      if (stepIndex + 1 < activeProblem.totalSteps) {
        narrator.prefetch(activeProblem.getStep(stepIndex + 1).spokenNarration);
      }
      let ended = false;
      const fallbackMs = Math.max(5200, Math.round((currentStep.spokenNarration.length * 85) / speechRate));
      const watchdog = setTimeout(() => {
        if (!ended && !cancelled) {
          setIsSpeaking(false);
          advance();
        }
      }, fallbackMs);

      narrator.speak(currentStep.spokenNarration, {
        onEngineChange: (engine) => !cancelled && setVoiceEngine(engine),
        onStart: () => !cancelled && setIsSpeaking(true),
        onEnd: () => {
          ended = true;
          clearTimeout(watchdog);
          if (cancelled) return;
          setIsSpeaking(false);
          timerId = setTimeout(advance, 450);
        },
      });

      return () => {
        cancelled = true;
        clearTimeout(watchdog);
        if (timerId) clearTimeout(timerId);
        narrator.stop();
        setIsSpeaking(false);
      };
    }
    timerId = setTimeout(advance, Math.round(2200 / speechRate));
    return () => {
      cancelled = true;
      if (timerId) clearTimeout(timerId);
    };
  }, [isPlaying, stepIndex, activeProblem, currentStep, isMuted, speechRate, voiceName]);

  const handleTogglePlay = useCallback(() => {
    if (isPlaying) {
      stopPlaybackAndVoice();
    } else {
      if (stepIndex >= activeProblem.totalSteps - 1) setStepIndex(0);
      setIsPlaying(true);
    }
  }, [isPlaying, stepIndex, activeProblem.totalSteps, stopPlaybackAndVoice]);

  const handleStepNext = useCallback(() => {
    stopPlaybackAndVoice();
    setStepIndex((prev) => Math.min(prev + 1, activeProblem.totalSteps - 1));
  }, [activeProblem.totalSteps, stopPlaybackAndVoice]);

  const handleStepPrev = useCallback(() => {
    stopPlaybackAndVoice();
    setStepIndex((prev) => Math.max(prev - 1, 0));
  }, [stopPlaybackAndVoice]);

  const handleReset = useCallback(() => {
    stopPlaybackAndVoice();
    setStepIndex(0);
  }, [stopPlaybackAndVoice]);

  const handleScrub = useCallback(
    (idx: number) => {
      stopPlaybackAndVoice();
      setStepIndex(Math.max(0, Math.min(idx, activeProblem.totalSteps - 1)));
    },
    [activeProblem.totalSteps, stopPlaybackAndVoice]
  );

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      narratorRef.current?.setMuted(next);
      if (next) setIsSpeaking(false);
      return next;
    });
  }, []);

  const handleChangeRate = useCallback((rate: number) => {
    setSpeechRate(rate);
    narratorRef.current?.setRate(rate);
  }, []);

  const handleChangeVoice = useCallback((voice: NeuralVoiceName) => {
    setVoiceName(voice);
    setVoiceEngine('neural');
    narratorRef.current?.setVoice(voice);
  }, []);

  const handleSpeakStep = useCallback(() => {
    if (isMuted) return;
    setIsPlaying(false);
    narratorRef.current!.speak(currentStep.spokenNarration, {
      onEngineChange: (engine) => setVoiceEngine(engine),
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
  }, [isMuted, currentStep.spokenNarration]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)
      ) {
        return;
      }
      if (document.querySelector('[role="dialog"]')) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleStepNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleStepPrev();
      } else if (e.key === ' ') {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.key.toLowerCase() === 'r' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        handleReset();
      } else if (e.key.toLowerCase() === 'm' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        handleToggleMute();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleStepNext, handleStepPrev, handleTogglePlay, handleReset, handleToggleMute]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 pb-3.5 border-b border-slate-200">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-slate-500 tabular-nums">
            <span className="font-semibold text-slate-800">LeetCode #{activeProblem.number}</span>
            <span aria-hidden="true">·</span>
            <span
              className={
                activeProblem.difficulty === 'Easy'
                  ? 'text-emerald-700 font-semibold'
                  : activeProblem.difficulty === 'Medium'
                  ? 'text-amber-700 font-semibold'
                  : 'text-rose-700 font-semibold'
              }
            >
              {activeProblem.difficulty}
            </span>
            <span aria-hidden="true">·</span>
            <span>{getPatternLabel(activeProblem.pattern)}</span>
            <span aria-hidden="true">·</span>
            <span>{activeProblem.timeComplexity} time</span>
            <span aria-hidden="true">·</span>
            <span>{activeProblem.spaceComplexity} space</span>
            {activeProblem.isGenerated ? (
              <span className="ml-1 inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 font-sans text-[11px] font-semibold text-amber-800">
                <Sparkles className="w-3 h-3" aria-hidden="true" /> AI-generated · not hand-checked
              </span>
            ) : (
              <span className="ml-1 inline-flex items-center rounded-full border border-emerald-300 bg-emerald-50 px-2 py-0.5 font-sans text-[11px] font-semibold text-emerald-800">
                Hand-checked
              </span>
            )}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mt-1">{activeProblem.title}</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            <span className="font-mono text-xs text-slate-700 font-medium">{activeProblem.inputSummary}</span>
            <span aria-hidden="true" className="mx-2 text-slate-300">·</span>
            <span>{activeProblem.goalSummary}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {practiceMatch && (
            <a
              href={href(`/practice/${practiceMatch.id}`)}
              className="h-10 px-3.5 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 text-xs font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
              Solve it yourself
            </a>
          )}
          <ProblemQuickSwitcher
            activeProblem={activeProblem}
            readyProblems={allProblems}
            onSelectReady={(id) => navigate(`/learn/${id}`)}
            onAnimateCatalogEntry={(entry) =>
              onOpenSynthesize(
                `LeetCode ${entry.number}: ${entry.title}`,
                entry.rawSolutionUrl,
                `fishercoder1534/Leetcode #${entry.number}`
              )
            }
            onOpenFullLibrary={() => navigate('/catalog')}
          />
          <a
            href={href('/catalog')}
            className="h-10 px-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <Library className="w-3.5 h-3.5" aria-hidden="true" />
            Catalog
          </a>
          <button
            type="button"
            onClick={() => onOpenSynthesize(`LeetCode ${activeProblem.number}: ${activeProblem.title}`)}
            className="h-10 px-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            Custom input
          </button>
          <button
            type="button"
            onClick={() => onExportHtml(activeProblem)}
            className="h-10 px-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Export HTML
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-6 flex flex-col">
          <DiagramStage problem={activeProblem} step={currentStep} />
        </div>
        <div className="lg:col-span-6 flex flex-col">
          <CodeTracePanel
            problem={activeProblem}
            step={currentStep}
            stepIndex={stepIndex}
            variableChanges={variableChanges}
            onJumpToStep={handleScrub}
          />
        </div>
      </div>

      <PlaybackBar
        stepIndex={stepIndex}
        totalSteps={activeProblem.totalSteps}
        isPlaying={isPlaying}
        isMuted={isMuted}
        isSpeaking={isSpeaking}
        speechRate={speechRate}
        voiceName={voiceName}
        voiceEngine={voiceEngine}
        onReset={handleReset}
        onPrev={handleStepPrev}
        onTogglePlay={handleTogglePlay}
        onNext={handleStepNext}
        onScrub={handleScrub}
        onToggleMute={handleToggleMute}
        onChangeRate={handleChangeRate}
        onChangeVoice={handleChangeVoice}
        onSpeakStep={handleSpeakStep}
      />

      <p className="text-center text-xs text-slate-400">
        Shortcuts: Space play/pause · ← → step · R reset · M mute
      </p>
    </div>
  );
}
