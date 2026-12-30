// AI Voice Generator (TTS)
// Supports @capacitor-community/text-to-speech on native Android WebView (fixing silent Web Speech API),
// Bhojpuri (bho-IN) with graceful fallback to Hindi (hi-IN), English (en-IN/en-US/en-GB),
// Web Speech API browser fallback, and optional ElevenLabs / OpenAI custom API keys.

import { getSettings } from './storage.js';
import { estimateSpeechDuration, isHindiText } from './scriptParser.js';

export const LANGUAGE_OPTIONS = [
  { value: 'en-US', label: 'English (US)' },
  { value: 'en-IN', label: 'English (India)' },
  { value: 'en-GB', label: 'English (UK)' },
  { value: 'hi-IN', label: 'Hindi (हिन्दी)' },
  { value: 'bho-IN', label: 'Bhojpuri (भोजपुरी)' },
];

export function getSampleTextForLang(lang = 'en-US') {
  const l = (lang || 'en-US').toLowerCase();
  if (l.startsWith('bho')) {
    return 'नमस्कार! स्टिकस्टूडियो प्रो में राउर स्वागत बा। आज हमनी के एगो मज़ेदार कहानी बनावे जा रहल बानी जा!';
  }
  if (l.startsWith('hi')) {
    return 'नमस्ते! स्टिकस्टूडियो प्रो में आपका स्वागत है। चलिए आज एक शानदार कार्टून वीडियो बनाते हैं!';
  }
  if (l === 'en-in') {
    return 'Hello and welcome to StickStudio Pro! Your cartoon video voiceover is working smoothly.';
  }
  return 'Welcome to StickStudio Pro! Your voiceover sounds crisp and ready.';
}

export function getRoleSampleText(role = 'boy', lang = 'hi-IN') {
  const l = String(lang || 'hi-IN').toLowerCase();
  const isBho = l.startsWith('bho');
  const isHi = l.startsWith('hi') || isBho;
  if (role === 'old-man') {
    if (isBho) return 'अरे बेटा, ज़िन्दगी में हमेशा धैर्य आ समझदारी से काम लेवे के चाहीं।';
    if (isHi) return 'अरे बेटा, ज़िन्दगी में हमेशा धैर्य और समझदारी से काम लेना चाहिए।';
    return 'Take your time, my child. Patience and wisdom always win in the end.';
  }
  if (role === 'girl') {
    if (isBho) return 'अरे वाह! आज के वीडियो त बहुत सुंदर आ मज़ेदार लगत बा!';
    if (isHi) return 'अरे वाह! आज की कहानी तो बहुत प्यारी और मज़ेदार लग रही है!';
    return 'Oh wow! This story looks so natural, lively, and super fun to watch!';
  }
  // Young Boy / Hero
  if (isBho) return 'नमस्कार दोस्त! चल जा आज एगो कमाल के कहानी देखल जाव!';
  if (isHi) return 'नमस्ते दोस्त! चलिए आज एक कमाल की कहानी साथ मिलकर देखते हैं!';
  return 'Hey friend! Let us check out an awesome story together right now!';
}

// Natural, realistic human voice presets (NO extreme robotic pitch shifting!)
// Pitch kept safely within 0.88–1.10 and rate within 0.84–1.04, paired automatically
// with Neural / Natural Male & Female voices (Madhur / Swara / Google हिन्दी).
export const CHARACTER_VOICE_PROFILES = {
  // Young Boy / Hero (लड़का): Natural male, pitch 1.02, rate 0.98
  'classic-man':    { label: 'Young Man · Natural', pitch: 1.02, rate: 0.98, gender: 'male' },
  'student':        { label: 'Young Boy · Natural', pitch: 1.02, rate: 0.98, gender: 'male' },
  'office-worker':  { label: 'Young Man · Calm',    pitch: 1.00, rate: 0.96, gender: 'male' },
  'athlete':        { label: 'Young Hero · Active', pitch: 1.03, rate: 1.00, gender: 'male' },
  'coder-gamer':    { label: 'Young Boy · Crisp',   pitch: 1.04, rate: 1.00, gender: 'male' },
  'scientist':      { label: 'Man · Clear',         pitch: 1.00, rate: 0.95, gender: 'male' },
  'chef':           { label: 'Man · Warm',          pitch: 1.01, rate: 0.96, gender: 'male' },
  'superhero':      { label: 'Hero · Steady',       pitch: 0.97, rate: 0.95, gender: 'male' },
  'robot':          { label: 'Balanced Voice',      pitch: 0.96, rate: 0.94, gender: 'neutral' },

  // Old Man / Elder (बुढ़ा / दादा / सेठ / बॉस): Natural male, pitch 0.88, rate 0.84
  'grandpa':        { label: 'Old Man · Calm',      pitch: 0.88, rate: 0.84, gender: 'male' },
  'professor':      { label: 'Elder · Wise',        pitch: 0.88, rate: 0.84, gender: 'male' },
  'shopkeeper':     { label: 'Elder · Friendly',    pitch: 0.90, rate: 0.86, gender: 'male' },
  'rich-investor':  { label: 'Seth · Deep Calm',    pitch: 0.88, rate: 0.84, gender: 'male' },
  'ceo-boss':       { label: 'Boss · Measured',     pitch: 0.88, rate: 0.86, gender: 'male' },
  'shadow-villain': { label: 'Villain · Deep',      pitch: 0.88, rate: 0.84, gender: 'male' },
  'police-officer': { label: 'Officer · Firm',      pitch: 0.90, rate: 0.88, gender: 'male' },
  'ninja':          { label: 'Low Calm Male',       pitch: 0.90, rate: 0.88, gender: 'male' },

  // Girl / Woman (लड़की / औरत): Natural female, pitch 1.02, rate 0.95
  'woman':          { label: 'Woman · Natural',     pitch: 1.02, rate: 0.95, gender: 'female' },
  'support-agent':  { label: 'Girl · Natural',      pitch: 1.03, rate: 0.96, gender: 'female' },
  'doctor':         { label: 'Woman · Gentle',      pitch: 1.00, rate: 0.93, gender: 'female' },
  'neon-cyberpunk': { label: 'Girl · Bright',       pitch: 1.04, rate: 0.97, gender: 'female' },

  // Old Woman / Grandma (दादी / बुढ़िया): Natural female, pitch 0.92, rate 0.84
  'grandma':        { label: 'Grandma · Soft',      pitch: 0.92, rate: 0.84, gender: 'female' },
  'ghost':          { label: 'Soft Whisper',        pitch: 0.94, rate: 0.85, gender: 'female' },

  // Kid (बच्चा): Natural female/male, pitch 1.10, rate 1.02
  'kid':            { label: 'Kid · Lively',        pitch: 1.10, rate: 1.02, gender: 'female' },
};

export function getCharacterVoiceProfile(charId, slotIndex = 0, expression = 'neutral') {
  const base = CHARACTER_VOICE_PROFILES[charId] || { label: 'Natural Voice', pitch: 1.0, rate: 0.95, gender: 'neutral' };
  // Very subtle per-slot nuance (never distorting into robotic range!)
  const slotOffset = slotIndex === 0 ? 0 : (slotIndex % 2 === 1 ? 0.015 : -0.015);
  let pitch = base.pitch + slotOffset;
  let rate = base.rate;

  // Subtle human emotion cadence (never extreme pitch shifts)
  if (expression === 'angry' || expression === 'shouting') {
    rate += 0.04;
    pitch += base.pitch < 0.93 ? -0.01 : 0.02;
  } else if (expression === 'laughing' || expression === 'happy') {
    rate += 0.03;
    pitch += 0.02;
  } else if (expression === 'shocked') {
    rate += 0.04;
    pitch += 0.03;
  } else if (expression === 'sad') {
    rate -= 0.03;
    pitch -= 0.02;
  } else if (expression === 'thinking') {
    rate -= 0.02;
  }

  return {
    label: base.label,
    gender: base.gender,
    // Strict human-like natural bounds (no robotic distortion)
    pitch: Math.round(Math.max(0.88, Math.min(1.10, pitch)) * 100) / 100,
    rate: Math.round(Math.max(0.84, Math.min(1.04, rate)) * 100) / 100,
  };
}

export function getVoiceQualityTag(voice) {
  const name = String(voice?.name || '').toLowerCase();
  if (name.includes('natural')) return 'Natural';
  if (name.includes('neural') || name.includes('wavenet')) return 'Neural';
  if (name.includes('google')) return 'Google';
  return 'Local';
}

export function detectVoiceGender(voice) {
  const name = String(voice?.name || '').toLowerCase();
  if (/(swara|neerja|ananya|kavya|heera|kalpana|lekha|veena|aditi|aria|jenny|zira|samantha|victoria|karen|tessa|female|woman|girl|hi-in-x-hia|hi-in-x-hie)/i.test(name)) {
    return 'female';
  }
  if (/(madhur|prabhat|rishi|hemant|kunal|rehaan|madhuronline|david|mark|alex|daniel|guy|fred|male|man|boy|hi-in-x-hid|hi-in-x-hic)/i.test(name)) {
    return 'male';
  }
  return 'unknown';
}

class TtsService {
  constructor() {
    this.voices = [];
    this.supportedLangs = null;
    this.activeAudio = null;
    this.speaking = false;
    this.listeners = new Set();
    this._cachedPlugin = null;
    this.initVoices();
  }

  isNativePlatform() {
    try {
      return Boolean(window.Capacitor?.isNativePlatform?.());
    } catch {
      return false;
    }
  }

  getNativeTts() {
    if (this._cachedPlugin) return this._cachedPlugin;
    try {
      if (window.Capacitor?.Plugins?.TextToSpeech) {
        this._cachedPlugin = window.Capacitor.Plugins.TextToSpeech;
        return this._cachedPlugin;
      }
      if (typeof window.Capacitor?.registerPlugin === 'function' && this.isNativePlatform()) {
        this._cachedPlugin = window.Capacitor.registerPlugin('TextToSpeech');
        return this._cachedPlugin;
      }
    } catch (err) {
      console.warn('Capacitor TextToSpeech plugin lookup failed:', err);
    }
    return null;
  }

  hasCapacitorTts() {
    return Boolean(this.getNativeTts());
  }

  async initVoices() {
    // Prefer native Capacitor TTS voices on Android/iOS APK
    const nativeTts = this.getNativeTts();
    if (nativeTts && this.isNativePlatform()) {
      try {
        const res = await nativeTts.getSupportedVoices?.();
        if (Array.isArray(res?.voices) && res.voices.length > 0) {
          this.voices = res.voices.map((v, idx) => ({
            ...v,
            voiceIndex: idx,
          }));
          this.notifyVoices();
        }
      } catch (err) {
        console.warn('Could not load native TTS voices:', err);
      }
      try {
        const langRes = await nativeTts.getSupportedLanguages?.();
        if (Array.isArray(langRes?.languages)) {
          this.supportedLangs = langRes.languages.map((l) => String(l).toLowerCase().replace('_', '-'));
        }
      } catch {
        // Optional helper
      }
      return;
    }

    // Browser Web Speech API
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

  scoreVoiceQuality(voice) {
    const n = String(voice?.name || '').toLowerCase();
    const l = String(voice?.lang || '').toLowerCase().replace('_', '-');
    let score = 0;
    // Language affinity
    if (l.startsWith('bho')) score += 120;
    else if (l === 'hi-in' || l.startsWith('hi-')) score += 110;
    else if (l.startsWith('hi')) score += 100;
    else if (l === 'en-in') score += 80;
    else if (l.startsWith('en')) score += 60;
    // Neural / Natural human-like priority (Edge & Chrome best voices first!)
    if (n.includes('madhur') && n.includes('natural')) score += 95;
    if (n.includes('swara') && n.includes('natural')) score += 95;
    if (n.includes('online (natural)') || n.includes('natural')) score += 85;
    else if (n.includes('neural') || n.includes('wavenet')) score += 75;
    else if (n.includes('google') && (n.includes('हिन्दी') || n.includes('hindi') || l.startsWith('hi'))) score += 70;
    else if (n.includes('google')) score += 45;
    // Penalize generic local robotic voices when online neural voices exist
    if (voice?.localService === false) score += 15;
    return score;
  }

  getSortedVoices(preferredLang = '') {
    const all = this.voices || [];
    const prefix = preferredLang ? preferredLang.slice(0, 3).toLowerCase().replace('-', '') : '';
    const filtered = prefix
      ? all.filter((v) => {
          const vl = (v.lang || '').toLowerCase().replace('_', '-');
          if (prefix === 'bho') return vl.startsWith('bho') || vl.startsWith('hi');
          return vl.startsWith(prefix.slice(0, 2));
        })
      : all;
    const pool = filtered.length > 0 ? filtered : all;
    return [...pool].sort((a, b) => {
      const diff = this.scoreVoiceQuality(b) - this.scoreVoiceQuality(a);
      if (diff !== 0) return diff;
      return (a.name || '').localeCompare(b.name || '');
    });
  }

  /**
   * Builds ordered fallback language list so Bhojpuri (bho-IN) cleanly tries bho-IN first
   * and falls back to hi-IN (for clear Devanagari narration on Android/Web Speech).
   */
  getLangCandidates(requestedLang = 'en-US') {
    const norm = String(requestedLang || 'en-US').replace('_', '-');
    const lower = norm.toLowerCase();
    if (lower.startsWith('bho')) return ['bho-IN', 'hi-IN', 'hi', 'en-IN', 'en-US'];
    if (lower.startsWith('hi')) return ['hi-IN', 'hi', 'en-IN', 'en-US'];
    if (lower === 'en-in') return ['en-IN', 'en-GB', 'en-US', 'en'];
    if (lower === 'en-gb') return ['en-GB', 'en-US', 'en'];
    return [norm, 'en-US', 'en'];
  }

  async resolveNativeLang(nativeTts, requestedLang) {
    const candidates = this.getLangCandidates(requestedLang);
    for (const candidate of candidates) {
      try {
        if (typeof nativeTts.isLanguageSupported === 'function') {
          const check = await nativeTts.isLanguageSupported({ lang: candidate });
          if (check?.supported) {
            return {
              lang: candidate,
              fallbackUsed: candidate.toLowerCase() !== String(requestedLang).toLowerCase(),
            };
          }
        } else if (this.supportedLangs && this.supportedLangs.includes(candidate.toLowerCase())) {
          return {
            lang: candidate,
            fallbackUsed: candidate.toLowerCase() !== String(requestedLang).toLowerCase(),
          };
        }
      } catch {
        // Continue to next candidate
      }
    }
    // If capability query returned nothing, try requestedLang directly or hi-IN for Bhojpuri
    return {
      lang: String(requestedLang).toLowerCase().startsWith('bho') ? 'hi-IN' : candidates[0],
      fallbackUsed: String(requestedLang).toLowerCase().startsWith('bho'),
    };
  }

  isIndicLang(lang = '') {
    const l = String(lang).toLowerCase();
    return l.startsWith('hi') || l.startsWith('bho');
  }

  /**
   * Computes a slightly slower clear pronunciation rate (0.92-0.95 when slider is near 1.0x)
   * for Hindi and Bhojpuri Devanagari scripts.
   */
  getEffectiveRate(speed, lang) {
    const raw = Math.max(0.8, Math.min(1.3, Number(speed) || 1.0));
    if (this.isIndicLang(lang)) {
      if (raw >= 0.96 && raw <= 1.05) return 0.93;
      return Math.max(0.8, Math.min(1.25, Math.round(raw * 0.94 * 100) / 100));
    }
    return raw;
  }

  /**
   * Explicitly searches for a genuine Bhojpuri or Hindi voice (e.g., Google Hindi, hi-IN,
   * or any voice whose lang/name matches hi/hindi/bhojpuri) instead of falling back to English.
   */
  findBestIndicVoice(allVoices = [], requestedLang = 'hi-IN') {
    if (!Array.isArray(allVoices) || allVoices.length === 0) return null;
    const norm = (s) => String(s || '').toLowerCase().replace('_', '-');
    const isBho = String(requestedLang).toLowerCase().startsWith('bho');

    // 1. Exact Bhojpuri match when requested
    if (isBho) {
      const bho = allVoices.find((v) => {
        const vl = norm(v.lang);
        const vn = norm(v.name);
        return vl.startsWith('bho') || vn.includes('bhojpuri');
      });
      if (bho) return bho;
    }

    // 2. Priority 1: Google Hindi / hi-IN exact
    const googleHi = allVoices.find((v) => {
      const vl = norm(v.lang);
      const vn = norm(v.name);
      return (vn.includes('google') && (vn.includes('hindi') || vl.startsWith('hi'))) ||
             (vl === 'hi-in' && vn.includes('hindi'));
    });
    if (googleHi) return googleHi;

    // 3. Priority 2: Any hi-IN or hi-* language tag
    const hiExact = allVoices.find((v) => {
      const vl = norm(v.lang);
      return vl === 'hi-in' || vl.startsWith('hi-');
    });
    if (hiExact) return hiExact;

    // 4. Priority 3: Any voice containing 'hi' word/tag or 'hindi' in name (never English!)
    const hiLoose = allVoices.find((v) => {
      const vl = norm(v.lang);
      const vn = norm(v.name);
      return vl === 'hi' || /\bhi\b/.test(vl) || vn.includes('hindi') || vn.includes('हिन्दी') || vn.includes('हिंदी');
    });
    return hiLoose || null;
  }

  async ensureNativeVoicesLoaded(nativeTts) {
    if (!nativeTts || (this.voices && this.voices.length > 0)) return;
    try {
      const res = await nativeTts.getSupportedVoices?.();
      if (Array.isArray(res?.voices) && res.voices.length > 0) {
        this.voices = res.voices.map((v, idx) => ({ ...v, voiceIndex: idx }));
        this.notifyVoices();
      }
    } catch {}
  }

  pickVoice(lang, voiceName, genderHint = '', slotIndex = 0) {
    const all = this.voices || [];
    if (voiceName) {
      const exact = all.find((v) => v.name === voiceName);
      if (exact) return exact;
    }
    const norm = (s) => String(s || '').toLowerCase().replace('_', '-');

    // Build candidate language pool first and SORT by neural/natural quality (Madhur / Swara / Google हिन्दी first!)
    let langPool = [];
    if (this.isIndicLang(lang)) {
      const isBho = String(lang).toLowerCase().startsWith('bho');
      langPool = all.filter((v) => {
        const vl = norm(v.lang);
        const vn = norm(v.name);
        return (isBho && (vl.startsWith('bho') || vn.includes('bhojpuri'))) ||
               vl === 'hi-in' || vl.startsWith('hi-') || vl === 'hi' ||
               /\bhi\b/.test(vl) || vn.includes('hindi') || vn.includes('हिन्दी') || vn.includes('हिंदी');
      });
    } else {
      const prefix = String(lang || 'en').toLowerCase().split('-')[0];
      langPool = all.filter((v) => norm(v.lang).startsWith(prefix));
    }

    langPool.sort((a, b) => this.scoreVoiceQuality(b) - this.scoreVoiceQuality(a));

    if (langPool.length > 0) {
      // ALWAYS search inside highest-quality tier first (Natural/Neural/Google) so we NEVER
      // pick a robotic local desktop voice (like Hemant Desktop) over Google हिन्दी / Madhur / Swara!
      const topQuality = this.scoreVoiceQuality(langPool[0]);
      const topTier = langPool.filter((v) => this.scoreVoiceQuality(v) >= topQuality - 25);

      if (genderHint === 'female') {
        const fem = topTier.find((v) => detectVoiceGender(v) === 'female');
        if (fem) return fem;
      } else if (genderHint === 'male') {
        const mal = topTier.find((v) => detectVoiceGender(v) === 'male');
        if (mal) return mal;
      }
      if (topTier.length >= 2) {
        return topTier[slotIndex % topTier.length];
      }
      return topTier[0];
    }

    if (this.isIndicLang(lang)) {
      const indic = this.findBestIndicVoice(all, lang);
      if (indic) return indic;
    }
    const candidates = this.getLangCandidates(lang);
    for (const cand of candidates) {
      const cl = cand.toLowerCase();
      const exact = all.find((v) => norm(v.lang) === cl);
      if (exact) return exact;
      const prefix = cl.split('-')[0];
      const byPrefix = all.find((v) => norm(v.lang).startsWith(prefix));
      if (byPrefix) return byPrefix;
    }
    return all[0] || null;
  }

  stop() {
    this.speaking = false;
    if (this._meterRaf) {
      cancelAnimationFrame(this._meterRaf);
      this._meterRaf = null;
    }
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
    const nativeTts = this.getNativeTts();
    if (nativeTts) {
      try {
        nativeTts.stop?.();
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

  async openVoiceDataInstall() {
    const nativeTts = this.getNativeTts();
    if (nativeTts?.openInstall) {
      try {
        await nativeTts.openInstall();
        return true;
      } catch {}
    }
    return false;
  }

  /**
   * Plays an uploaded real human MP3/WAV voice clip and streams real-time volume amplitude (0..1)
   * via Web Audio API AnalyserNode so the active character's mouth syncs cleanly to the voice.
   */
  async playCustomAudio(audioUrl, options = {}) {
    return new Promise((resolve, reject) => {
      const audio = new Audio(audioUrl);
      audio.crossOrigin = 'anonymous';
      this.activeAudio = audio;
      let audioCtx = null;
      let analyser = null;
      let settled = false;

      const finish = (dur) => {
        if (settled) return;
        settled = true;
        if (this._meterRaf) {
          cancelAnimationFrame(this._meterRaf);
          this._meterRaf = null;
        }
        this.speaking = false;
        this.activeAudio = null;
        options.onMouthLevel?.(null);
        options.onEnd?.(dur);
        if (audioCtx) {
          try { audioCtx.close(); } catch {}
        }
        resolve({
          duration: Math.max(1.5, Math.round((dur || 3) * 10) / 10),
          provider: 'custom-audio',
          voiceProfile: 'Custom Audio',
          lang: options.lang || 'custom',
        });
      };

      audio.onloadedmetadata = () => {
        const dur = Number.isFinite(audio.duration) ? audio.duration : 3;
        options.onDuration?.(dur);
      };

      audio.onended = () => finish(audio.duration || 3);
      audio.onerror = () => {
        if (settled) return;
        settled = true;
        this.speaking = false;
        this.activeAudio = null;
        options.onMouthLevel?.(null);
        reject(new Error('Could not play uploaded audio'));
      };

      // Attach Web Audio API volume meter for smooth real-time lip-sync
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) {
          audioCtx = new AC();
          const src = audioCtx.createMediaElementSource(audio);
          analyser = audioCtx.createAnalyser();
          analyser.fftSize = 256;
          src.connect(analyser);
          analyser.connect(audioCtx.destination);
          const data = new Uint8Array(analyser.frequencyBinCount);
          const tick = () => {
            if (!this.speaking || settled) return;
            analyser.getByteTimeDomainData(data);
            let sum = 0;
            for (let i = 0; i < data.length; i++) {
              const v = (data[i] - 128) / 128;
              sum += v * v;
            }
            const rms = Math.sqrt(sum / data.length);
            const level = Math.max(0, Math.min(1, rms * 4.2));
            options.onMouthLevel?.(level);
            this._meterRaf = requestAnimationFrame(tick);
          };
          audio.onplay = () => {
            this.speaking = true;
            options.onStart?.();
            tick();
          };
        }
      } catch {
        audio.onplay = () => {
          this.speaking = true;
          options.onStart?.();
        };
      }

      if (!audio.onplay) {
        audio.onplay = () => {
          this.speaking = true;
          options.onStart?.();
        };
      }

      audio.play().catch((err) => {
        if (!settled) {
          settled = true;
          this.speaking = false;
          options.onMouthLevel?.(null);
          reject(err);
        }
      });
    });
  }

  /**
   * Speaks via uploaded custom audio (if attached), Cloud API (if configured),
   * @capacitor-community/text-to-speech on Android APK, or Web Speech API prioritizing Neural voices.
   * Strict human-like pitch (0.88–1.10) & rate (0.84–1.04) bounds prevent robotic distortion.
   */
  async speak(text, options = {}) {
    this.stop();

    // 0. Per-scene uploaded real human MP3/WAV voice (studio quality + volume-synced lip-sync!)
    if (options.customAudioUrl) {
      try {
        return await this.playCustomAudio(options.customAudioUrl, options);
      } catch (err) {
        console.warn('Custom scene audio failed, falling back to TTS:', err);
      }
    }

    const clean = (text || '').trim();
    if (!clean) return { duration: 2.5, provider: 'none', lang: 'en-US' };

    const settings = getSettings();
    const requestedLang = options.lang || (isHindiText(clean) ? 'hi-IN' : 'en-US');
    const charProfile = options.charId
      ? getCharacterVoiceProfile(options.charId, options.slotIndex || 0, options.expression || 'neutral')
      : null;

    // Gentle human speed & pitch bounds (NO extreme robotic distortion!)
    const userSpeed = Math.max(0.84, Math.min(1.12, Number(options.speed) || 1.0));
    const speed = charProfile
      ? Math.round(Math.max(0.84, Math.min(1.04, charProfile.rate * (userSpeed > 1.04 ? 1.02 : userSpeed < 0.92 ? 0.94 : 1.0))) * 100) / 100
      : Math.round(Math.max(0.84, Math.min(1.04, this.getEffectiveRate(options.speed, requestedLang))) * 100) / 100;
    const userPitch = Math.max(0.90, Math.min(1.10, Number(options.pitch) || 1.0));
    const pitch = charProfile
      ? Math.round(Math.max(0.88, Math.min(1.10, charProfile.pitch + (userPitch - 1.0) * 0.4)) * 100) / 100
      : Math.round(Math.max(0.88, Math.min(1.10, userPitch)) * 100) / 100;
    const voiceName = options.voiceName || '';

    // 1. Optional ElevenLabs API if configured
    if (settings.ttsProvider === 'elevenlabs' && settings.elevenLabsApiKey) {
      try {
        options.onStart?.();
        const res = await this.speakElevenLabs(clean, settings, speed);
        options.onEnd?.(res.duration);
        return { ...res, lang: requestedLang };
      } catch (err) {
        console.warn('ElevenLabs TTS failed, falling back to device TTS:', err);
      }
    }

    // 2. Optional OpenAI TTS API if configured
    if (settings.ttsProvider === 'openai' && settings.openAiApiKey) {
      try {
        options.onStart?.();
        const res = await this.speakOpenAi(clean, settings, speed);
        options.onEnd?.(res.duration);
        return { ...res, lang: requestedLang };
      } catch (err) {
        console.warn('OpenAI TTS failed, falling back to device TTS:', err);
      }
    }

    // 3. Native Android / iOS Capacitor TextToSpeech (@capacitor-community/text-to-speech)
    const nativeTts = this.getNativeTts();
    if (nativeTts && (this.isNativePlatform() || !('speechSynthesis' in window))) {
      await this.ensureNativeVoicesLoaded(nativeTts);

      // Explicitly pick a genuine Hindi/Bhojpuri native voice (preferring character gender/slot match)
      const matchedVoice = charProfile
        ? this.pickVoice(requestedLang, voiceName, charProfile.gender, options.slotIndex || 0)
        : this.isIndicLang(requestedLang)
          ? this.findBestIndicVoice(this.voices, requestedLang)
          : null;

      const resolved = await this.resolveNativeLang(nativeTts, requestedLang);
      const tryLangs = matchedVoice?.lang
        ? [
            String(matchedVoice.lang).replace('_', '-'),
            resolved.lang,
            ...this.getLangCandidates(requestedLang),
          ].filter((v, i, arr) => arr.indexOf(v) === i)
        : [
            resolved.lang,
            ...this.getLangCandidates(requestedLang).filter((l) => l !== resolved.lang),
          ];

      for (const langCode of tryLangs) {
        try {
          const started = performance.now();
          this.speaking = true;
          options.onStart?.();

          const speakOpts = {
            text: clean,
            lang: langCode,
            rate: speed,
            pitch,
            volume: 1.0,
            category: 'playback',
            queueStrategy: 0, // Flush
          };

          // Explicit user voice selection takes priority, else auto-bind matched character voice index
          if (voiceName) {
            const matchIdx = this.voices.findIndex((v) => v.name === voiceName);
            if (matchIdx >= 0 && Number.isInteger(this.voices[matchIdx].voiceIndex)) {
              speakOpts.voice = this.voices[matchIdx].voiceIndex;
            }
          } else if (matchedVoice && Number.isInteger(matchedVoice.voiceIndex)) {
            speakOpts.voice = matchedVoice.voiceIndex;
          }

          await nativeTts.speak(speakOpts);
          this.speaking = false;
          const elapsed = (performance.now() - started) / 1000;
          const duration = elapsed > 0.4
            ? Math.max(1.5, Math.round((elapsed + 0.25) * 10) / 10)
            : estimateSpeechDuration(clean, speed);
          options.onEnd?.(duration);
          return {
            duration,
            provider: 'capacitor-tts',
            lang: langCode,
            voiceName: matchedVoice?.name || voiceName || '',
            voiceProfile: charProfile?.label || '',
            rate: speed,
            pitch,
            fallbackUsed: langCode.toLowerCase() !== String(requestedLang).toLowerCase(),
          };
        } catch (err) {
          this.speaking = false;
          console.warn(`Capacitor TTS failed for lang=${langCode}, trying next fallback:`, err);
        }
      }
    }

    // 4. Browser Web Speech API fallback
    if ('speechSynthesis' in window) {
      return new Promise((resolve) => {
        const utter = new SpeechSynthesisUtterance(clean);
        const voice = this.pickVoice(
          requestedLang,
          voiceName,
          charProfile?.gender || '',
          options.slotIndex || 0
        );
        if (voice) {
          utter.voice = voice;
          utter.lang = voice.lang;
        } else {
          utter.lang = this.isIndicLang(requestedLang) ? 'hi-IN' : requestedLang;
        }
        utter.rate = speed;
        utter.pitch = pitch;

        const usedLang = utter.lang || requestedLang;
        let startedAt = 0;
        let settled = false;
        const finish = (actualSec) => {
          if (settled) return;
          settled = true;
          this.speaking = false;
          const dur = actualSec || estimateSpeechDuration(clean, speed);
          options.onEnd?.(dur);
          resolve({
            duration: dur,
            provider: 'webspeech',
            lang: usedLang,
            voiceName: voice?.name || '',
            voiceProfile: charProfile?.label || '',
            rate: speed,
            pitch,
            fallbackUsed: usedLang.toLowerCase() !== String(requestedLang).toLowerCase(),
          });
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
          const guardMs = Math.max(6000, estimateSpeechDuration(clean, speed) * 2400);
          setTimeout(() => finish(null), guardMs);
        } catch {
          finish(null);
        }
      });
    }

    const est = estimateSpeechDuration(clean, speed);
    return { duration: est, provider: 'estimated', lang: requestedLang };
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
