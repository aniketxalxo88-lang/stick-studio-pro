export const BACKGROUNDS = [
  {
    id: 'whiteboard',
    name: 'Whiteboard',
    isDark: false,
    defaultInk: '#1E242B',
    captionBase: 'dark',
    swatch: '#F8FAFC',
  },
  {
    id: 'dark-neon',
    name: 'Dark Neon',
    isDark: true,
    defaultInk: '#00F0FF',
    captionBase: 'light',
    swatch: '#0B101B',
  },
  {
    id: 'slate-blackboard',
    name: 'Slate Blackboard',
    isDark: true,
    defaultInk: '#F4F6F4',
    captionBase: 'light',
    swatch: '#1E312B',
  },
  {
    id: 'warm-paper',
    name: 'Warm Paper',
    isDark: false,
    defaultInk: '#2B2118',
    captionBase: 'dark',
    swatch: '#F5EFE2',
  },
];

export const CAMERA_MOTIONS = [
  { id: 'auto', label: 'Auto Motion' },
  { id: 'static', label: 'Static' },
  { id: 'zoom-in', label: 'Zoom In' },
  { id: 'zoom-out', label: 'Zoom Out' },
  { id: 'pan-left', label: 'Pan Left' },
  { id: 'pan-right', label: 'Pan Right' },
];

export const PROPS = [
  { id: 'arrows', label: 'Arrows' },
  { id: 'charts', label: 'Charts' },
  { id: 'lightbulb', label: 'Lightbulb' },
  { id: 'speech-bubble', label: 'Speech Bubble' },
  { id: 'question-mark', label: 'Question Mark' },
];

export const CAPTION_STYLES = [
  { id: 'youtube-yellow', label: 'Bold Yellow' },
  { id: 'clean-box', label: 'Clean Box' },
  { id: 'neon-glow', label: 'Neon Glow' },
  { id: 'minimal', label: 'Classic Sub' },
];

export const INK_SWATCHES = [
  { id: 'auto', label: 'Auto', color: 'auto' },
  { id: 'charcoal', label: 'Ink', color: '#1E242B' },
  { id: 'white', label: 'Chalk', color: '#F4F6F9' },
  { id: 'cyan', label: 'Neon Cyan', color: '#00F0FF' },
  { id: 'amber', label: 'Gold', color: '#F59E0B' },
  { id: 'coral', label: 'Coral', color: '#FF6B35' },
  { id: 'emerald', label: 'Emerald', color: '#10B981' },
  { id: 'crimson', label: 'Crimson', color: '#EF4444' },
];

export const STROKE_WEIGHTS = [
  { id: 'fine', label: 'Fine', multiplier: 0.78 },
  { id: 'standard', label: 'Std', multiplier: 1.0 },
  { id: 'bold', label: 'Bold', multiplier: 1.32 },
];

export const MUSIC_TRACKS = [
  { id: 'none', label: 'No Music' },
  { id: 'lofi', label: 'Lo-Fi Study' },
  { id: 'corporate', label: 'Corporate Pulse' },
  { id: 'acoustic', label: 'Warm Acoustic' },
  { id: 'cyber', label: 'Cyber Synth' },
  { id: 'ambient', label: 'Calm Ambient' },
  { id: 'custom', label: 'Uploaded Track' },
];

export const SAMPLE_SCRIPTS = [
  {
    id: 'productivity-en',
    label: 'YouTube Explainer (EN)',
    aspect: '16:9',
    background: 'whiteboard',
    script: `Ever wonder why some people finish their entire to-do list before noon? The secret is not working harder or drinking five cups of coffee.
It starts with one simple rule: protect your first ninety minutes of focus. When you eliminate distractions, your brain enters deep work mode effortlessly.
Here is what happens to your output when you batch small tasks together. Your growth curve shoots straight up while stress drops dramatically!
Most people get stuck checking messages every ten minutes. That constant switching kills momentum and leaves you exhausted by dinner.
Try writing down just three priorities tonight before you sleep. Tomorrow morning, start with the hardest task first and watch your results transform!`,
  },
  {
    id: 'dialogue-en',
    label: '2-Character Dialogue (EN)',
    aspect: '9:16',
    background: 'slate-blackboard',
    script: `Student: Professor, how do I actually learn coding without forgetting everything tomorrow?
Professor: Great question! Stop watching ten-hour tutorials and start building one tiny project every single day.
Student: Wait, even if my code breaks constantly?
Professor: Especially when it breaks! Every bug you fix teaches your brain faster than reading twenty textbook chapters.
Student: That makes so much sense! I am starting my first app tonight.
Professor: Awesome! Consistency always beats perfection in the long run.`,
  },
  {
    id: 'motivation-hi',
    label: 'Hindi Story / Short (HI)',
    aspect: '9:16',
    background: 'warm-paper',
    script: `क्या आपने कभी सोचा है कि सफल लोग हर दिन क्या अलग करते हैं? वे बड़े सपने देखने के साथ-साथ छोटे कदम रोज़ उठाते हैं।
जब हम सिर्फ सही समय का इंतज़ार करते हैं, तो समय हमारे हाथ से निकल जाता है। आज शुरू किया गया छोटा प्रयास कल बड़ी कामयाबी बनता है!
अपने लक्ष्य को साफ लिखें और हर सुबह उस पर काम करें। मुश्किलें आएंगी, लेकिन रुकना नहीं है।
याद रखें, निरंतरता ही सफलता की सबसे बड़ी कुंजी है। तो चलिए, आज से ही अपनी नई शुरुआत करते हैं!`,
  },
];

export function createDefaultProject(aspect = '16:9') {
  return {
    id: `proj_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    title: 'Untitled Stickman Video',
    updatedAt: Date.now(),
    aspect, // '16:9' | '9:16'
    background: 'whiteboard',
    captionStyle: 'youtube-yellow',
    showCaptions: true,
    inkColor: 'auto', // 'auto' or hex
    strokeWeight: 'standard',
    musicTrack: 'lofi',
    musicVolume: 0.22,
    musicMuted: false,
    ttsLang: 'en-US',
    ttsVoiceName: '',
    ttsSpeed: 1.0,
    ttsPitch: 1.0,
    scriptText: SAMPLE_SCRIPTS[0].script,
    scenes: [],
  };
}
