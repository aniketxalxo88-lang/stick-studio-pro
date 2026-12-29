import { CAMERA_MOTIONS } from '../data/presets.js';

const DEVANAGARI_RE = /[\u0900-\u097F]/;

const SPEAKER_CHAR_MAP = [
  { match: /professor|teacher|sir|guru|mentor|प्रोफेसर|शिक्षक/i, id: 'professor' },
  { match: /student|learner|boy|छात्र|विद्यार्थी/i, id: 'student' },
  { match: /ceo|boss|manager|founder|बॉस/i, id: 'ceo-boss' },
  { match: /investor|rich|millionaire|निवेशक/i, id: 'rich-investor' },
  { match: /office|worker|employee|hr/i, id: 'office-worker' },
  { match: /support|agent|helpdesk/i, id: 'support-agent' },
  { match: /shop|seller|owner|दुकानदार/i, id: 'shopkeeper' },
  { match: /scientist|lab|researcher|वैज्ञानिक/i, id: 'scientist' },
  { match: /coder|gamer|dev|programmer|hacker/i, id: 'coder-gamer' },
  { match: /police|cop|officer|पुलिस/i, id: 'police-officer' },
  { match: /doctor|dr|nurse|डॉक्टर/i, id: 'doctor' },
  { match: /chef|cook|baker/i, id: 'chef' },
  { match: /hero|superhero/i, id: 'superhero' },
  { match: /ninja|shinobi/i, id: 'ninja' },
  { match: /cyber|neon/i, id: 'neon-cyberpunk' },
  { match: /villain|shadow|evil/i, id: 'shadow-villain' },
  { match: /ghost|spirit|भूत/i, id: 'ghost' },
  { match: /robot|ai|bot|रोबोट/i, id: 'robot' },
  { match: /grandpa|old man|दादा|नाना/i, id: 'grandpa' },
  { match: /grandma|old woman|दादी|नानी/i, id: 'grandma' },
  { match: /athlete|runner|coach/i, id: 'athlete' },
  { match: /woman|girl|she|female|महिला/i, id: 'woman' },
  { match: /kid|child|बच्चा/i, id: 'kid' },
];

export function isHindiText(text) {
  return DEVANAGARI_RE.test(text || '');
}

export function countWords(text) {
  const cleaned = (text || '').trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

export function estimateSpeechDuration(text, speed = 1.0) {
  const words = countWords(text);
  if (words === 0) return 3.0;
  const hindi = isHindiText(text);
  const baseWpm = hindi ? 128 : 148;
  const effectiveWps = (baseWpm * Math.max(0.8, Math.min(1.3, speed))) / 60;
  const pauses = ((text.match(/[.!?।]/g) || []).length * 0.25) +
    ((text.match(/[,;:]/g) || []).length * 0.12);
  const raw = words / effectiveWps + pauses + 0.55;
  return Math.round(Math.max(2.2, Math.min(18.0, raw)) * 10) / 10;
}

export function detectPose(text) {
  const lower = (text || '').toLowerCase();
  if (/\?/.test(text) || /(why|how|wonder|question|think|wait|seriously|सोच|क्यों|कैसे|क्या)/.test(lower)) {
    return 'thinking';
  }
  if (/(angry|stop|hate|worst|bad|fail|kills|problem|stuck|error|disaster|मुश्किल|गुस्सा|गलत)/.test(lower)) {
    return 'angry';
  }
  if (/(run|sprint|fast|rush|escape|chase|race|भाग|दौड़)/.test(lower)) {
    return 'running';
  }
  if (/(walk|journey|step|path|morning|move|travel|cruising|street|कदम|रास्ता|चल|शुरू)/.test(lower)) {
    return 'walking';
  }
  if (/(shock|wow|secret|crazy|never|suddenly|freaking|panic|हैरान|अरे)/.test(lower)) {
    return 'shocked';
  }
  if (/(happy|awesome|great|love|win|won|laugh|legend|smile|amazing|best|कामयाबी|सफल|खुश|शानदार|बढ़िया)/.test(lower)) {
    return 'happy';
  }
  if (/(here|look|chart|graph|growth|result|data|number|percent|rule|list|three|दिख|देखिए|यहाँ|तरीका)/.test(lower)) {
    return 'pointing';
  }
  if (/!/.test(text)) {
    return 'shocked';
  }
  return 'explaining';
}

export function detectExpression(text, pose) {
  const lower = (text || '').toLowerCase();
  if (/(laugh|haha|lol|funny|hilarious|best|legend|smile|awesome|खुश|हंस|हँस|मुस्कुरा)/.test(lower)) {
    return 'laughing';
  }
  if (/(shout|yell|freaking|scream|omg|what!|\?!|!\s*$)/.test(lower)) {
    return /(mad|angry|disaster|hate|stop)/.test(lower) ? 'shouting' : 'shocked';
  }
  if (/(relax|deal|easy|legend|smirk|secret|obviously|cool|boss)/.test(lower)) {
    return 'smug';
  }
  if (pose === 'angry') return 'angry';
  if (pose === 'shocked') return 'shocked';
  if (pose === 'happy') return 'laughing';
  return 'neutral';
}

export function detectProps(text, pose) {
  const lower = (text || '').toLowerCase();
  const props = [];

  if (/(coffee|cafe|mug|espresso|sipping|tea|latte|कॉफी|चाय|कैफे)/.test(lower)) {
    props.push('coffee-mug');
  }
  if (/(phone|texted|smartphone|message|app|emoji|फोन|मैसेज)/.test(lower)) {
    props.push('smartphone');
  }
  if (/(cash|money|dollar|rich|client|paid|million|buy|pizza|पैसे|पैसा|रुपए|गड्डी)/.test(lower)) {
    props.push('money-stack');
  }
  if (/(card|poker|deal|game|playing|ताश)/.test(lower)) {
    props.push('playing-cards');
  }
  if (/(hairdryer|dryer|blow|drying|hair)/.test(lower)) {
    props.push('hairdryer');
  }
  if (/(panic|sweat|disaster|freaking|angry|ugh|awkward|embarrass|मुश्किल|गुस्सा)/.test(lower) || pose === 'angry') {
    props.push('comic-reactions');
  }
  if (/\?/.test(text) || pose === 'thinking') {
    props.push('question-mark');
  }
  if (/(idea|secret|rule|tip|learn|brain|smart|key|कुंजी|सफल|दिमाग|तरीका)/.test(lower)) {
    props.push('lightbulb');
  }
  if (/(chart|graph|growth|curve|percent|result|output|business|data|scale|ग्रोथ)/.test(lower)) {
    props.push('charts');
  }
  if (/(arrow|up|down|next|step|start|move|focus|कदम|आगे)/.test(lower)) {
    props.push('arrows');
  }
  if (props.length === 0 && /!/.test(text)) {
    props.push('speech-bubble');
  }
  return [...new Set(props)].slice(0, 2);
}

export function detectBackgroundHint(text, fallbackBg = null) {
  const lower = (text || '').toLowerCase();
  if (/(cafe|coffee|espresso|latte|restaurant|barista|कैफे|चाय)/.test(lower)) return 'cozy-cafe';
  if (/(car|driving|road|highway|traffic|steering|uber|cruising)/.test(lower)) return 'car-interior';
  if (/(bedroom|sleep|night|gaming|neon|2am|two in the morning|controller)/.test(lower)) return 'purple-neon-bedroom';
  if (/(bathroom|mirror|shower|tooth|hairdryer|brush)/.test(lower)) return 'modern-bathroom';
  if (/(office|desk|boss|classroom|school|study|work|meeting|laptop)/.test(lower)) return 'office-desk';
  if (/(street|outside|walk|sunny|city|shop|market|park)/.test(lower)) return 'sunny-street';
  return fallbackBg;
}

export function createBubbleText(text) {
  const clean = (text || '').replace(/^(?:[^:]{1,22}:\s*)/, '').trim();
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length <= 4) return clean.replace(/[.!?।]+$/, '');
  return words.slice(0, 4).join(' ').replace(/[,:;]+$/, '') + '…';
}

function resolveCharacterBySpeaker(speakerName, fallbackId) {
  for (const rule of SPEAKER_CHAR_MAP) {
    if (rule.match.test(speakerName)) return rule.id;
  }
  return fallbackId;
}

function splitIntoSentences(block) {
  const normalized = block.replace(/\s+/g, ' ').trim();
  if (!normalized) return [];
  const parts = normalized.match(/[^.!?।]+(?:[.!?।]+["'”’)]*)?|.+/g) || [normalized];
  return parts.map((p) => p.trim()).filter(Boolean);
}

export function parseScriptToScenes(scriptText, options = {}) {
  const {
    speed = 1.0,
    defaultCharLeft = 'classic-man',
    defaultCharRight = 'professor',
    sentencesPerScene = 2,
    defaultBackground = null,
  } = options;

  const rawLines = (scriptText || '')
    .split(/\r?\n+/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (rawLines.length === 0) return [];

  const speakerLineRegex = /^([\p{L}\p{N} /&]{1,24}):\s*(.+)$/u;
  const speakerHits = rawLines.filter((l) => speakerLineRegex.test(l));
  const isDialogue = speakerHits.length >= Math.max(2, Math.floor(rawLines.length * 0.5));

  const speakerRegistry = new Map();
  const motionCycle = CAMERA_MOTIONS.filter((m) => m.id !== 'auto' && m.id !== 'static').map((m) => m.id);

  let rawScenes = [];

  if (isDialogue) {
    for (const line of rawLines) {
      const m = line.match(speakerLineRegex);
      if (m) {
        const speaker = m[1].trim();
        const body = m[2].trim();
        if (!speakerRegistry.has(speaker)) {
          const idx = speakerRegistry.size;
          const fallback = idx % 2 === 0 ? defaultCharLeft : defaultCharRight;
          speakerRegistry.set(speaker, {
            id: resolveCharacterBySpeaker(speaker, fallback),
            slot: idx % 2 === 0 ? 'left' : 'right',
            name: speaker,
          });
        }
        const sentences = splitIntoSentences(body);
        if (sentences.length <= 2) {
          rawScenes.push({ speaker, text: body });
        } else {
          for (let i = 0; i < sentences.length; i += sentencesPerScene) {
            rawScenes.push({
              speaker,
              text: sentences.slice(i, i + sentencesPerScene).join(' '),
            });
          }
        }
      } else {
        rawScenes.push({ speaker: '', text: line });
      }
    }
  } else {
    for (const line of rawLines) {
      const sentences = splitIntoSentences(line);
      for (let i = 0; i < sentences.length; i += sentencesPerScene) {
        const chunk = sentences.slice(i, i + sentencesPerScene).join(' ');
        if (chunk.trim()) rawScenes.push({ speaker: '', text: chunk.trim() });
      }
    }
  }

  const castList = [...speakerRegistry.values()];
  const pairLeft = castList[0]?.id || defaultCharLeft;
  const pairRight = castList[1]?.id || defaultCharRight;

  return rawScenes.map((item, index) => {
    const pose = detectPose(item.text);
    const expression = detectExpression(item.text, pose);
    const props = detectProps(item.text, pose);
    const duration = estimateSpeechDuration(item.text, speed);
    const cameraMotion = motionCycle[index % motionCycle.length];
    const hintedBg = detectBackgroundHint(item.text, defaultBackground);

    let activeSlot = 'left';
    let dualMode = false;
    let charLeft = defaultCharLeft;
    let charRight = defaultCharRight;
    let poseRight = 'thinking';

    if (isDialogue && castList.length >= 2) {
      dualMode = true;
      charLeft = pairLeft;
      charRight = pairRight;
      const info = speakerRegistry.get(item.speaker);
      activeSlot = info ? info.slot : index % 2 === 0 ? 'left' : 'right';
      poseRight = activeSlot === 'right' ? pose : 'thinking';
    } else if (item.speaker && speakerRegistry.has(item.speaker)) {
      charLeft = speakerRegistry.get(item.speaker).id;
    }

    return {
      id: `scene_${Date.now()}_${index}_${Math.random().toString(36).slice(2, 5)}`,
      text: item.text,
      speaker: item.speaker || '',
      duration,
      pose,
      poseRight,
      expression,
      charLeft,
      charRight,
      dualMode,
      activeSlot,
      background: hintedBg,
      cameraMotion,
      props,
      bubbleText: props.includes('speech-bubble') ? createBubbleText(item.text) : '',
      lang: isHindiText(item.text) ? 'hi-IN' : 'en-US',
      audioSynced: false,
    };
  });
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.floor(seconds || 0));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}

export function getTotalDuration(scenes) {
  return (scenes || []).reduce((sum, sc) => sum + (Number(sc.duration) || 3), 0);
}
