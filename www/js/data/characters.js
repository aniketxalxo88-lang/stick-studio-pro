export const CHARACTER_CATEGORIES = [
  { id: 'all', label: 'All (24)' },
  { id: 'everyday', label: 'Everyday' },
  { id: 'business', label: 'Business' },
  { id: 'tech', label: 'Tech & Study' },
  { id: 'action', label: 'Action & Roles' },
  { id: 'special', label: 'Special' },
];

export const POSES = [
  { id: 'explaining', label: 'Explaining', short: 'Explain' },
  { id: 'thinking', label: 'Thinking', short: 'Think' },
  { id: 'pointing', label: 'Pointing', short: 'Point' },
  { id: 'happy', label: 'Happy', short: 'Happy' },
  { id: 'angry', label: 'Angry', short: 'Angry' },
  { id: 'shocked', label: 'Shocked', short: 'Shock' },
  { id: 'sad', label: 'Sad / Crying', short: 'Sad' },
  { id: 'walking', label: 'Walking', short: 'Walk' },
  { id: 'running', label: 'Running', short: 'Run' },
];

export const EXPRESSIONS = [
  { id: 'auto', label: 'Auto' },
  { id: 'neutral', label: 'Neutral' },
  { id: 'laughing', label: 'Laughing' },
  { id: 'thinking', label: 'Thinking' },
  { id: 'angry', label: 'Angry' },
  { id: 'shocked', label: 'Shocked' },
  { id: 'sad', label: 'Sad' },
  { id: 'smug', label: 'Smug' },
  { id: 'shouting', label: 'Shouting' },
];

export const CHARACTERS = [
  // Everyday (6)
  {
    id: 'classic-man',
    name: 'Classic Man',
    category: 'everyday',
    defaultColor: '#111317',
    skinTone: '#FFD5B4',
    shirtColor: '#3B82F6',
    accent: '#F59E0B',
    hairColor: '#3E2723',
    scale: 1.0,
    style: 'cartoon',
    headgear: 'shortHair',
    outfit: 'tshirt',
    accessory: null,
  },
  {
    id: 'woman',
    name: 'Woman',
    category: 'everyday',
    defaultColor: '#111317',
    skinTone: '#F6C29B',
    shirtColor: '#EC4899',
    accent: '#FDE047',
    hairColor: '#4A2511',
    scale: 0.97,
    style: 'cartoon',
    headgear: 'bobHair',
    outfit: 'dress',
    accessory: 'earrings',
  },
  {
    id: 'kid',
    name: 'Kid',
    category: 'everyday',
    defaultColor: '#111317',
    skinTone: '#FFE0BD',
    shirtColor: '#F59E0B',
    accent: '#EF4444',
    hairColor: '#5D4037',
    scale: 0.8,
    style: 'cartoon',
    headgear: 'cap',
    outfit: 'tshirtShorts',
    accessory: 'backpack',
  },
  {
    id: 'grandpa',
    name: 'Grandpa',
    category: 'everyday',
    defaultColor: '#111317',
    skinTone: '#F2C6A6',
    shirtColor: '#64748B',
    accent: '#D97706',
    hairColor: '#CBD5E1',
    scale: 0.94,
    style: 'cartoon',
    headgear: 'baldGray',
    outfit: 'vest',
    accessory: 'caneGlasses',
  },
  {
    id: 'grandma',
    name: 'Grandma',
    category: 'everyday',
    defaultColor: '#111317',
    skinTone: '#F8D4BA',
    shirtColor: '#D97706',
    accent: '#FDE68A',
    hairColor: '#D1D5DB',
    scale: 0.92,
    style: 'cartoon',
    headgear: 'bunGray',
    outfit: 'cardigan',
    accessory: 'glasses',
  },
  {
    id: 'athlete',
    name: 'Athlete',
    category: 'everyday',
    defaultColor: '#111317',
    skinTone: '#C68652',
    shirtColor: '#EF4444',
    accent: '#FACC15',
    hairColor: '#1F2937',
    scale: 1.04,
    style: 'cartoon',
    headgear: 'headband',
    outfit: 'jersey',
    accessory: 'wristbands',
  },

  // Business (5)
  {
    id: 'ceo-boss',
    name: 'CEO/Boss',
    category: 'business',
    defaultColor: '#111317',
    skinTone: '#F3C5A3',
    shirtColor: '#1E293B',
    accent: '#EF4444',
    hairColor: '#18181B',
    scale: 1.03,
    style: 'cartoon',
    headgear: 'slickHair',
    outfit: 'suit',
    accessory: 'tie',
  },
  {
    id: 'office-worker',
    name: 'Office Worker',
    category: 'business',
    defaultColor: '#111317',
    skinTone: '#E8B38E',
    shirtColor: '#60A5FA',
    accent: '#2563EB',
    hairColor: '#292524',
    scale: 1.0,
    style: 'cartoon',
    headgear: 'neatPart',
    outfit: 'shirt',
    accessory: 'lanyard',
  },
  {
    id: 'rich-investor',
    name: 'Rich Investor',
    category: 'business',
    defaultColor: '#111317',
    skinTone: '#FBD3B3',
    shirtColor: '#111827',
    accent: '#FACC15',
    hairColor: '#44403C',
    scale: 1.02,
    style: 'cartoon',
    headgear: 'topHat',
    outfit: 'tuxedo',
    accessory: 'monocle',
  },
  {
    id: 'support-agent',
    name: 'Support Agent',
    category: 'business',
    defaultColor: '#111317',
    skinTone: '#D99B6C',
    shirtColor: '#14B8A6',
    accent: '#FDE047',
    hairColor: '#1C1917',
    scale: 0.98,
    style: 'cartoon',
    headgear: 'ponytail',
    outfit: 'polo',
    accessory: 'headset',
  },
  {
    id: 'shopkeeper',
    name: 'Shopkeeper',
    category: 'business',
    defaultColor: '#111317',
    skinTone: '#E0AC80',
    shirtColor: '#16A34A',
    accent: '#EF4444',
    hairColor: '#27272A',
    scale: 0.99,
    style: 'cartoon',
    headgear: 'mustache',
    outfit: 'apron',
    accessory: 'bowtie',
  },

  // Tech & Study (4)
  {
    id: 'professor',
    name: 'Professor',
    category: 'tech',
    defaultColor: '#111317',
    skinTone: '#F7D0B5',
    shirtColor: '#92400E',
    accent: '#FDE68A',
    hairColor: '#E2E8F0',
    scale: 1.0,
    style: 'cartoon',
    headgear: 'curlySide',
    outfit: 'tweed',
    accessory: 'roundGlasses',
  },
  {
    id: 'student',
    name: 'Student',
    category: 'tech',
    defaultColor: '#111317',
    skinTone: '#F1C19C',
    shirtColor: '#0EA5E9',
    accent: '#F97316',
    hairColor: '#2E1F18',
    scale: 0.95,
    style: 'cartoon',
    headgear: 'beanie',
    outfit: 'hoodie',
    accessory: 'notebook',
  },
  {
    id: 'scientist',
    name: 'Scientist',
    category: 'tech',
    defaultColor: '#111317',
    skinTone: '#FFE0C4',
    shirtColor: '#FFFFFF',
    accent: '#06B6D4',
    hairColor: '#64748B',
    scale: 1.01,
    style: 'cartoon',
    headgear: 'spikyHair',
    outfit: 'labCoat',
    accessory: 'goggles',
  },
  {
    id: 'coder-gamer',
    name: 'Coder/Gamer',
    category: 'tech',
    defaultColor: '#111317',
    skinTone: '#E8B894',
    shirtColor: '#22C55E',
    accent: '#A855F7',
    hairColor: '#1E293B',
    scale: 0.98,
    style: 'cartoon',
    headgear: 'headphones',
    outfit: 'hoodie',
    accessory: 'visor',
  },

  // Action & Roles (5)
  {
    id: 'police-officer',
    name: 'Police Officer',
    category: 'action',
    defaultColor: '#111317',
    skinTone: '#CE9263',
    shirtColor: '#2563EB',
    accent: '#FACC15',
    hairColor: '#1E293B',
    scale: 1.03,
    style: 'cartoon',
    headgear: 'policeCap',
    outfit: 'uniform',
    accessory: 'badge',
  },
  {
    id: 'doctor',
    name: 'Doctor',
    category: 'action',
    defaultColor: '#111317',
    skinTone: '#F6CCA8',
    shirtColor: '#FFFFFF',
    accent: '#EF4444',
    hairColor: '#3B2F2F',
    scale: 1.01,
    style: 'cartoon',
    headgear: 'shortHair',
    outfit: 'doctorCoat',
    accessory: 'stethoscope',
  },
  {
    id: 'chef',
    name: 'Chef',
    category: 'action',
    defaultColor: '#111317',
    skinTone: '#F4C7A1',
    shirtColor: '#FFFFFF',
    accent: '#F97316',
    hairColor: '#3F2B1D',
    scale: 1.0,
    style: 'cartoon',
    headgear: 'chefHat',
    outfit: 'chefCoat',
    accessory: 'scarf',
  },
  {
    id: 'superhero',
    name: 'Superhero',
    category: 'action',
    defaultColor: '#111317',
    skinTone: '#FFD3AE',
    shirtColor: '#2563EB',
    accent: '#EF4444',
    hairColor: '#0F172A',
    scale: 1.06,
    style: 'cartoon',
    headgear: 'heroMask',
    outfit: 'cape',
    accessory: 'emblem',
  },
  {
    id: 'ninja',
    name: 'Ninja',
    category: 'action',
    defaultColor: '#111317',
    skinTone: '#E8BC96',
    shirtColor: '#1F2937',
    accent: '#EF4444',
    hairColor: '#111827',
    scale: 1.0,
    style: 'stealth',
    headgear: 'ninjaWrap',
    outfit: 'shinobi',
    accessory: 'katana',
  },

  // Special (4)
  {
    id: 'neon-cyberpunk',
    name: 'Neon Cyberpunk',
    category: 'special',
    defaultColor: '#111317',
    skinTone: '#D4B2FF',
    shirtColor: '#1E1B4B',
    accent: '#00F0FF',
    hairColor: '#EC4899',
    scale: 1.02,
    style: 'neon',
    headgear: 'mohawk',
    outfit: 'cyberJacket',
    accessory: 'cyberVisor',
  },
  {
    id: 'shadow-villain',
    name: 'Shadow Villain',
    category: 'special',
    defaultColor: '#111317',
    skinTone: '#1F2430',
    shirtColor: '#111827',
    accent: '#F43F5E',
    hairColor: '#090B10',
    scale: 1.06,
    style: 'shadow',
    headgear: 'horns',
    outfit: 'trenchCoat',
    accessory: 'glowEyes',
  },
  {
    id: 'ghost',
    name: 'Ghost',
    category: 'special',
    defaultColor: '#111317',
    skinTone: '#F0F9FF',
    shirtColor: '#E0F2FE',
    accent: '#38BDF8',
    hairColor: '#BAE6FD',
    scale: 0.99,
    style: 'ghost',
    headgear: 'none',
    outfit: 'spirit',
    accessory: 'haloMist',
  },
  {
    id: 'robot',
    name: 'Robot',
    category: 'special',
    defaultColor: '#111317',
    skinTone: '#CBD5E1',
    shirtColor: '#64748B',
    accent: '#10B981',
    hairColor: '#475569',
    scale: 1.03,
    style: 'robot',
    headgear: 'antenna',
    outfit: 'chassis',
    accessory: 'chestLed',
  },
];

export const CHARACTER_MAP = new Map(CHARACTERS.map((c) => [c.id, c]));

export function getCharacter(id) {
  return CHARACTER_MAP.get(id) || CHARACTERS[0];
}

export const MAX_SCENE_CAST = 4;

export function getSlotLabels(count) {
  if (count <= 1) return ['Lead'];
  if (count === 2) return ['Left', 'Right'];
  if (count === 3) return ['Left', 'Center', 'Right'];
  return ['Left', 'Mid-Left', 'Mid-Right', 'Right'];
}

/**
 * Computes non-overlapping horizontal positions, facing direction, and scale
 * for 1 to 4 characters in either 16:9 landscape or 9:16 portrait frames.
 */
export function getSlotLayout(count, w, h, hasRightProp = false) {
  const n = Math.max(1, Math.min(MAX_SCENE_CAST, count || 1));
  const isPortrait = h > w;
  const labels = getSlotLabels(n);

  let fracs;
  let facings;
  let scale;

  if (n === 1) {
    fracs = [!isPortrait && hasRightProp ? 0.38 : 0.5];
    facings = [1];
    scale = 1.0;
  } else if (n === 2) {
    fracs = isPortrait ? [0.28, 0.72] : [0.30, 0.70];
    facings = [1, -1];
    scale = isPortrait ? 0.94 : 0.96;
  } else if (n === 3) {
    fracs = isPortrait ? [0.19, 0.50, 0.81] : [0.21, 0.50, 0.79];
    facings = [1, 1, -1];
    scale = isPortrait ? 0.82 : 0.86;
  } else {
    fracs = isPortrait ? [0.14, 0.38, 0.62, 0.86] : [0.15, 0.38, 0.62, 0.85];
    facings = [1, 1, -1, -1];
    scale = isPortrait ? 0.69 : 0.78;
  }

  return {
    count: n,
    scale,
    slots: fracs.map((f, i) => ({
      index: i,
      label: labels[i],
      x: w * f,
      xFrac: f,
      facing: facings[i],
    })),
  };
}

/**
 * Returns a normalized 1..4 character cast array for any scene,
 * transparently supporting legacy charLeft / charRight / dualMode scenes.
 */
export function getSceneCast(scene) {
  if (!scene) {
    return [{ charId: 'classic-man', pose: 'explaining', expression: 'auto' }];
  }
  if (Array.isArray(scene.cast) && scene.cast.length > 0) {
    return scene.cast.slice(0, MAX_SCENE_CAST).map((m, idx) => ({
      charId: CHARACTER_MAP.has(m?.charId) ? m.charId : 'classic-man',
      pose: m?.pose || (idx === 0 ? scene.pose || 'explaining' : 'thinking'),
      expression: m?.expression || 'auto',
      ...(m?.name ? { name: m.name } : {}),
    }));
  }
  const cast = [
    {
      charId: CHARACTER_MAP.has(scene.charLeft) ? scene.charLeft : 'classic-man',
      pose: scene.pose || 'explaining',
      expression: scene.expression || 'auto',
    },
  ];
  if (scene.dualMode) {
    cast.push({
      charId: CHARACTER_MAP.has(scene.charRight) ? scene.charRight : 'professor',
      pose: scene.poseRight || 'thinking',
      expression: 'auto',
    });
  }
  return cast;
}

export function getActiveCastIndex(scene, castLength = 1) {
  const maxIdx = Math.max(0, castLength - 1);
  if (!scene) return 0;
  if (typeof scene.activeCastIndex === 'number' && Number.isFinite(scene.activeCastIndex)) {
    return Math.max(0, Math.min(maxIdx, Math.floor(scene.activeCastIndex)));
  }
  if (scene.activeSlot === 'right' && maxIdx >= 1) return 1;
  return 0;
}

/**
 * Keeps legacy charLeft/charRight/dualMode/activeSlot synced with scene.cast (1..4).
 */
export function syncLegacyCastFields(scene) {
  if (!scene) return scene;
  const cast = getSceneCast(scene);
  const activeIdx = getActiveCastIndex(scene, cast.length);
  scene.cast = cast;
  scene.activeCastIndex = activeIdx;
  scene.charLeft = cast[0].charId;
  scene.charRight = cast[1]?.charId || cast[0].charId;
  scene.dualMode = cast.length >= 2;
  scene.activeSlot = activeIdx === 1 ? 'right' : 'left';
  if (cast[activeIdx]) {
    scene.pose = cast[activeIdx].pose || scene.pose || 'explaining';
    scene.poseRight = cast[1]?.pose || scene.poseRight || 'thinking';
    if (!scene.speaker && cast.length >= 2) {
      scene.speaker = cast[activeIdx].name || getCharacter(cast[activeIdx].charId).name;
    }
  }
  return scene;
}
