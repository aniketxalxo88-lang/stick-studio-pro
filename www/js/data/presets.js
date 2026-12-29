export const BACKGROUNDS = [
  {
    id: 'cozy-cafe',
    name: 'Cozy Cafe',
    isDark: false,
    defaultInk: '#111317',
    captionBase: 'light',
    swatch: 'linear-gradient(135deg,#FDE68A,#D97706)',
  },
  {
    id: 'car-interior',
    name: 'Car Interior',
    isDark: false,
    defaultInk: '#111317',
    captionBase: 'light',
    swatch: 'linear-gradient(135deg,#60A5FA,#374151)',
  },
  {
    id: 'purple-neon-bedroom',
    name: 'Purple Neon Room',
    isDark: true,
    defaultInk: '#111317',
    captionBase: 'light',
    swatch: 'linear-gradient(135deg,#7C3AED,#1E1B4B)',
  },
  {
    id: 'modern-bathroom',
    name: 'Modern Bathroom',
    isDark: false,
    defaultInk: '#111317',
    captionBase: 'dark',
    swatch: 'linear-gradient(135deg,#CCFBF1,#38BDF8)',
  },
  {
    id: 'office-desk',
    name: 'Office / Class',
    isDark: false,
    defaultInk: '#111317',
    captionBase: 'dark',
    swatch: 'linear-gradient(135deg,#FEF3C7,#93C5FD)',
  },
  {
    id: 'sunny-street',
    name: 'Sunny Street',
    isDark: false,
    defaultInk: '#111317',
    captionBase: 'light',
    swatch: 'linear-gradient(135deg,#38BDF8,#4ADE80)',
  },
];

// Graceful legacy background ID mapping for older auto-saved projects
export const LEGACY_BG_MAP = {
  whiteboard: 'office-desk',
  'dark-neon': 'purple-neon-bedroom',
  'slate-blackboard': 'office-desk',
  'warm-paper': 'cozy-cafe',
};

export const CAMERA_MOTIONS = [
  { id: 'auto', label: 'Auto Motion' },
  { id: 'static', label: 'Static' },
  { id: 'zoom-in', label: 'Zoom In' },
  { id: 'zoom-out', label: 'Zoom Out' },
  { id: 'pan-left', label: 'Pan Left' },
  { id: 'pan-right', label: 'Pan Right' },
];

export const PROPS = [
  { id: 'smartphone', label: 'Smartphone' },
  { id: 'coffee-mug', label: 'Coffee Mug' },
  { id: 'money-stack', label: 'Cash Stack' },
  { id: 'playing-cards', label: 'Playing Cards' },
  { id: 'hairdryer', label: 'Hairdryer' },
  { id: 'speech-bubble', label: 'Speech Bubble' },
  { id: 'comic-reactions', label: 'Sweat / Anger' },
  { id: 'lightbulb', label: 'Lightbulb' },
  { id: 'charts', label: 'Charts' },
  { id: 'arrows', label: 'Arrows' },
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
  { id: 'charcoal', label: 'Cartoon Black', color: '#111317' },
  { id: 'white', label: 'Chalk White', color: '#F4F6F9' },
  { id: 'cyan', label: 'Neon Cyan', color: '#00F0FF' },
  { id: 'amber', label: 'Gold', color: '#F59E0B' },
  { id: 'coral', label: 'Coral', color: '#FF6B35' },
  { id: 'emerald', label: 'Emerald', color: '#10B981' },
  { id: 'crimson', label: 'Crimson', color: '#EF4444' },
];

export const STROKE_WEIGHTS = [
  { id: 'fine', label: 'Fine', multiplier: 0.8 },
  { id: 'standard', label: 'Std', multiplier: 1.0 },
  { id: 'bold', label: 'Bold', multiplier: 1.28 },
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
    id: 'cafe-story-en',
    label: 'Cafe Storytime (EN)',
    aspect: '16:9',
    background: 'cozy-cafe',
    script: `So there I was, sipping my morning coffee at this cozy cafe, checking my phone when my boss texted me!
Wait a second — why did he send a crying emoji AND a picture of a cash stack at eight in the morning?
Turns out we accidentally won the biggest client of the year and everyone in the office started freaking out!
I almost dropped my coffee mug laughing so hard. Best Monday morning in history!
Now I am cruising down the sunny street feeling like a total legend.`,
  },
  {
    id: 'dialogue-en',
    label: '2-Char Comedy (EN)',
    aspect: '9:16',
    background: 'purple-neon-bedroom',
    script: `Student: Bro, why are you drying your gaming controller with a hairdryer at two in the morning?!
Coder: Relax! I spilled my coffee on it during the final boss fight and I am panicking!
Student: You realize water plus electricity equals disaster, right?
Coder: Wait... seriously? Why didn't my brain think of that before?!
Student: Haha, just unplug it and grab the playing cards instead!
Coder: Deal! loser buys pizza tomorrow.`,
  },
  {
    id: 'motivation-hi',
    label: 'Hindi Story / Short (HI)',
    aspect: '9:16',
    background: 'sunny-street',
    script: `क्या आपने कभी सोचा है कि सफल लोग हर दिन क्या अलग करते हैं? वे बड़े सपने देखने के साथ-साथ छोटे कदम रोज़ उठाते हैं।
जब हम सिर्फ सही समय का इंतज़ार करते हैं, तो समय हमारे हाथ से निकल जाता है। आज शुरू किया गया छोटा प्रयास कल बड़ी कामयाबी बनता है!
अपने लक्ष्य को साफ लिखें और हर सुबह उस पर काम करें। मुश्किलें आएंगी, लेकिन रुकना नहीं है।
याद रखें, निरंतरता ही सफलता की सबसे बड़ी कुंजी है। तो चलिए, आज से ही अपनी नई शुरुआत करते हैं!`,
  },
  {
    id: 'comedy-bho',
    label: 'Bhojpuri Comedy (BHO)',
    aspect: '9:16',
    background: 'cozy-cafe',
    script: `अरे भाई! का हाल बा? सुबह-सुबह ई कैफे में चाय पी के हम आपन फोन चेक करत रहनी ह!
अचानक बॉस के मैसेज आइल आ ओहमें पैसा के गड्डी के फोटो रहे! हम त हँसते-हँसते गिरिए गइनी!
पता चलल कि हमनी के सबसे बड़का क्लाइंट मिल गइल बा, अब सब लोग जश्न मनावत बाड़न!
याद रखीं, मेहनत करीं आ मुस्कुरात रहीं — आज से एकदम नया शुरुआत करीं!`,
  },
];

export function createDefaultProject(aspect = '16:9') {
  return {
    id: `proj_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    title: 'Untitled Cartoon Video',
    updatedAt: Date.now(),
    aspect, // '16:9' | '9:16'
    background: 'cozy-cafe',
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
