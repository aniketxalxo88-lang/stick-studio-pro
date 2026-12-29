// AI Voice Generator (TTS): Web Speech + Capacitor TTS bridge + optional ElevenLabs / OpenAI API

import { getSettings } from './storage.js';
import { estimateSpeechDuration, isHindiText } from './scriptParser.js';

class TtsService {
  constructor() {
    this.voices = [];
    this.activeAudio = null;
    this.speaking = false;
    this.listeners = new Set();
    this.initVoices();
  }

  initVoices() {
    if (!('speechSynthesis' in window)) return;
    const load = () => {
      this.voices = window.speechSynthesis.getVoices() || [];
      this.notifyVoices();
    };
    load();
    window.speechSynthesis.onvoiceschanged = load;
  }

  onVoicesChange(cb) {
    this.listeners.add(cb);
    if (this.voices.length > 0) cb(this.getSortedVoices());
    return () => this.listeners.delete(cb);
  }

  notifyVoices() {
    const sorted = this.getSortedVoices();
    this.listeners.forEach((cb) => cb(sorted));
  }

  getSortedVoices(preferredLang = '') {
    const all = this.voices || [];
    const filtered = preferredLang
      ? all.filter((v) => v.lang.toLowerCase().startsWith(preferredLang.slice(0, 2).toLowerCase()))
      : all;
    const pool = filtered.length > 0 ? filtered : all;
    return [...pool].sort((a, b) => {
      const aHi = a.lang.toLowerCase().startsWith('hi');
      const bHi = b.lang.toLowerCase().startsWith('hi');
      const aEn = a.lang.toLowerCase().startsWith('en');
      const bEn = b.lang.toLowerCase().startsWith('en');
      if (aHi !== bHi) return aHi ? -1 : 1;
      if (aEn !== bEn) return aEn ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
  }

  hasCapacitorTts() {
    return Boolean(window.Capacitor?.Plugins?.TextToSpeech);
  }

  pickVoice(lang, voiceName) {
    const all = this.voices || [];
    if (voiceName) {
      const exact = all.find((v) => v.name === voiceName);
      if (exact) return exact;
    }
    const targetPrefix = (lang || 'en').slice(0, 2).toLowerCase();
    return (
      all.find((v) => v.lang.toLowerCase() === (lang || '').toLowerCase()) ||
      all.find((v) => v.lang.toLowerCase().startsWith(targetPrefix)) ||
      all[0] ||
      null
    );
  }

  stop() {
    this.speaking = false;
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
    if (this.hasCapacitorTts()) {
      try {
        window.Capacitor.Plugins.TextToSpeech.stop?.();
      } catch {}
    }
    if (this.activeAudio) {
      try {
        this.activeAudio.pause();
        this.activeAudio.currentTime = 0;
      } catch {}
      this.activeAudio = null;
    }
  }

  /**
   * Speaks a scene line and returns actual elapsed duration (in seconds) for automatic sync.
   */
  async speak(text, options = {}) {
    this.stop();
    const clean = (text || '').trim();
    if (!clean) return { duration: 2.5, provider: 'none' };

    const settings = getSettings();
    const speed = Math.max(0.8, Math.min(1.3, Number(options.speed) || 1.0));
    const pitch = Math.max(0.7, Math.min(1.4, Number(options.pitch) || 1.0));
    const lang = options.lang || (isHindiText(clean) ? 'hi-IN' : 'en-US');
    const voiceName = options.voiceName || '';

    // 1. Optional ElevenLabs API if configured
    if (settings.ttsProvider === 'elevenlabs' && settings.elevenLabsApiKey) {
      try {
        const res = await this.speakElevenLabs(clean, settings, speed);
        return res;
      } catch (err) {
        console.warn('ElevenLabs TTS failed, falling back to device TTS:', err);
      }
    }

    // 2. Optional OpenAI TTS API if configured
    if (settings.ttsProvider === 'openai' && settings.openAiApiKey) {
      try {
        const res = await this.speakOpenAi(clean, settings, speed);
        return res;
      } catch (err) {
        console.warn('OpenAI TTS failed, falling back to device TTS:', err);
      }
    }

    // 3. Native Capacitor TTS plugin on Android if installed
    if (this.hasCapacitorTts()) {
      try {
        const started = performance.now();
        this.speaking = true;
        options.onStart?.();
        await window.Capacitor.Plugins.TextToSpeech.speak({
          text: clean,
          lang,
          rate: speed,
          pitch,
          volume: 1.0,
        });
        this.speaking = false;
        const duration = Math.max(1.5, Math.round(((performance.now() - started) / 1000) * 10) / 10);
        options.onEnd?.(duration);
        return { duration, provider: 'capacitor' };
      } catch (err) {
        this.speaking = false;
        console.warn('Capacitor TTS failed, falling back to Web Speech:', err);
      }
    }

    // 4. Web Speech API
    if ('speechSynthesis' in window) {
      return new Promise((resolve) => {
        const utter = new SpeechSynthesisUtterance(clean);
        const voice = this.pickVoice(lang, voiceName);
        if (voice) utter.voice = voice;
        utter.lang = voice?.lang || lang;
        utter.rate = speed;
        utter.pitch = pitch;

        let startedAt = 0;
        let settled = false;
        const finish = (actualSec) => {
          if (settled) return;
          settled = true;
          this.speaking = false;
          const dur = actualSec || estimateSpeechDuration(clean, speed);
          options.onEnd?.(dur);
          resolve({ duration: dur, provider: 'webspeech' });
        };

        utter.onstart = () => {
          startedAt = performance.now();
          this.speaking = true;
          options.onStart?.();
        };
        utter.onend = () => {
          const elapsed = startedAt ? (performance.now() - startedAt) / 1000 : 0;
          const synced = elapsed > 0.6 ? Math.round((elapsed + 0.35) * 10) / 10 : estimateSpeechDuration(clean, speed);
          finish(synced);
        };
        utter.onerror = () => finish(estimateSpeechDuration(clean, speed));

        try {
          window.speechSynthesis.speak(utter);
          // Safety guard if browser doesn't fire onend
          const guardMs = Math.max(6000, estimateSpeechDuration(clean, speed) * 2400);
          setTimeout(() => finish(null), guardMs);
        } catch {
          finish(null);
        }
      });
    }

    const est = estimateSpeechDuration(clean, speed);
    return { duration: est, provider: 'estimated' };
  }

  async speakElevenLabs(text, settings, speed) {
    const voiceId = settings.elevenLabsVoiceId || '21m00Tcm4TlvDq8ikWAM';
    const resp = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'xi-api-key': settings.elevenLabsApiKey,
      },
      body: JSON.stringify({
        text,
        model_id: 'eleven_multilingual_v2',
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
          speed,
        },
      }),
    });
    if (!resp.ok) throw new Error(`ElevenLabs HTTP ${resp.status}`);
    const blob = await resp.blob();
    return this.playAudioBlob(blob, 'elevenlabs');
  }

  async speakOpenAi(text, settings, speed) {
    const resp = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${settings.openAiApiKey}`,
      },
      body: JSON.stringify({
        model: 'tts-1',
        voice: settings.openAiVoice || 'alloy',
        input: text,
        speed,
      }),
    });
    if (!resp.ok) throw new Error(`OpenAI HTTP ${resp.status}`);
    const blob = await resp.blob();
    return this.playAudioBlob(blob, 'openai');
  }

  async fetchVoiceBlob(text, speed = 1.0) {
    const clean = (text || '').trim();
    if (!clean) return null;
    const settings = getSettings();
    if (settings.ttsProvider === 'elevenlabs' && settings.elevenLabsApiKey) {
      const voiceId = settings.elevenLabsVoiceId || '21m00Tcm4TlvDq8ikWAM';
      const resp = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'xi-api-key': settings.elevenLabsApiKey,
        },
        body: JSON.stringify({
          text: clean,
          model_id: 'eleven_multilingual_v2',
          voice_settings: { stability: 0.5, similarity_boost: 0.75, speed },
        }),
      });
      if (!resp.ok) throw new Error(`ElevenLabs HTTP ${resp.status}`);
      return await resp.blob();
    }
    if (settings.ttsProvider === 'openai' && settings.openAiApiKey) {
      const resp = await fetch('https://api.openai.com/v1/audio/speech', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${settings.openAiApiKey}`,
        },
        body: JSON.stringify({
          model: 'tts-1',
          voice: settings.openAiVoice || 'alloy',
          input: clean,
          speed,
        }),
      });
      if (!resp.ok) throw new Error(`OpenAI HTTP ${resp.status}`);
      return await resp.blob();
    }
    return null;
  }

  playAudioBlob(blob, provider) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      this.activeAudio = audio;
      this.speaking = true;

      audio.onended = () => {
        this.speaking = false;
        const dur = Number.isFinite(audio.duration) ? Math.round((audio.duration + 0.25) * 10) / 10 : 3.0;
        URL.revokeObjectURL(url);
        this.activeAudio = null;
        resolve({ duration: dur, provider });
      };
      audio.onerror = (e) => {
        this.speaking = false;
        URL.revokeObjectURL(url);
        this.activeAudio = null;
        reject(e);
      };
      audio.play().catch(reject);
    });
  }
}

export const ttsService = new TtsService();
