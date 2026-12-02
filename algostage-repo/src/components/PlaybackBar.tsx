import {
  AudioLines,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  NeuralVoiceName,
  VOICE_PERSONAS,
  VoiceEngineMode,
} from '../engine/voiceNarrator';

interface PlaybackBarProps {
  stepIndex: number;
  totalSteps: number;
  isPlaying: boolean;
  isMuted: boolean;
  isSpeaking: boolean;
  speechRate: number;
  voiceName: NeuralVoiceName;
  voiceEngine: VoiceEngineMode;
  onReset: () => void;
  onPrev: () => void;
  onTogglePlay: () => void;
  onNext: () => void;
  onScrub: (index: number) => void;
  onToggleMute: () => void;
  onChangeRate: (rate: number) => void;
  onChangeVoice: (voice: NeuralVoiceName) => void;
  onSpeakStep: () => void;
}

/**
 * Playback controls and voice narration.
 */
export function PlaybackBar({
  stepIndex,
  totalSteps,
  isPlaying,
  isMuted,
  isSpeaking,
  speechRate,
  voiceName,
  voiceEngine,
  onReset,
  onPrev,
  onTogglePlay,
  onNext,
  onScrub,
  onToggleMute,
  onChangeRate,
  onChangeVoice,
  onSpeakStep,
}: PlaybackBarProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl px-4 sm:px-5 py-3.5 flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-4">
      {/* Transport Controls */}
      <div className="flex items-center justify-center sm:justify-start gap-2 shrink-0">
        <button
          type="button"
          onClick={onReset}
          aria-label="Reset to step 1"
          className="h-10 px-3 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset</span>
        </button>

        <button
          type="button"
          onClick={onPrev}
          disabled={stepIndex <= 0}
          aria-label="Previous step"
          className="h-10 px-3 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          <SkipBack className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back</span>
        </button>

        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'Pause walkthrough' : 'Play walkthrough'}
          className="h-10 px-5 inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 active:bg-blue-800 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          {isPlaying ? (
            <>
              <Pause className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{stepIndex >= totalSteps - 1 ? 'Replay' : 'Play'}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onNext}
          disabled={stepIndex >= totalSteps - 1}
          aria-label="Next step"
          className="h-10 px-3 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          <span>Next</span>
          <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Timeline Scrubber */}
      <div className="flex-1 flex items-center gap-3 min-w-0">
        <label
          htmlFor="timeline-scrubber"
          className="font-mono text-xs font-semibold text-slate-600 whitespace-nowrap tabular-nums"
        >
          Step {stepIndex + 1} / {totalSteps}
        </label>
        <input
          id="timeline-scrubber"
          type="range"
          min={0}
          max={Math.max(0, totalSteps - 1)}
          value={stepIndex}
          onChange={(e) => onScrub(Number(e.target.value))}
          className="flex-1 accent-blue-600 cursor-pointer h-2"
        />
      </div>

      {/* Voice narration controls */}
      <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2 shrink-0">
        {/* 4-bar Equalizer (animates only while VoiceNarrator is actively speaking) */}
        <div
          aria-label={isSpeaking ? 'Narrator speaking' : 'Narrator idle'}
          className="h-5 w-5 flex items-end justify-center gap-[2px]"
        >
          <span
            className={`w-[3px] rounded-full bg-blue-600 origin-bottom transition-opacity ${
              isSpeaking ? 'h-4 animate-eq-1 opacity-100' : 'h-1.5 opacity-30'
            }`}
          />
          <span
            className={`w-[3px] rounded-full bg-blue-600 origin-bottom transition-opacity ${
              isSpeaking ? 'h-4 animate-eq-2 opacity-100' : 'h-2.5 opacity-30'
            }`}
          />
          <span
            className={`w-[3px] rounded-full bg-blue-600 origin-bottom transition-opacity ${
              isSpeaking ? 'h-4 animate-eq-3 opacity-100' : 'h-2 opacity-30'
            }`}
          />
          <span
            className={`w-[3px] rounded-full bg-blue-600 origin-bottom transition-opacity ${
              isSpeaking ? 'h-4 animate-eq-4 opacity-100' : 'h-1.5 opacity-30'
            }`}
          />
        </div>

        <button
          type="button"
          onClick={onSpeakStep}
          disabled={isMuted}
          aria-label="Read current step aloud"
          className="h-10 px-2.5 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          <AudioLines className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
          <span>Speak</span>
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted ? 'Unmute voice narration' : 'Mute voice narration'}
          className={`h-10 px-3 inline-flex items-center gap-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-blue-600 ${
            isMuted
              ? 'border-slate-300 bg-slate-50 text-slate-600 hover:bg-slate-100'
              : 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'
          }`}
        >
          {isMuted ? (
            <>
              <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Muted</span>
            </>
          ) : (
            <>
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{voiceEngine === 'neural' ? 'AI voice' : 'Browser voice'}</span>
            </>
          )}
        </button>

        <label className="sr-only" htmlFor="voice-persona-select">
          Voice persona
        </label>
        <select
          id="voice-persona-select"
          value={voiceName}
          onChange={(e) => onChangeVoice(e.target.value as NeuralVoiceName)}
          disabled={isMuted}
          aria-label="Voice persona"
          className="h-10 px-2.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          {VOICE_PERSONAS.map((persona) => (
            <option key={persona.id} value={persona.id}>
              {persona.label} · {persona.tone.split(' ')[0]}
            </option>
          ))}
        </select>

        <label className="sr-only" htmlFor="speech-rate-select">
          Narration speed
        </label>
        <select
          id="speech-rate-select"
          value={speechRate}
          onChange={(e) => onChangeRate(Number(e.target.value))}
          className="h-10 px-2.5 rounded-lg border border-slate-300 bg-white text-xs font-mono font-semibold text-slate-700 focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          <option value={0.85}>0.85x</option>
          <option value={1}>1.0x</option>
          <option value={1.25}>1.25x</option>
          <option value={1.5}>1.5x</option>
        </select>
      </div>
    </div>
  );
}
