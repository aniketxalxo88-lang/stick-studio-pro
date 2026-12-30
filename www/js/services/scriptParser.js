// Smart Multi-Character Auto-Director Script Parser & 210-Background Non-Repeating Randomizer
// Detects speakers, questions, emotional & location/weather cues across English, Hinglish, Hindi & Bhojpuri,
// maps into the 210 unique cartoon backgrounds (21 distinct envs × 10 themes), and uses all 24 characters
// with strict anti-repeat tracking so no background repeats until all available backgrounds are used once.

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
  'living-room',
  'office-desk',
  'sunny-street',
  'car-interior',
  'bakery-shop',
  'park',
  'classroom',
  'modern-bedroom',
  'restaurant-booth',
  'bus-stop',
  'kitchen',
  'metro-station',
  'supermarket',
  'modern-bathroom',
  'rooftop',
  'gym',
  'mall-corridor',
  'beach',
  'village-road',
  'gaming-studio',
];

const ENV_SIBLINGS = {
  'cozy-cafe': ['bakery-shop', 'restaurant-booth', 'kitchen'],
  'bakery-shop': ['cozy-cafe', 'supermarket', 'restaurant-booth'],
  'restaurant-booth': ['cozy-cafe', 'bakery-shop', 'kitchen'],
  'sunny-street': ['park', 'bus-stop', 'mall-corridor', 'supermarket'],
  'park': ['sunny-street', 'beach', 'village-road'],
  'office-desk': ['classroom', 'mall-corridor', 'gaming-studio'],
  'classroom': ['office-desk', 'living-room'],
  'car-interior': ['bus-stop', 'sunny-street', 'metro-station'],
  'modern-bedroom': ['living-room', 'gaming-studio', 'modern-bathroom'],
  'living-room': ['modern-bedroom', 'kitchen', 'cozy-cafe'],
  'kitchen': ['cozy-cafe', 'bakery-shop', 'living-room'],
  'modern-bathroom': ['modern-bedroom', 'living-room'],
  'supermarket': ['mall-corridor', 'bakery-shop', 'sunny-street'],
  'mall-corridor': ['supermarket', 'sunny-street', 'restaurant-booth'],
  'bus-stop': ['metro-station', 'sunny-street', 'car-interior'],
  'metro-station': ['bus-stop', 'mall-corridor', 'sunny-street'],
  'rooftop': ['beach', 'park', 'village-road'],
  'village-road': ['park', 'beach', 'rooftop'],
  'beach': ['park', 'rooftop', 'village-road'],
  'gym': ['park', 'mall-corridor', 'modern-bathroom'],
  'gaming-studio': ['modern-bedroom', 'living-room', 'office-desk'],
};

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

  if (/(coffee|cafe|mug|espresso|sipping|\btea\b|latte|chai|कॉफी|चाय|कैफे)/.test(lower)) props.push('coffee-mug');
  if (/(phone|texted|smartphone|message|\bapp\b|emoji|mobile|\bcall\b|फोन|मैसेज)/.test(lower)) props.push('smartphone');
  if (/(cash|money|dollar|rich|client|paid|million|\bbuy\b|pizza|paisa|paise|rupee|पैसे|पैसा|रुपए|गड्डी)/.test(lower)) props.push('money-stack');
  if (/(\bcard|\bpoker\b|\bdeal\b|\bgame\b|playing|tash|ताश)/.test(lower)) props.push('playing-cards');
  if (/(hairdryer|dryer|blow|drying|hair)/.test(lower)) props.push('hairdryer');
  if (/(panic|sweat|disaster|freaking|angry|\bugh\b|awkward|embarrass|gussa|मुश्किल|गुस्सा)/.test(lower) || pose === 'angry') props.push('comic-reactions');
  if (/\?/.test(text) || pose === 'thinking') props.push('question-mark');
  if (/(idea|secret|\brule\b|\btip\b|learn|brain|smart|\bkey\b|dimag|कुंजी|सफल|दिमाग|तरीका)/.test(lower)) props.push('lightbulb');
  if (/(chart|graph|growth|curve|percent|result|output|business|data|scale|ग्रोथ)/.test(lower)) props.push('charts');
  if (/(arrow|\bup\b|\bdown\b|next|step|start|move|focus|कदम|आगे)/.test(lower)) props.push('arrows');
  if (/!/.test(text) && props.length < 2) props.push('speech-bubble');

  if (props.length === 0) {
    props.push(STORY_PROPS_POOL[fallbackIndex % STORY_PROPS_POOL.length]);
  }
  return [...new Set(props)].slice(0, 2);
}

/**
 * Picks a unique unused environment if the requested one is already used in this video.
 */
function resolveUnusedEnv(preferredEnv, sceneIndex, usedEnvIds) {
  if (!usedEnvIds || usedEnvIds.size >= ENV_ROTATION.length) {
    return preferredEnv || ENV_ROTATION[sceneIndex % ENV_ROTATION.length];
  }
  if (preferredEnv && !usedEnvIds.has(preferredEnv)) {
    return preferredEnv;
  }
  // Check thematic siblings first so a cafe follow-up picks bakery/diner instead of random street
  if (preferredEnv && ENV_SIBLINGS[preferredEnv]) {
    const sibling = ENV_SIBLINGS[preferredEnv].find((id) => !usedEnvIds.has(id));
    if (sibling) return sibling;
  }
  // Otherwise pick the next unused environment in rotation
  for (let offset = 0; offset < ENV_ROTATION.length; offset++) {
    const candidate = ENV_ROTATION[(sceneIndex + offset) % ENV_ROTATION.length];
    if (!usedEnvIds.has(candidate)) return candidate;
  }
  return preferredEnv || ENV_ROTATION[sceneIndex % ENV_ROTATION.length];
}

/**
 * Matches location + weather/atmosphere keywords into a full `envId__themeId` ID from the 210-background catalog,
 * tracking usedBackgroundIds & usedEnvIds so no background repeats until all available ones have been used once.
 */
export function detectBackground(text, sceneIndex = 0, prevBgId = '', usedBgIds = null, usedEnvIds = null) {
  const lower = (text || '').toLowerCase();

  // Strictly prioritized keyword → environment matching (with word boundaries to avoid street/tree or cart/car collisions)
  let matchedEnv = null;
  if (/(coffee|cafe|chai|\btea\b|espresso|latte|sipping|barista|कैफे|चाय|कॉफी)/.test(lower)) matchedEnv = 'cozy-cafe';
  else if (/(bakery|cake|donut|pastry|croissant|bread|muffin|बेकरी|केक)/.test(lower)) matchedEnv = 'bakery-shop';
  else if (/(restaurant|diner|booth|dinner|menu|waiter|pizza|burger|रेस्टोरेंट|पिज़्ज़ा)/.test(lower)) matchedEnv = 'restaurant-booth';
  else if (/(\bcar\b|cruising|\bdrive\b|driving|gaadi|gadi|highway|traffic|steering|uber|गाड़ी|कार)/.test(lower)) matchedEnv = 'car-interior';
  else if (/(metro|train|station|platform|subway|रेल|मेट्रो|स्टेशन)/.test(lower)) matchedEnv = 'metro-station';
  else if (/(bus stop|\bbus\b|बस)/.test(lower)) matchedEnv = 'bus-stop';
  else if (/(classroom|school|professor|teacher|student|exam|lecture|chalkboard|स्कूल|क्लास|छात्र|परीक्षा)/.test(lower)) matchedEnv = 'classroom';
  else if (/(boss|office|\bwork\b|meeting|client|\bdesk\b|laptop|cabin|kaam|ऑफिस|काम|बॉस)/.test(lower)) matchedEnv = 'office-desk';
  else if (/(kitchen|cook|chef|stove|fridge|breakfast|cooking|रसोई|खाना)/.test(lower)) matchedEnv = 'kitchen';
  else if (/(\bbath\b|bathroom|mirror|shower|hairdryer|brush|toothpaste|नहा|बाथरूम)/.test(lower)) matchedEnv = 'modern-bathroom';
  else if (/(\bgym\b|workout|dumbbell|fitness|exercise|barbell|जिम)/.test(lower)) matchedEnv = 'gym';
  else if (/(supermarket|grocery|\bcart\b|aisle|shopkeeper|\bstore\b|मंडी|सुपरमार्केट)/.test(lower)) matchedEnv = 'supermarket';
  else if (/(\bmall\b|corridor|escalator|shopping|boutique|मॉल|शॉपिंग)/.test(lower)) matchedEnv = 'mall-corridor';
  else if (/(beach|ocean|\bsea\b|\bsand\b|\bpalm\b|\bwave\b|shore|समुद्र|बीच)/.test(lower)) matchedEnv = 'beach';
  else if (/(rooftop|terrace|chhat|skyline|balcony|छत)/.test(lower)) matchedEnv = 'rooftop';
  else if (/(village|gaon|\bfarm\b|field|\bhut\b|khet|गाँव|गांव|खेत)/.test(lower)) matchedEnv = 'village-road';
  else if (/(\bpark\b|garden|bench|\btree\b|grass|jogging|बगीचा|पार्क)/.test(lower)) matchedEnv = 'park';
  else if (/(gaming|controller|\bpc\b|monitor|stream|gamer|esport|setup|गेमिंग)/.test(lower)) matchedEnv = 'gaming-studio';
  else if (/(sofa|couch|living room|\btv\b|movie|netflix|cushion|सोफा|टीवी)/.test(lower)) matchedEnv = 'living-room';
  else if (/(\bbed\b|bedroom|sleep|pillow|mattress|phone|night|raat|बिस्तर|कमरा|फोन|रात)/.test(lower)) matchedEnv = 'modern-bedroom';
  else if (/(street|walking|\bwalk\b|\broad\b|\bcity\b|market|bazar|outside|sunny|सड़क|शहर|बाज़ार)/.test(lower)) matchedEnv = 'sunny-street';

  const env = resolveUnusedEnv(matchedEnv, sceneIndex, usedEnvIds);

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

  if (!theme) theme = THEME_ROTATION[sceneIndex % THEME_ROTATION.length];

  // If all 210 backgrounds have been used, reset tracker cleanly
  if (usedBgIds && usedBgIds.size >= BACKGROUND_CATALOG.length) {
    usedBgIds.clear();
  }

  let candidate = `${env}__${theme}`;
  if (candidate === prevBgId || (usedBgIds && usedBgIds.has(candidate))) {
    // Try another theme on the same distinct env first
    let found = '';
    const startIdx = Math.max(0, THEME_ROTATION.indexOf(theme));
    for (let i = 1; i <= THEME_ROTATION.length; i++) {
      const nextTheme = THEME_ROTATION[(startIdx + i) % THEME_ROTATION.length];
      const alt = `${env}__${nextTheme}`;
      if (alt !== prevBgId && (!usedBgIds || !usedBgIds.has(alt))) {
        found = alt;
        break;
      }
    }
    if (!found) {
      // Fallback: pick any unused background in catalog
      const fallback = BACKGROUND_CATALOG.find((b) => b.id !== prevBgId && (!usedBgIds || !usedBgIds.has(b.id)));
      found = fallback ? fallback.id : candidate;
    }
    candidate = found;
  }

  const resolved = resolveBackgroundEntry(candidate);
  if (usedBgIds) usedBgIds.add(resolved.id);
  if (usedEnvIds) {
    if (usedEnvIds.size >= ENV_ROTATION.length) usedEnvIds.clear();
    usedEnvIds.add(resolved.envId);
  }
  return resolved.id;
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
  const usedBackgroundIds = new Set();
  const usedEnvIds = new Set();

  return rawScenes.map((item, index) => {
    const pose = detectPose(item.text, index, prevPose);
    const expression = detectExpression(item.text, pose, index);
    const props = detectProps(item.text, pose, index);
    const duration = estimateSpeechDuration(item.text, speed);
    const cameraMotion = motionCycle[index % motionCycle.length];
    const sceneBg = detectBackground(item.text, index, prevBg, usedBackgroundIds, usedEnvIds);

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
 * One-Tap Auto-Randomize Video: shuffles across ALL 210 backgrounds (21 distinct envs × 10 themes),
 * 24 characters, poses, expressions, camera motions, and grounded props.
 * Strictly tracks usedBackgroundIds & usedEnvIds so no background repeats until all available ones are used once.
 */
export function autoRandomizeScenes(scenes = []) {
  const motionPool = CAMERA_MOTIONS.filter((m) => m.id !== 'auto' && m.id !== 'static').map((m) => m.id);
  const usedBackgroundIds = new Set();
  const usedEnvIds = new Set();
  let prevBg = '';
  let prevPose = '';
  let prevLeft = '';

  return scenes.map((sc) => {
    if (usedBackgroundIds.size >= BACKGROUND_CATALOG.length) usedBackgroundIds.clear();
    if (usedEnvIds.size >= ENV_ROTATION.length) usedEnvIds.clear();

    // Prefer backgrounds from unused environments first so every scene looks genuinely distinct
    let pool = BACKGROUND_CATALOG.filter(
      (b) => b.id !== prevBg && !usedBackgroundIds.has(b.id) && !usedEnvIds.has(b.envId)
    );
    if (pool.length === 0) {
      pool = BACKGROUND_CATALOG.filter((b) => b.id !== prevBg && !usedBackgroundIds.has(b.id));
    }
    if (pool.length === 0) pool = BACKGROUND_CATALOG;

    const pickedBg = pool[Math.floor(Math.random() * pool.length)];
    const background = pickedBg.id;
    usedBackgroundIds.add(background);
    usedEnvIds.add(pickedBg.envId);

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
