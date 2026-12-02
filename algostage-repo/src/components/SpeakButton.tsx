import { useEffect, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { VoiceNarrator } from '../engine/voiceNarrator';
import { sanitizeSpokenNarration } from '../engine/skillSpec';

// One shared narrator, so starting one "Listen" stops any other.
let shared: VoiceNarrator | null = null;
let activeOwner: symbol | null = null;
const listeners = new Set<() => void>();
const narrator = () => (shared ??= new VoiceNarrator());

/** Turns light Markdown (`code`, **bold**, bullets) into something pleasant to hear. */
export function toSpeech(text: string): string {
  return sanitizeSpokenNarration(
    text
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/^\s*[-*]\s+/gm, '')
      .replace(/O\(([^)]*)\)/g, (_m, inner: string) => `O of ${inner.replace(/\^2/g, ' squared').replace(/\*/g, ' times ')}`)
      .replace(/\n+/g, '. ')
  );
}

/** Small "Listen" button that reads `text` aloud on demand. */
export function SpeakButton({ text, label = 'Listen', className = '' }: { text: string; label?: string; className?: string }) {
  const [me] = useState(() => Symbol('speak'));
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    const sync = () => setSpeaking(activeOwner === me);
    listeners.add(sync);
    return () => {
      listeners.delete(sync);
      if (activeOwner === me) {
        narrator().stop();
        activeOwner = null;
      }
    };
  }, [me]);

  const notify = () => listeners.forEach((fn) => fn());

  return (
    <button
      type="button"
      onClick={() => {
        const n = narrator();
        if (activeOwner === me) {
          n.stop();
          activeOwner = null;
          notify();
          return;
        }
        n.stop();
        activeOwner = me;
        notify();
        n.setMuted(false);
        n.speak(toSpeech(text), {
          onEnd: () => {
            if (activeOwner === me) {
              activeOwner = null;
              notify();
            }
          },
        });
      }}
      aria-label={speaking ? 'Stop reading' : `${label}: read this aloud`}
      className={`inline-flex items-center gap-1 h-7 px-2 rounded-md text-xs font-semibold border transition-colors ${
        speaking ? 'border-blue-300 bg-blue-50 text-blue-700' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
      } ${className}`}
    >
      {speaking ? <Square className="w-3 h-3" fill="currentColor" aria-hidden="true" /> : <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />}
      {speaking ? 'Stop' : label}
    </button>
  );
}
