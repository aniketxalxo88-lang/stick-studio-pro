// 20+ True Distinct Cartoon Environments × 10 Atmospheric Themes = 210 Unique Backgrounds
// Every environment has its own unique layout, furniture, architecture, and sky/depth layers.

export const BASE_ENVIRONMENTS = [
  { id: 'cozy-cafe', name: 'Cozy Cafe', short: 'Cafe', defaultDark: false },
  { id: 'bakery-shop', name: 'Bakery Shop', short: 'Bakery', defaultDark: false },
  { id: 'office-desk', name: 'Modern Office', short: 'Office', defaultDark: false },
  { id: 'classroom', name: 'Classroom', short: 'Class', defaultDark: false },
  { id: 'living-room', name: 'Living Room', short: 'Sofa', defaultDark: false },
  { id: 'modern-bedroom', name: 'Neon Bedroom', short: 'Bedroom', defaultDark: true },
  { id: 'kitchen', name: 'Kitchen', short: 'Kitchen', defaultDark: false },
  { id: 'modern-bathroom', name: 'Bathroom', short: 'Bathroom', defaultDark: false },
  { id: 'sunny-street', name: 'City Street', short: 'Street', defaultDark: false },
  { id: 'park', name: 'Park / Bench', short: 'Park', defaultDark: false },
  { id: 'bus-stop', name: 'Bus Stop', short: 'Bus Stop', defaultDark: false },
  { id: 'metro-station', name: 'Metro Station', short: 'Metro', defaultDark: false },
  { id: 'car-interior', name: 'Car Interior', short: 'Car', defaultDark: false },
  { id: 'rooftop', name: 'Rooftop Terrace', short: 'Rooftop', defaultDark: false },
  { id: 'restaurant-booth', name: 'Restaurant Booth', short: 'Diner', defaultDark: false },
  { id: 'gym', name: 'Gym', short: 'Gym', defaultDark: false },
  { id: 'supermarket', name: 'Supermarket', short: 'Market', defaultDark: false },
  { id: 'mall-corridor', name: 'Mall Corridor', short: 'Mall', defaultDark: false },
  { id: 'beach', name: 'Beach', short: 'Beach', defaultDark: false },
  { id: 'village-road', name: 'Village Road', short: 'Village', defaultDark: false },
  { id: 'gaming-studio', name: 'Gaming Studio', short: 'Gaming', defaultDark: true },
];

export const ATMOSPHERE_THEMES = [
  {
    id: 'sunny',
    name: 'Sunny Morning',
    short: 'Sunny',
    isDark: false,
    tint: 'rgba(255, 244, 200, 0.06)',
    rayColor: 'rgba(255, 242, 168, 0.22)',
    vignette: 'rgba(40, 30, 12, 0.14)',
    particle: 'dust',
    swatchA: '#38BDF8',
    swatchB: '#FDE047',
  },
  {
    id: 'sunset',
    name: 'Golden Sunset',
    short: 'Sunset',
    isDark: false,
    tint: 'rgba(249, 115, 22, 0.18)',
    rayColor: 'rgba(253, 186, 116, 0.28)',
    vignette: 'rgba(124, 45, 18, 0.28)',
    particle: 'ember',
    swatchA: '#F97316',
    swatchB: '#FDE68A',
  },
  {
    id: 'cyberpunk',
    name: 'Cyberpunk Neon',
    short: 'Neon',
    isDark: true,
    tint: 'rgba(139, 92, 246, 0.28)',
    rayColor: 'rgba(34, 211, 238, 0.24)',
    vignette: 'rgba(15, 6, 36, 0.42)',
    particle: 'sparkle',
    swatchA: '#EC4899',
    swatchB: '#06B6D4',
  },
  {
    id: 'rainy',
    name: 'Rainy Day',
    short: 'Rainy',
    isDark: true,
    tint: 'rgba(30, 58, 95, 0.26)',
    rayColor: 'rgba(186, 230, 253, 0.14)',
    vignette: 'rgba(15, 23, 42, 0.36)',
    particle: 'rain',
    swatchA: '#334155',
    swatchB: '#60A5FA',
  },
  {
    id: 'midnight',
    name: 'Midnight Blue',
    short: 'Midnight',
    isDark: true,
    tint: 'rgba(15, 23, 68, 0.40)',
    rayColor: 'rgba(147, 197, 253, 0.18)',
    vignette: 'rgba(6, 10, 28, 0.48)',
    particle: 'stars',
    swatchA: '#1E3A8A',
    swatchB: '#0F172A',
  },
  {
    id: 'vintage',
    name: 'Warm Vintage',
    short: 'Vintage',
    isDark: false,
    tint: 'rgba(180, 130, 70, 0.20)',
    rayColor: 'rgba(254, 243, 199, 0.20)',
    vignette: 'rgba(68, 42, 18, 0.32)',
    particle: 'dust',
    swatchA: '#B45309',
    swatchB: '#F5E6C8',
  },
  {
    id: 'pastel',
    name: 'Pastel Aesthetic',
    short: 'Pastel',
    isDark: false,
    tint: 'rgba(244, 180, 224, 0.16)',
    rayColor: 'rgba(255, 255, 255, 0.24)',
    vignette: 'rgba(109, 40, 125, 0.15)',
    particle: 'bokeh',
    swatchA: '#F9A8D4',
    swatchB: '#A7F3D0',
  },
  {
    id: 'winter',
    name: 'Foggy Winter',
    short: 'Winter',
    isDark: false,
    tint: 'rgba(203, 213, 225, 0.30)',
    rayColor: 'rgba(241, 245, 249, 0.22)',
    vignette: 'rgba(51, 65, 85, 0.26)',
    particle: 'snow',
    swatchA: '#CBD5E1',
    swatchB: '#E0F2FE',
  },
  {
    id: 'festive',
    name: 'Festive Evening',
    short: 'Festive',
    isDark: true,
    tint: 'rgba(88, 28, 72, 0.24)',
    rayColor: 'rgba(253, 224, 71, 0.26)',
    vignette: 'rgba(42, 12, 34, 0.34)',
    particle: 'festive',
    swatchA: '#D97706',
    swatchB: '#BE185D',
  },
  {
    id: 'dramatic',
    name: 'High-Contrast',
    short: 'Dramatic',
    isDark: true,
    tint: 'rgba(10, 12, 18, 0.32)',
    rayColor: 'rgba(255, 255, 255, 0.24)',
    vignette: 'rgba(0, 0, 0, 0.50)',
    particle: 'dust',
    swatchA: '#0F172A',
    swatchB: '#F59E0B',
  },
];

// Generate all 210 unique cartoon backgrounds (21 distinct environments × 10 themes)
export const BACKGROUND_CATALOG = BASE_ENVIRONMENTS.flatMap((env) =>
  ATMOSPHERE_THEMES.map((theme) => ({
    id: `${env.id}__${theme.id}`,
    envId: env.id,
    themeId: theme.id,
    envName: env.name,
    themeName: theme.name,
    name: `${env.name} · ${theme.short}`,
    isDark: Boolean(theme.isDark || (env.defaultDark && theme.id !== 'sunny' && theme.id !== 'pastel')),
    swatch: `linear-gradient(135deg, ${theme.swatchA}, ${theme.swatchB})`,
    theme,
  }))
);

export const BACKGROUND_MAP = new Map(BACKGROUND_CATALOG.map((b) => [b.id, b]));
export const THEME_MAP = new Map(ATMOSPHERE_THEMES.map((t) => [t.id, t]));

export const LEGACY_BG_MAP = {
  whiteboard: 'office-desk__sunny',
  'dark-neon': 'gaming-studio__cyberpunk',
  'slate-blackboard': 'classroom__dramatic',
  'warm-paper': 'cozy-cafe__vintage',
  'cozy-cafe': 'cozy-cafe__sunny',
  'bakery-shop': 'bakery-shop__sunny',
  'sunny-street': 'sunny-street__sunny',
  'purple-neon-bedroom': 'modern-bedroom__cyberpunk',
  'modern-bedroom': 'modern-bedroom__cyberpunk',
  'modern-bathroom': 'modern-bathroom__sunny',
  'office-desk': 'office-desk__sunny',
  classroom: 'classroom__sunny',
  'living-room': 'living-room__sunny',
  kitchen: 'kitchen__sunny',
  'bus-stop': 'bus-stop__sunny',
  'metro-station': 'metro-station__sunny',
  'car-interior': 'car-interior__sunny',
  rooftop: 'rooftop__sunset',
  'restaurant-booth': 'restaurant-booth__vintage',
  gym: 'gym__sunny',
  supermarket: 'supermarket__sunny',
  'mall-corridor': 'mall-corridor__sunny',
  beach: 'beach__sunny',
  'village-road': 'village-road__sunny',
  park: 'park__sunny',
  'gaming-studio': 'gaming-studio__cyberpunk',
};

export function resolveBackgroundEntry(rawId) {
  const mapped = LEGACY_BG_MAP[rawId] || rawId || 'cozy-cafe__sunny';
  const exact = BACKGROUND_MAP.get(mapped);
  if (exact) return exact;

  if (typeof mapped === 'string' && mapped.includes('__')) {
    const [envPart, themePart] = mapped.split('__');
    const envObj = BASE_ENVIRONMENTS.find((e) => e.id === envPart) || BASE_ENVIRONMENTS[0];
    const themeObj = THEME_MAP.get(themePart) || ATMOSPHERE_THEMES[0];
    return BACKGROUND_MAP.get(`${envObj.id}__${themeObj.id}`) || BACKGROUND_CATALOG[0];
  }
  return BACKGROUND_CATALOG[0];
}
