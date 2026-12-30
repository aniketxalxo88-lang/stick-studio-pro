// Smart Multi-Character Auto-Director Script Parser & 210-Background Non-Repeating Randomizer
// Detects speakers, questions, emotional & location/weather cues across English, Hinglish, Hindi & Bhojpuri,
// maps into the 210 unique cartoon backgrounds (21 distinct envs × 10 themes), and uses all 24 characters
// with strict anti-repeat tracking so no background repeats until all available backgrounds are used once.

import { CAMERA_MOTIONS } from '../data/presets.js';
import { CHARACTERS, getCharacter, syncLegacyCastFields, MAX_SCENE_CAST } from '../data/characters.js';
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

// Smart character rules covering Hindi (Devanagari), Hinglish, and English
// Ordered specifically so roles/archetypes match accurately before generic fallbacks.
// Note: avoid JS \b around Devanagari since \b only matches ASCII word boundaries.
const CHARACTER_TEXT_RULES = [
  // Requested Hindi / Hinglish / English family & story archetypes
  { match: /(दादी|बुढ़िया|नानी|बुढिया|dadi|nani|budhiya|grandma|grandmother|old woman)/i, id: 'grandma' },
  { match: /(दादा|बुजुर्ग|बूढ़ा|बूढा|नाना|dada|nana|bujurg|budha|grandfather|grandpa|old man|elder)/i, id: 'grandpa' },
  { match: /(विलेन|चोर|शैतान|दुश्मन|बदमाश|villain|thief|chor|shaitan|\bevil\b|\bbad guy\b|\bbad\b)/i, id: 'shadow-villain' },
  { match: /(लड़के|लड़का|बेटा|बच्चा|लडका|ladke|ladka|beta|bachcha|\bboy\b|\bkid\b|\bchild\b|\bson\b)/i, id: 'kid' },
  { match: /(भाई|छात्र|विद्यार्थी|bhai|student|learner|bro)/i, id: 'student' },
  { match: /(लड़की|बहन|लडकी|ladki|behen|bahan|\bgirl\b|\bdaughter\b|\bsister\b)/i, id: 'woman' },
  { match: /(औरत|माँ|मां|मम्मी|महिला|aurat|\bmaa\b|mummy|mother|\bmom\b|woman|female)/i, id: 'woman' },
  { match: /(बॉस|मालिक|मैनेजर|\bceo\b|\bboss\b|manager|founder)/i, id: 'ceo-boss' },
  { match: /(पिता|पापा|आदमी|\bसर\b|pita|papa|aadmi|admi|\bsir\b|office worker|\boffice\b|\bman\b|father|\bdad\b)/i, id: 'office-worker' },

  // Additional 24-character library archetypes
  { match: /(प्रोफेसर|शिक्षक|गुरु|professor|teacher|guru|mentor)/i, id: 'professor' },
  { match: /(सेठ|निवेशक|अमीर|करोड़पति|\bseth\b|investor|\brich\b|millionaire)/i, id: 'rich-investor' },
  { match: /(सपोर्ट|हेल्पडेस्क|support|agent|helpdesk)/i, id: 'support-agent' },
  { match: /(दुकानदार|व्यापारी|shopkeeper|seller|merchant)/i, id: 'shopkeeper' },
  { match: /(वैज्ञानिक|scientist|\blab\b|researcher)/i, id: 'scientist' },
  { match: /(कोडर|गेमर|हैक|coder|gamer|\bdev\b|programmer|hacker)/i, id: 'coder-gamer' },
  { match: /(पुलिस|इंस्पेक्टर|police|\bcop\b|officer)/i, id: 'police-officer' },
  { match: /(डॉक्टर|नर्स|doctor|\bdr\b|nurse)/i, id: 'doctor' },
  { match: /(शेफ|रसोइया|बावर्ची|\bchef\b|\bcook\b|baker)/i, id: 'chef' },
  { match: /(सुपरहीरो|हीरो|superhero|\bhero\b)/i, id: 'superhero' },
  { match: /(निंजा|ninja|shinobi)/i, id: 'ninja' },
  { match: /(साइबर|cyber|neon)/i, id: 'neon-cyberpunk' },
  { match: /(भूत|आत्मा|चुड़ैल|bhoot|ghost|spirit)/i, id: 'ghost' },
  { match: /(रोबोट|robot|\bai\b|\bbot\b)/i, id: 'robot' },
  { match: /(खिलाड़ी|एथलीट|कोच|athlete|runner|coach)/i, id: 'athlete' },
];

const GROUP_CUE_RE = /(सब लोग|सभी लोग|सभी|परिवार|सबको|दोस्त|दोस्तों|मिलकर|भीड़|टीम|sab log|sabhi|parivar|dost|yaar|everyone|everybody|family|friends|team|together|group|crowd|crew|gang)/i;
const DIALOGUE_CUE_RE = /(बोला|बोली|पूछा|कहा|जवाब|सुना|bola|boli|pucha|kaha|bro|friend|boss|mom|dad|said|asked|told|replied)/i;

const SPEAKER_CHAR_MAP = CHARACTER_TEXT_RULES;

/**
 * Detects ALL distinct characters mentioned in a scene's text (in order of appearance).
 */
export function detectCharactersInText(text) {
  const src = text || '';
  const hits = [];
  for (const rule of CHARACTER_TEXT_RULES) {
    const m = src.match(rule.match);
    if (m && typeof m.index === 'number') {
      hits.push({ id: rule.id, index: m.index });
    }
  }
  hits.sort((a, b) => a.index - b.index);
  const unique = [];
  for (const h of hits) {
    if (!unique.includes(h.id)) unique.push(h.id);
    // If two female words appear (e.g., माँ and लड़की), add support-agent for visual variety
    else if (h.id === 'woman' && !unique.includes('support-agent') && hits.filter((x) => x.id === 'woman').length >= 2) {
      unique.push('support-agent');
    }
  }
  return unique.slice(0, 4);
}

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

const ANGRY_RE = /(गुस्सा|क्रोध|चिल्लाया|चिल्ला|डांटा|डाँटा|नफरत|नाराज़|नाराज|बकवास|बेवकूफ|बदतमीज|झगड़ा|लड़ाई|धोखा|पागल|चिढ़|gussa|krodh|chilla|daanta|danta|nafrat|naraz|chidh|bakwas|bewakoof|badtameez|chutiya|jhagda|ladai|dhoka|pagal|shaitan|angry|furious|shout|yelled|yell|stupid|mad|hate|worst|fail|disaster|stop\s*it)/i;
const HAPPY_RE = /(खुश|खुशी|हंसा|हँस|हंस|मुस्कराया|मुस्कुरा|मजा|मज़ा|बधाई|बढ़िया|शानदार|जीत|मस्त|वाह|कमाल|जश्न|प्यार|कामयाबी|सफल|khush|khushi|hasa|hasna|hasi|hansa|muskur|maza|mazak|badhai|badhiya|badiya|shandar|jeet|mast|waah|\bwah\b|kamal|jashn|pyaar|pyar|happy|glad|joy|laugh|smile|haha|lol|funny|awesome|great|love|\bwin\b|\bwon\b|best|amazing|yay|legend)/i;
const SHOCKED_RE = /(हैरान|चौंक|अरे|सच में|ओह|असंभव|धमाका|डर|बाप रे|हे भगवान|अचानक|hairan|chaunk|chauk|arey|\bare\b|sach me|oh my|\bomg\b|shocked|shock|wow|whoa|really|what!|unbelievable|impossible|suddenly|freaking|panic|crazy|baap re|achanak)/i;
const SAD_RE = /(दुखी|रोया|रोने|रोती|रोता|आंसू|आँसू|अफसोस|टूट|अकेला|माफ|माफ़|dukhi|roya|rona|rone|aansu|ansu|afsos|toot|\bsad\b|\bcry\b|crying|tears|sorry|heartbroken|lonely|depressed)/i;
const SMUG_RE = /(घमंड|अहंकार|चाल|देखो अब|चालाक|स्मार्ट|ghamand|ahankar|\bchaal\b|dekho ab|smug|smirk|\bevil\b|chalak|smart|relax|deal|easy|obviously|cool|chill)/i;

export function detectPose(text, fallbackIndex = 0, prevPose = '') {
  const lower = (text || '').toLowerCase();
  let pose = null;
  let explicitEmotion = false;

  if (ANGRY_RE.test(lower)) {
    pose = 'angry';
    explicitEmotion = true;
  } else if (SAD_RE.test(lower)) {
    pose = 'sad';
    explicitEmotion = true;
  } else if (SHOCKED_RE.test(lower)) {
    pose = 'shocked';
    explicitEmotion = true;
  } else if (HAPPY_RE.test(lower) && !SMUG_RE.test(lower)) {
    pose = 'happy';
    explicitEmotion = true;
  } else if (SMUG_RE.test(lower)) {
    pose = 'pointing';
    explicitEmotion = true;
  } else if (/\?/.test(text) || /(why|how|wonder|question|think|wait|seriously|soch|sawaal|kyun|kyu|kaise|क्या|क्यों|कैसे|कइसे|सोच|सवाल)/.test(lower)) {
    pose = 'thinking';
  } else if (/(run|sprint|fast|rush|escape|chase|race|bhag|भाग|दौड़)/.test(lower)) {
    pose = 'running';
  } else if (/(walk|journey|step|path|morning|move|travel|cruising|street|chal|कदम|रास्ता|चल|शुरू)/.test(lower)) {
    pose = 'walking';
  } else if (/(here|look|chart|graph|growth|result|data|number|percent|rule|list|three|dekho|दिख|देखिए|यहाँ|तरीका)/.test(lower)) {
    pose = 'pointing';
  } else if (/!/.test(text)) {
    pose = 'shocked';
  } else {
    pose = POSE_CYCLE[fallbackIndex % POSE_CYCLE.length];
  }

  // Only avoid repeating neutral/cycled poses — NEVER override an explicit emotion!
  if (!explicitEmotion && pose === prevPose) {
    const idx = POSE_CYCLE.indexOf(pose);
    pose = POSE_CYCLE[(idx + 1) % POSE_CYCLE.length];
  }
  return pose;
}

export function detectExpression(text, pose, fallbackIndex = 0) {
  const lower = (text || '').toLowerCase();

  if (ANGRY_RE.test(lower)) {
    return /(चिल्ला|shout|yell|scream|!)/i.test(lower) ? 'shouting' : 'angry';
  }
  if (SAD_RE.test(lower)) {
    return 'sad';
  }
  if (SHOCKED_RE.test(lower) || /\bwhat\b/i.test(lower) && /[!?]/.test(text)) {
    return 'shocked';
  }
  if (SMUG_RE.test(lower)) {
    return 'smug';
  }
  if (HAPPY_RE.test(lower)) {
    return 'laughing';
  }
  if (pose === 'angry') return 'angry';
  if (pose === 'sad') return 'sad';
  if (pose === 'happy') return 'laughing';
  if (pose === 'shocked') return 'shocked';
  if (pose === 'thinking' || /\?/.test(text)) return 'thinking';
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
  if (ANGRY_RE.test(lower) || SHOCKED_RE.test(lower) || pose === 'angry' || pose === 'shocked') props.push('comic-reactions');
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

  // Includes \p{M} so Devanagari vowel signs (matras like ा, ू, ी, े, ं, ँ) in राजू:, दादी:, सेठ:, माँ: match cleanly!
  const speakerLineRegex = /^([\p{L}\p{M}\p{N} /&]{1,28}):\s*(.+)$/u;
  const inlineColonSplitRegex = /\s+(?=[\p{L}\p{M}\p{N}]{2,20}:\s)/u;
  const quotePairRegex = /["“]([^"”]{2,})["”]/g;

  // Pre-expand any single line that contains multiple inline `Speaker: ...` turns or quoted dialogue turns
  const expandedLines = [];
  for (const line of rawLines) {
    // 1. Inline multiple colon speakers on one line (e.g., `राजू: रुको! सेठ: भागो मत!`)
    const inlineParts = line.split(inlineColonSplitRegex).map((p) => p.trim()).filter(Boolean);
    if (inlineParts.length >= 2 && inlineParts.every((p) => speakerLineRegex.test(p))) {
      expandedLines.push(...inlineParts);
      continue;
    }
    // 2. Quoted back-and-forth speech (e.g., राजू बोला "क्या बात है?" दादी ने कहा "कुछ नहीं!")
    const quotes = [...line.matchAll(quotePairRegex)];
    if (quotes.length >= 2 && !speakerLineRegex.test(line)) {
      let lastEnd = 0;
      for (const q of quotes) {
        const prefix = line.slice(lastEnd, q.index).replace(/^[,.;:\s]+|[,.;:\s]+$/g, '').trim();
        const quoted = q[1].trim();
        const matchedChars = detectCharactersInText(prefix);
        const turnSpeaker = matchedChars[0]
          ? getCharacter(matchedChars[0]).name
          : prefix.replace(/\s*(बोला|बोली|ने कहा|कहा|पूछा|said|asked|replied|told).*$/i, '').trim().slice(0, 20);
        if (quoted) {
          expandedLines.push(turnSpeaker ? `${turnSpeaker}: ${quoted}` : quoted);
        }
        lastEnd = q.index + q[0].length;
      }
      continue;
    }
    expandedLines.push(line);
  }

  const speakerHits = expandedLines.filter((l) => speakerLineRegex.test(l));
  const isDialogue = speakerHits.length >= Math.max(2, Math.floor(expandedLines.length * 0.5));

  const speakerRegistry = new Map();
  const motionCycle = CAMERA_MOTIONS.filter((m) => m.id !== 'auto' && m.id !== 'static').map((m) => m.id);
  let rawScenes = [];

  if (isDialogue) {
    for (const line of expandedLines) {
      const m = line.match(speakerLineRegex);
      if (m) {
        const speaker = m[1].trim();
        const body = m[2].trim().replace(/^["“]|["”]$/g, '');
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
    for (const line of expandedLines) {
      const m = line.match(speakerLineRegex);
      if (m) {
        const speaker = m[1].trim();
        const body = m[2].trim().replace(/^["“]|["”]$/g, '');
        if (!speakerRegistry.has(speaker)) {
          const idx = speakerRegistry.size;
          const [defL, defR] = pickDistinctCastPair(idx);
          speakerRegistry.set(speaker, {
            id: resolveCharacterBySpeaker(speaker, idx % 2 === 0 ? defL : defR),
            slot: idx % 2 === 0 ? 'left' : 'right',
            name: speaker,
          });
        }
        rawScenes.push({ speaker, text: body });
        continue;
      }
      const sentences = splitIntoSentences(line);
      for (let i = 0; i < sentences.length; i += sentencesPerScene) {
        const chunk = sentences.slice(i, i + sentencesPerScene).join(' ');
        if (chunk.trim()) rawScenes.push({ speaker: '', text: chunk.trim() });
      }
    }
  }

  // Helper to compute a natural reaction pose & expression for listening characters
  function getListenerReaction(speakerPose, speakerExpr, listenerIdx) {
    if (speakerPose === 'angry' || speakerExpr === 'angry' || speakerExpr === 'shouting') {
      return listenerIdx % 2 === 0
        ? { pose: 'shocked', expression: 'shocked' }
        : { pose: 'thinking', expression: 'thinking' };
    }
    if (speakerPose === 'sad' || speakerExpr === 'sad') {
      return { pose: 'thinking', expression: 'sad' };
    }
    if (speakerPose === 'happy' || speakerExpr === 'laughing') {
      return listenerIdx % 2 === 0
        ? { pose: 'happy', expression: 'laughing' }
        : { pose: 'pointing', expression: 'smug' };
    }
    if (speakerPose === 'shocked' || speakerExpr === 'shocked') {
      return { pose: 'shocked', expression: 'shocked' };
    }
    return listenerIdx % 2 === 0
      ? { pose: 'thinking', expression: 'neutral' }
      : { pose: 'explaining', expression: 'thinking' };
  }

  let prevPose = '';
  let prevBg = '';
  let prevCastSig = '';
  const usedBackgroundIds = new Set();
  const usedEnvIds = new Set();
  const recentCharIds = [];
  const allDialogueSpeakers = [...speakerRegistry.values()].map((s) => s.id);

  function pickFreshChar(excludeList = [], seed = 0) {
    // Prefer characters not in current scene AND not used recently
    let candidates = ALL_CAST_POOL.filter((id) => !excludeList.includes(id) && !recentCharIds.includes(id));
    if (candidates.length === 0) {
      candidates = ALL_CAST_POOL.filter((id) => !excludeList.includes(id));
    }
    return candidates[seed % candidates.length] || ALL_CAST_POOL[seed % ALL_CAST_POOL.length];
  }

  return rawScenes.map((item, index) => {
    const pose = detectPose(item.text, index, prevPose);
    const expression = detectExpression(item.text, pose, index);
    const props = detectProps(item.text, pose, index);
    const duration = estimateSpeechDuration(item.text, speed);
    const cameraMotion = motionCycle[index % motionCycle.length];
    const sceneBg = detectBackground(item.text, index, prevBg, usedBackgroundIds, usedEnvIds);

    const detectedInText = detectCharactersInText(item.text);
    const hasGroupCue = GROUP_CUE_RE.test(item.text);
    const hasDialogueCue = DIALOGUE_CUE_RE.test(item.text);

    let castIds = [];
    let activeCastIndex = 0;

    if (item.speaker && speakerRegistry.has(item.speaker)) {
      const spInfo = speakerRegistry.get(item.speaker);
      const spId = spInfo.id;
      // Include up to 4 dialogue speakers naturally — NO 2-character lock!
      castIds = [spId];
      // Add other distinct speakers mentioned in the text first
      for (const dId of detectedInText) {
        if (!castIds.includes(dId) && castIds.length < MAX_SCENE_CAST) castIds.push(dId);
      }
      // Include other registered speakers (up to 4 total for group dialogue)
      for (const regId of allDialogueSpeakers) {
        if (!castIds.includes(regId) && castIds.length < Math.min(MAX_SCENE_CAST, Math.max(2, allDialogueSpeakers.length))) {
          castIds.push(regId);
        }
      }
      if (hasGroupCue && castIds.length < 3) {
        while (castIds.length < 3) castIds.push(pickFreshChar(castIds, index + castIds.length * 3));
      }
      // Alternate who stands Left vs Right naturally so dialogue faces each other
      const spRegOrder = allDialogueSpeakers.indexOf(spId);
      if (castIds.length >= 2 && spRegOrder > 0) {
        // Place speaker 0 on left, speaker 1 on right, etc. consistently
        const ordered = [];
        for (const rId of allDialogueSpeakers) {
          if (castIds.includes(rId) && !ordered.includes(rId)) ordered.push(rId);
        }
        for (const cId of castIds) {
          if (!ordered.includes(cId)) ordered.push(cId);
        }
        castIds = ordered.slice(0, MAX_SCENE_CAST);
      }
      activeCastIndex = Math.max(0, castIds.indexOf(spId));
    } else if (detectedInText.length > 0) {
      // Non-dialogue scene WITH explicit Hindi/Hinglish/English character words!
      castIds = [...detectedInText];
      if (hasGroupCue && castIds.length < 3) {
        const targetGroup = index % 2 === 0 ? 3 : 4;
        while (castIds.length < targetGroup) {
          castIds.push(pickFreshChar(castIds, index + castIds.length * 5));
        }
      } else if (hasDialogueCue && castIds.length === 1) {
        castIds.push(pickFreshChar(castIds, index * 3 + 2));
      }
      activeCastIndex = 0;
    } else {
      // No explicit character words: rotate cast size (1, 2, 3, or 4 on group cues) & never repeat prev pair!
      let targetSize = hasGroupCue ? (index % 2 === 0 ? 4 : 3) : (index % 4 === 3 ? 3 : index % 2 === 1 ? 2 : 1);
      if (targetSize === 1 && hasDialogueCue) targetSize = 2;
      castIds = [];
      for (let slot = 0; slot < targetSize; slot++) {
        castIds.push(pickFreshChar(castIds, index * 3 + slot * 4));
      }
      // If cast matches previous scene's exact signature, rotate slot 0
      const sig = castIds.join('|');
      if (sig === prevCastSig) {
        castIds[0] = pickFreshChar(castIds, index + 11);
      }
      activeCastIndex = targetSize >= 2 ? index % targetSize : 0;
    }

    // Build full cast member objects with reactive listener poses & expressions
    const cast = castIds.slice(0, MAX_SCENE_CAST).map((charId, slotIdx) => {
      const isActive = slotIdx === activeCastIndex;
      const reaction = getListenerReaction(pose, expression, slotIdx);
      const speakerObj = [...speakerRegistry.values()].find((s) => s.id === charId);
      return {
        charId,
        pose: isActive ? pose : reaction.pose,
        expression: isActive ? expression : reaction.expression,
        ...(speakerObj?.name ? { name: speakerObj.name } : {}),
      };
    });

    // Track recent chars so scenes stay diverse across the whole video
    for (const id of castIds) {
      if (!recentCharIds.includes(id)) recentCharIds.push(id);
    }
    while (recentCharIds.length > Math.max(8, ALL_CAST_POOL.length - 6)) {
      recentCharIds.shift();
    }

    const activeMember = cast[activeCastIndex] || cast[0];
    prevPose = pose;
    prevBg = sceneBg;
    prevCastSig = castIds.join('|');

    const scene = {
      id: `scene_${Date.now()}_${index}_${Math.random().toString(36).slice(2, 5)}`,
      text: item.text,
      speaker: item.speaker || (cast.length >= 2 ? (activeMember.name || getCharacter(activeMember.charId).name) : ''),
      duration,
      pose,
      expression,
      cast,
      activeCastIndex,
      background: sceneBg,
      cameraMotion,
      props,
      bubbleText: props.includes('speech-bubble') ? createBubbleText(item.text) : '',
      lang: isHindiText(item.text) ? 'hi-IN' : 'en-US',
      audioSynced: false,
    };
    return syncLegacyCastFields(scene);
  });
}

function shufflePick(arr, exclude = null) {
  const pool = exclude ? arr.filter((x) => x !== exclude) : arr;
  return pool[Math.floor(Math.random() * pool.length)] || arr[0];
}

/**
 * One-Tap Auto-Randomize Video: shuffles across ALL 210 backgrounds (21 distinct envs × 10 themes),
 * flexible 1-4 character casts (including group scenes) from all 24 characters, poses, expressions,
 * camera motions, and grounded props — with strict non-repeating backgrounds & casts.
 */
export function autoRandomizeScenes(scenes = []) {
  const motionPool = CAMERA_MOTIONS.filter((m) => m.id !== 'auto' && m.id !== 'static').map((m) => m.id);
  const usedBackgroundIds = new Set();
  const usedEnvIds = new Set();
  let prevBg = '';
  let prevPose = '';
  let prevCastSig = '';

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

    // Flexible 1 to 4 character cast (mix of solo, duo, trio, and 4-char group scenes!)
    const sizePool = [1, 2, 2, 3, 4];
    const castSize = sizePool[Math.floor(Math.random() * sizePool.length)];
    const castIds = [];
    let guard = 0;
    while (castIds.length < castSize && guard < 30) {
      const pick = shufflePick(ALL_CAST_POOL);
      if (!castIds.includes(pick)) castIds.push(pick);
      guard++;
    }
    if (castIds.join('|') === prevCastSig) {
      castIds[0] = shufflePick(ALL_CAST_POOL, castIds[0]);
    }

    const pose = detectPose(sc.text || '', Math.floor(Math.random() * 8), prevPose);
    const expression = detectExpression(sc.text || '', pose, Math.floor(Math.random() * 6));
    const activeCastIndex = Math.floor(Math.random() * castIds.length);
    const cast = castIds.map((charId, idx) => ({
      charId,
      pose: idx === activeCastIndex ? pose : shufflePick(POSE_CYCLE, pose),
      expression: idx === activeCastIndex ? expression : shufflePick(EXPR_CYCLE),
    }));

    const p1 = shufflePick(STORY_PROPS_POOL);
    const p2 = Math.random() > 0.35 ? shufflePick(STORY_PROPS_POOL, p1) : null;
    const props = p2 ? [p1, p2] : [p1];

    prevBg = background;
    prevPose = pose;
    prevCastSig = castIds.join('|');

    const updated = {
      ...sc,
      background,
      cast,
      activeCastIndex,
      speaker: cast.length >= 2 ? getCharacter(cast[activeCastIndex].charId).name : '',
      pose,
      expression,
      cameraMotion: shufflePick(motionPool),
      props,
      bubbleText: props.includes('speech-bubble') ? createBubbleText(sc.text) : '',
    };
    return syncLegacyCastFields(updated);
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
