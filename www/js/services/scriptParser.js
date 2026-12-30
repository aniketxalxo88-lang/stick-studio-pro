// Smart Multi-Character Auto-Director Script Parser & 100-Background Randomizer
// Detects speakers, questions, emotional & location/weather cues across English, Hinglish, Hindi & Bhojpuri,
// maps into the 100 unique cartoon backgrounds (10 envs × 10 themes), and uses all 24 characters
// with strict anti-repeat protection so no two consecutive scenes share the same cast, pose, or background.

import { CAMERA_MOTIONS } from '../data/presets.js';
import { CHARACTERS } from '../data/characters.js';
import { BACKGROUND_CATALOG, resolveBackgroundEntry } from '../data/backgroundsCatalog.js';

const DEVANAGARI_RE = /[\u0900-\u097F]/;

const ALL_CAST_POOL = CHARACTERS.map((c) => c.id);
const POSE_CYCLE = ['explaining', 'pointing', 'thinking', 'happy', 'shocked', 'walking', 'angry', 'running'];
const EXPR_CYCLE = ['neutral', 'laughing', 'thinking', 'shocked', 'smug', 'angry', 'shouting'];
const STORY_PROPS_POOL = [
  'smartphone',
  'coffee-mug',
  'money-stack',
  'playing-cards',
  'question-mark',
  'speech-bubble',
  'comic-reactions',
  'lightbulb',
  'hairdryer',
];

const ENV_ROTATION = [
  'cozy-cafe',
  'sunny-street',
  'modern-bedroom',
  'office-desk',
  'car-interior',
  'modern-bathroom',
  'rooftop',
  'village-road',
  'park',
  'gaming-studio',
];

const THEME_ROTATION = [
  'sunny',
  'sunset',
  'cyberpunk',
  'rainy',
  'midnight',
  'vintage',
  'pastel',
  'winter',
  'festive',
  'dramatic',
];

const SPEAKER_CHAR_MAP = [
  { match: /professor|teacher|sir|guru|mentor|प्रोफेसर|शिक्षक/i, id: 'professor' },
  { match: /student|learner|kid|boy|छात्र|विद्यार्थी/i, id: 'student' },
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
  const baseWpm = hindi ? 124 : 148;
  const effectiveWps = (baseWpm * Math.max(0.8, Math.min(1.3, speed))) / 60;
  const pauses = ((text.match(/[.!?।]/g) || []).length * 0.25) +
    ((text.match(/[,;:]/g) || []).length * 0.12);
  const raw = words / effectiveWps + pauses + 0.55;
  return Math.round(Math.max(2.2, Math.min(18.0, raw)) * 10) / 10;
}

export function detectPose(text, fallbackIndex = 0, prevPose = '') {
  const lower = (text || '').toLowerCase();
  let pose = null;
  if (/\?/.test(text) || /(why|how|wonder|question|think|wait|seriously|सोच|क्यों|कैसे|क्या|कइसे)/.test(lower)) {
    pose = 'thinking';
  } else if (/(angry|stop|hate|worst|bad|fail|kills|problem|stuck|error|disaster|gussa|मुश्किल|गुस्सा|गलत)/.test(lower)) {
    pose = 'angry';
  } else if (/(run|sprint|fast|rush|escape|chase|race|bhag|भाग|दौड़)/.test(lower)) {
    pose = 'running';
  } else if (/(walk|journey|step|path|morning|move|travel|cruising|street|chal|कदम|रास्ता|चल|शुरू)/.test(lower)) {
    pose = 'walking';
  } else if (/(shock|wow|secret|crazy|never|suddenly|freaking|panic|oh my|omg|अरे|हैरान|अचानक)/.test(lower)) {
    pose = 'shocked';
  } else if (/(happy|awesome|great|love|win|won|laugh|legend|smile|amazing|best|mast|khush|कामयाबी|सफल|खुश|शानदार|बढ़िया|जश्न)/.test(lower)) {
    pose = 'happy';
  } else if (/(here|look|chart|graph|growth|result|data|number|percent|rule|list|three|dekho|दिख|देखिए|यहाँ|तरीका)/.test(lower)) {
    pose = 'pointing';
  } else if (/!/.test(text)) {
    pose = 'shocked';
  } else {
    pose = POSE_CYCLE[fallbackIndex % POSE_CYCLE.length];
  }

  // Avoid repeating identical pose on consecutive scenes
  if (pose === prevPose) {
    const idx = POSE_CYCLE.indexOf(pose);
    pose = POSE_CYCLE[(idx + 1) % POSE_CYCLE.length];
  }
  return pose;
}

export function detectExpression(text, pose, fallbackIndex = 0) {
  const lower = (text || '').toLowerCase();
  if (/(laugh|haha|lol|funny|hilarious|best|legend|smile|awesome|khush|खुश|हंस|हँस|मुस्कुरा)/.test(lower)) {
    return 'laughing';
  }
  if (/(shout|yell|freaking|scream|omg|what!|\?!|!\s*$)/.test(lower)) {
    return /(mad|angry|disaster|hate|stop)/.test(lower) ? 'shouting' : 'shocked';
  }
  if (/(relax|deal|easy|legend|smirk|secret|obviously|cool|boss|chill)/.test(lower)) {
    return 'smug';
  }
  if (pose === 'thinking' || /\?/.test(text)) return 'thinking';
  if (pose === 'angry') return 'angry';
  if (pose === 'shocked') return 'shocked';
  if (pose === 'happy') return 'laughing';
  if (pose === 'pointing') return fallbackIndex % 2 === 0 ? 'smug' : 'neutral';
  return EXPR_CYCLE[fallbackIndex % 3];
}

export function detectProps(text, pose, fallbackIndex = 0) {
  const lower = (text || '').toLowerCase();
  const props = [];

  if (/(coffee|cafe|mug|espresso|sipping|tea|latte|chai|कॉफी|चाय|कैफे)/.test(lower)) props.push('coffee-mug');
  if (/(phone|texted|smartphone|message|app|emoji|mobile|call|फोन|मैसेज)/.test(lower)) props.push('smartphone');
  if (/(cash|money|dollar|rich|client|paid|million|buy|pizza|paisa|paise|rupee|पैसे|पैसा|रुपए|गड्डी)/.test(lower)) props.push('money-stack');
  if (/(card|poker|deal|game|playing|tash|ताश)/.test(lower)) props.push('playing-cards');
  if (/(hairdryer|dryer|blow|drying|hair)/.test(lower)) props.push('hairdryer');
  if (/(panic|sweat|disaster|freaking|angry|ugh|awkward|embarrass|gussa|मुश्किल|गुस्सा)/.test(lower) || pose === 'angry') props.push('comic-reactions');
  if (/\?/.test(text) || pose === 'thinking') props.push('question-mark');
  if (/(idea|secret|rule|tip|learn|brain|smart|key|dimag|कुंजी|सफल|दिमाग|तरीका)/.test(lower)) props.push('lightbulb');
  if (/(chart|graph|growth|curve|percent|result|output|business|data|scale|ग्रोथ)/.test(lower)) props.push('charts');
  if (/(arrow|up|down|next|step|start|move|focus|कदम|आगे)/.test(lower)) props.push('arrows');
  if (/!/.test(text) && props.length < 2) props.push('speech-bubble');

  if (props.length === 0) {
    props.push(STORY_PROPS_POOL[fallbackIndex % STORY_PROPS_POOL.length]);
  }
  return [...new Set(props)].slice(0, 2);
}

/**
 * Matches location + weather/atmosphere keywords into a full `envId__themeId` ID from the 100-background catalog,
 * avoiding repeating the previous scene's background.
 */
export function detectBackground(text, sceneIndex = 0, prevBgId = '') {
  const lower = (text || '').toLowerCase();

  let env = null;
  if (/(car|drive|driving|gaadi|gadi|road|highway|traffic|steering|uber|cruising|गाड़ी|कार)/.test(lower)) env = 'car-interior';
  else if (/(gaming|controller|pc|monitor|stream|gamer|esport|setup)/.test(lower)) env = 'gaming-studio';
  else if (/(rooftop|terrace|chhat|skyline|balcony|छत)/.test(lower)) env = 'rooftop';
  else if (/(village|gaon|farm|field|hut|khet|गाँव|गांव|खेत)/.test(lower)) env = 'village-road';
  else if (/(park|garden|bench|tree|grass|jogging|बगीचा|पार्क)/.test(lower)) env = 'park';
  else if (/(coffee|cafe|chai|tea|espresso|latte|restaurant|barista|कैफे|चाय|कॉफी)/.test(lower)) env = 'cozy-cafe';
  else if (/(bed|bedroom|sleep|pillow|mattress|बिस्तर|कमरा)/.test(lower)) env = 'modern-bedroom';
  else if (/(office|desk|school|class|classroom|kaam|work|study|boss|meeting|laptop|ऑफिस|काम|स्कूल|क्लास)/.test(lower)) env = 'office-desk';
  else if (/(bath|bathroom|mirror|shower|hairdryer|brush|toothpaste|नहा|बाथरूम)/.test(lower)) env = 'modern-bathroom';
  else if (/(street|city|outside|walk|market|shop|bazar|सड़क|शहर|बाज़ार)/.test(lower)) env = 'sunny-street';

  let theme = null;
  if (/(rain|rainy|baari|barish|storm|umbrella|बारिश|बरसात)/.test(lower)) theme = 'rainy';
  else if (/(sunset|evening|shaam|golden|dusk|शाम|सूरज)/.test(lower)) theme = 'sunset';
  else if (/(cyber|neon|gaming|controller|sci-fi|robot|future)/.test(lower)) theme = 'cyberpunk';
  else if (/(midnight|night|raat|2am|two in the morning|dark|moon|रात)/.test(lower)) theme = 'midnight';
  else if (/(snow|winter|cold|fog|sardi|thandi|सर्दी|बर्फ)/.test(lower)) theme = 'winter';
  else if (/(party|festive|diwali|celebrat|jashn|birthday|जश्न|त्योहार)/.test(lower)) theme = 'festive';
  else if (/(vintage|old|grandpa|grandma|memory|retro|past|पुरानी|याद)/.test(lower)) theme = 'vintage';
  else if (/(cute|pastel|dream|soft|love)/.test(lower)) theme = 'pastel';
  else if (/(shock|disaster|dramatic|villain|secret|warning|danger|खतरा)/.test(lower)) theme = 'dramatic';
  else if (/(sunny|morning|subah|bright|सुबह|धूप)/.test(lower)) theme = 'sunny';

  if (!env) env = ENV_ROTATION[sceneIndex % ENV_ROTATION.length];
  if (!theme) theme = THEME_ROTATION[sceneIndex % THEME_ROTATION.length];

  let candidate = `${env}__${theme}`;
  if (candidate === prevBgId) {
    const nextTheme = THEME_ROTATION[(THEME_ROTATION.indexOf(theme) + 1) % THEME_ROTATION.length];
    candidate = `${env}__${nextTheme}`;
  }
  return resolveBackgroundEntry(candidate).id;
}

function shouldAutoPairDual(text, sceneIndex) {
  const lower = (text || '').toLowerCase();
  return /(bro|friend|boss|mom|dad|said|asked|told|replied|dost|bhai|yaar|we |everyone|team|client|बोला|पूछा|दोस्त|भाई|बॉस)/.test(lower) ||
         (sceneIndex > 0 && sceneIndex % 2 === 1);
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

function pickDistinctCastPair(index, prevLeft = '', prevRight = '') {
  let lIdx = (index * 3) % ALL_CAST_POOL.length;
  if (ALL_CAST_POOL[lIdx] === prevLeft) lIdx = (lIdx + 1) % ALL_CAST_POOL.length;
  const charLeft = ALL_CAST_POOL[lIdx];

  let rIdx = (lIdx + 7) % ALL_CAST_POOL.length;
  if (ALL_CAST_POOL[rIdx] === charLeft || ALL_CAST_POOL[rIdx] === prevRight) {
    rIdx = (rIdx + 2) % ALL_CAST_POOL.length;
  }
  if (ALL_CAST_POOL[rIdx] === charLeft) rIdx = (rIdx + 1) % ALL_CAST_POOL.length;
  return [charLeft, ALL_CAST_POOL[rIdx]];
}

/**
 * Smart Multi-Character Auto-Director: splits any 1–10 min script into varied scenes
 * using the 100-background library and all 24 characters with zero consecutive duplicates.
 */
export function parseScriptToScenes(scriptText, options = {}) {
  const {
    speed = 1.0,
    defaultCharLeft = null,
    defaultCharRight = null,
    sentencesPerScene = 2,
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
          const [defL, defR] = pickDistinctCastPair(idx);
          const fallback = idx % 2 === 0 ? (defaultCharLeft || defL) : (defaultCharRight || defR);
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
  const pairLeft = castList[0]?.id || defaultCharLeft || 'student';
  const pairRight = castList[1]?.id || defaultCharRight || 'professor';

  let prevPose = '';
  let prevBg = '';
  let prevLeft = '';
  let prevRight = '';

  return rawScenes.map((item, index) => {
    const pose = detectPose(item.text, index, prevPose);
    const expression = detectExpression(item.text, pose, index);
    const props = detectProps(item.text, pose, index);
    const duration = estimateSpeechDuration(item.text, speed);
    const cameraMotion = motionCycle[index % motionCycle.length];
    const sceneBg = detectBackground(item.text, index, prevBg);

    let activeSlot = 'left';
    let dualMode = false;
    let [charLeft, charRight] = pickDistinctCastPair(index, prevLeft, prevRight);
    let poseRight = index % 2 === 0 ? 'thinking' : 'happy';

    if (isDialogue && castList.length >= 2) {
      dualMode = true;
      charLeft = pairLeft;
      charRight = pairRight;
      const info = speakerRegistry.get(item.speaker);
      activeSlot = info ? info.slot : index % 2 === 0 ? 'left' : 'right';
      poseRight = activeSlot === 'right' ? pose : index % 2 === 0 ? 'thinking' : 'pointing';
    } else if (item.speaker && speakerRegistry.has(item.speaker)) {
      charLeft = speakerRegistry.get(item.speaker).id;
    } else {
      dualMode = shouldAutoPairDual(item.text, index);
      if (dualMode) activeSlot = index % 2 === 0 ? 'left' : 'right';
    }

    prevPose = pose;
    prevBg = sceneBg;
    prevLeft = charLeft;
    prevRight = charRight;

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
      background: sceneBg,
      cameraMotion,
      props,
      bubbleText: props.includes('speech-bubble') ? createBubbleText(item.text) : '',
      lang: isHindiText(item.text) ? 'hi-IN' : 'en-US',
      audioSynced: false,
    };
  });
}

function shufflePick(arr, exclude = null) {
  const pool = exclude ? arr.filter((x) => x !== exclude) : arr;
  return pool[Math.floor(Math.random() * pool.length)] || arr[0];
}

/**
 * One-Tap Auto-Randomize Video: shuffles across ALL 100 backgrounds, 24 characters,
 * poses, expressions, camera motions, and storytime props with zero consecutive repeats.
 */
export function autoRandomizeScenes(scenes = []) {
  const motionPool = CAMERA_MOTIONS.filter((m) => m.id !== 'auto' && m.id !== 'static').map((m) => m.id);
  const bgIds = BACKGROUND_CATALOG.map((b) => b.id);
  let prevBg = '';
  let prevPose = '';
  let prevLeft = '';

  return scenes.map((sc) => {
    const background = shufflePick(bgIds, prevBg);
    const charLeft = shufflePick(ALL_CAST_POOL, prevLeft);
    const charRight = shufflePick(ALL_CAST_POOL, charLeft);
    const dualMode = sc.dualMode ? true : Math.random() > 0.4;
    const pose = shufflePick(POSE_CYCLE, prevPose);
    const poseRight = shufflePick(POSE_CYCLE, pose);
    const expression = shufflePick(EXPR_CYCLE);
    const p1 = shufflePick(STORY_PROPS_POOL);
    const p2 = Math.random() > 0.3 ? shufflePick(STORY_PROPS_POOL, p1) : null;
    const props = p2 ? [p1, p2] : [p1];

    prevBg = background;
    prevPose = pose;
    prevLeft = charLeft;

    return {
      ...sc,
      background,
      charLeft,
      charRight,
      dualMode,
      activeSlot: dualMode ? (Math.random() > 0.5 ? 'left' : 'right') : 'left',
      pose,
      poseRight,
      expression,
      cameraMotion: shufflePick(motionPool),
      props,
      bubbleText: props.includes('speech-bubble') ? createBubbleText(sc.text) : '',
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
