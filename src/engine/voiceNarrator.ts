export type NeuralVoiceName = 'Kore' | 'Puck' | 'Zephyr' | 'Charon' | 'Fenrir';

export interface VoicePersonaSpec {
  id: NeuralVoiceName;
  label: string;
  tone: string;
}

export const VOICE_PERSONAS: VoicePersonaSpec[] = [
  { id: 'Kore', label: 'Kore', tone: 'Warm & Clear Tutor' },
  { id: 'Puck', label: 'Puck', tone: 'Bright & Expressive' },
  { id: 'Zephyr', label: 'Zephyr', tone: 'Calm & Analytical' },
  { id: 'Charon', label: 'Charon', tone: 'Deep & Resonant' },
  { id: 'Fenrir', label: 'Fenrir', tone: 'Crisp & Focused' },
];

export type VoiceEngineMode = 'neural' | 'browser';

export interface SpeakOptions {
  onStart?: () => void;
  onEnd?: () => void;
  onEngineChange?: (engine: VoiceEngineMode) => void;
}

/**
 * LAYER 4: Studio Neural Voice Narrator (Gemini 3.8 Flash Lite TTS + Web Speech fallback)
 */
export class VoiceNarrator {
  private muted: boolean = false;
  private rate: number = 1.0;
  private voiceName: NeuralVoiceName = 'Kore';
  private useNeuralTts: boolean = true;
  private preferredBrowserVoice: SpeechSynthesisVoice | null = null;
  private activeSessionId: number = 0;
  private activeAudio: HTMLAudioElement | null = null;
  private abortController: AbortController | null = null;
  private audioUrlCache = new Map<string, string>();
  private inflightCache = new Map<string, Promise<string | null>>();

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.selectBestBrowserVoice();
      window.speechSynthesis.onvoiceschanged = () => {
        this.selectBestBrowserVoice();
      };
    }
  }

  get isSupported(): boolean {
    return typeof window !== 'undefined';
  }

  get isMuted(): boolean {
    return this.muted;
  }

  get playbackRate(): number {
    return this.rate;
  }

  get currentVoice(): NeuralVoiceName {
    return this.voiceName;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) {
      this.stop();
    }
  }

  setRate(rate: number): void {
    this.rate = Math.max(0.75, Math.min(1.6, rate));
    if (this.activeAudio) {
      this.activeAudio.playbackRate = this.rate;
    }
  }

  setVoice(voice: NeuralVoiceName): void {
    this.voiceName = voice;
    this.useNeuralTts = true;
  }

  private getCacheKey(text: string): string {
    return `${this.voiceName}::${text.trim()}`;
  }

  private async fetchNeuralAudioUrl(
    text: string,
    signal?: AbortSignal
  ): Promise<string | null> {
    if (!this.useNeuralTts || typeof fetch === 'undefined') return null;

    const key = this.getCacheKey(text);
    const cached = this.audioUrlCache.get(key);
    if (cached) return cached;

    const inflight = this.inflightCache.get(key);
    if (inflight) return inflight;

    const requestPromise = (async (): Promise<string | null> => {
      try {
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text,
            voiceName: this.voiceName,
          }),
          signal,
        });

        if (!res.ok) {
          // Only give up on neural voice for permanent failures (missing/invalid key).
          // Transient 503/429s fall back to the browser voice for this line only.
          let code = '';
          try {
            code = String(((await res.json()) as { code?: string }).code ?? '');
          } catch {
            // non-JSON error body
          }
          if (code === 'API_KEY_MISSING' || code === 'API_KEY_INVALID' || res.status === 403) {
            this.useNeuralTts = false;
          }
          return null;
        }

        const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
        if (!data.audioBase64) return null;

        const binaryStr = atob(data.audioBase64);
        const bytes = new Uint8Array(binaryStr.length);
        for (let i = 0; i < binaryStr.length; i++) {
          bytes[i] = binaryStr.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: data.mimeType || 'audio/wav' });
        const objectUrl = URL.createObjectURL(blob);

        if (this.audioUrlCache.size > 48) {
          const oldestKey = this.audioUrlCache.keys().next().value;
          if (oldestKey) {
            const oldUrl = this.audioUrlCache.get(oldestKey);
            if (oldUrl) URL.revokeObjectURL(oldUrl);
            this.audioUrlCache.delete(oldestKey);
          }
        }
        this.audioUrlCache.set(key, objectUrl);
        return objectUrl;
      } catch {
        return null;
      } finally {
        this.inflightCache.delete(key);
      }
    })();

    this.inflightCache.set(key, requestPromise);
    return requestPromise;
  }

  prefetch(text: string): void {
    if (this.muted || !this.useNeuralTts || !text.trim()) return;
    void this.fetchNeuralAudioUrl(text);
  }

  private selectBestBrowserVoice(): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return;

    const scoreVoice = (voice: SpeechSynthesisVoice): number => {
      const name = voice.name.toLowerCase();
      const lang = voice.lang.toLowerCase();
      if (!lang.startsWith('en')) return -100;
      let score = lang === 'en-us' ? 15 : 10;
      if (name.includes('google') && name.includes('us')) score += 40;
      else if (name.includes('natural') || name.includes('neural')) score += 35;
      else if (name.includes('samantha') || name.includes('daniel') || name.includes('aria')) score += 30;
      else if (name.includes('google') || name.includes('microsoft')) score += 20;
      if (voice.localService) score += 5;
      return score;
    };

    const ranked = [...voices].sort((a, b) => scoreVoice(b) - scoreVoice(a));
    this.preferredBrowserVoice = ranked[0] ?? null;
  }

  private speakWithBrowserFallback(
    text: string,
    sessionId: number,
    options: SpeakOptions
  ): void {
    options.onEngineChange?.('browser');
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      options.onEnd?.();
      return;
    }

    try {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = this.rate;
      utterance.pitch = 1.0;
      if (!this.preferredBrowserVoice) {
        this.selectBestBrowserVoice();
      }
      if (this.preferredBrowserVoice) {
        utterance.voice = this.preferredBrowserVoice;
      }

      utterance.onstart = () => {
        if (this.activeSessionId === sessionId) options.onStart?.();
      };
      utterance.onend = () => {
        if (this.activeSessionId === sessionId) options.onEnd?.();
      };
      utterance.onerror = () => {
        if (this.activeSessionId === sessionId) options.onEnd?.();
      };

      window.speechSynthesis.speak(utterance);
    } catch {
      options.onEnd?.();
    }
  }

  speak(text: string, options: SpeakOptions = {}): void {
    this.stop();
    const sessionId = ++this.activeSessionId;

    if (this.muted || !text.trim()) {
      return;
    }

    const controller = new AbortController();
    this.abortController = controller;

    void (async () => {
      const audioUrl = await this.fetchNeuralAudioUrl(text, controller.signal);
      if (this.activeSessionId !== sessionId) return;

      if (audioUrl) {
        options.onEngineChange?.('neural');
        const audio = new Audio(audioUrl);
        audio.playbackRate = this.rate;
        this.activeAudio = audio;

        audio.onplay = () => {
          if (this.activeSessionId === sessionId) options.onStart?.();
        };
        audio.onended = () => {
          if (this.activeSessionId === sessionId) {
            this.activeAudio = null;
            options.onEnd?.();
          }
        };
        audio.onerror = () => {
          if (this.activeSessionId === sessionId) {
            this.activeAudio = null;
            this.speakWithBrowserFallback(text, sessionId, options);
          }
        };

        try {
          await audio.play();
          return;
        } catch {
          if (this.activeSessionId === sessionId) {
            this.activeAudio = null;
            this.speakWithBrowserFallback(text, sessionId, options);
          }
          return;
        }
      }

      if (this.activeSessionId === sessionId) {
        this.speakWithBrowserFallback(text, sessionId, options);
      }
    })();
  }

  stop(): void {
    this.activeSessionId++;
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
    if (this.activeAudio) {
      this.activeAudio.pause();
      this.activeAudio.currentTime = 0;
      this.activeAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore headless cancel quirks
      }
    }
  }
}
