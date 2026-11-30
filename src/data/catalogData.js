export const DEFAULT_JERSEY_GLB_URL = '/models/torso-3d-blueprint.glb';

export const SITE_META = {
  brandName: 'JERSEYON',
  tagline: 'Your Team. Your Design. Your Jersey.',
  whatsappDisplay: 'Configure WhatsApp Business Number (Phase 5)',
  whatsappNumberEnv: import.meta.env.VITE_WHATSAPP_NUMBER || '',
  supportEmail: 'studio@jerseyon.example',
  location: 'Across India',
};

export const JERSEY_SWATCHES = [
  { id: 'black', label: 'Obsidian Black', hex: '#111111' },
  { id: 'white', label: 'Match White', hex: '#FFFFFF' },
  { id: 'royal', label: 'Royal Blue', hex: '#1D4ED8' },
  { id: 'maroon', label: 'Club Maroon', hex: '#7F1D1D' },
  { id: 'red', label: 'Signal Red', hex: '#DC2626' },
  { id: 'emerald', label: 'Turf Emerald', hex: '#059669' },
  { id: 'gold', label: 'Solar Gold', hex: '#EAB308' },
  { id: 'violet', label: 'Electric Violet', hex: '#7C3AED' },
];

export const PATTERN_PRESETS = [
  { id: 'solid', label: 'Clean Match' },
  { id: 'diagonal-sash', label: 'Velocity Slash' },
  { id: 'vertical-stripes', label: 'Club Stripes' },
  { id: 'chevron-band', label: 'Apex Chevron' },
  { id: 'half-split', label: 'Pro Split' },
  { id: 'geometric-shards', label: 'Kinetic Shards' },
  { id: 'hoops', label: 'Classic Hoops' },
  { id: 'camo-grid', label: 'Stealth Mesh' },
];

export const COLLAR_VARIANTS = [
  { id: 'crew', label: 'Crew Neck' },
  { id: 'v-neck', label: 'V-Neck' },
  { id: 'polo', label: 'Polo Collar' },
];

export const SLEEVE_VARIANTS = [
  { id: 'short-sleeve', label: 'Short Sleeve' },
  { id: 'long-sleeve', label: 'Long Sleeve' },
];

export const CATALOG_ARCHETYPES = [
  {
    id: 'proflex-v1',
    slug: 'proflex-jersey',
    name: 'ProFlex Jersey',
    category: 'Football',
    cut: 'Athletic Tapered Fit',
    collar: 'V-Neck',
    sleeves: 'Short Sleeve',
    fabricWeight: '155 GSM Interlock Micro-Mesh',
    minOrder: 'Custom Quote',
    model_glb_url: DEFAULT_JERSEY_GLB_URL,
    description:
      'Engineered for performance. Designed for you. The ProFlex Jersey blends comfort with style, making it ideal for both the pitch and street.',
    presetConfig: {
      body: '#111111',
      sleeves: '#111111',
      collar: '#7C3AED',
      cuffs: '#7C3AED',
      patternId: 'diagonal-sash',
      patternColor: '#7C3AED',
      playerName: 'PROFLEX',
      playerNumber: '10',
    },
    highlights: ['Breathable Fabric', 'Lightweight', 'Sweat-Wicking'],
  },
  {
    id: 'velocity-v1',
    slug: 'velocity-jersey',
    name: 'Velocity Jersey',
    category: 'Cricket',
    cut: 'Active Stadium Fit',
    collar: 'V-Neck',
    sleeves: 'Short Sleeve',
    fabricWeight: '160 GSM Aero Dry-Fit',
    minOrder: 'Custom Quote',
    model_glb_url: DEFAULT_JERSEY_GLB_URL,
    description:
      'Built for high-tempo matchdays with full-panel breathability and bold diagonal contrast graphics.',
    presetConfig: {
      body: '#1D4ED8',
      sleeves: '#1D4ED8',
      collar: '#FFFFFF',
      cuffs: '#FFFFFF',
      patternId: 'kinetic-shards',
      patternColor: '#111111',
      playerName: 'VELOCITY',
      playerNumber: '07',
    },
    highlights: ['Breathable Fabric', 'Lightweight', 'Sweat-Wicking'],
  },
  {
    id: 'apex-v1',
    slug: 'apex-jersey',
    name: 'Apex Jersey',
    category: 'Teamwear',
    cut: 'Pro Match Cut',
    collar: 'Crew Neck',
    sleeves: 'Short Sleeve',
    fabricWeight: '150 GSM Cool-Mesh',
    minOrder: 'Custom Quote',
    model_glb_url: DEFAULT_JERSEY_GLB_URL,
    description:
      'Crisp white canvas framed with gold architectural sash lines for clubs seeking understated authority.',
    presetConfig: {
      body: '#FFFFFF',
      sleeves: '#E5E7EB',
      collar: '#EAB308',
      cuffs: '#EAB308',
      patternId: 'diagonal-sash',
      patternColor: '#EAB308',
      playerName: 'APEX',
      playerNumber: '24',
    },
    highlights: ['Breathable Fabric', 'Lightweight', 'Sweat-Wicking'],
  },
  {
    id: 'rogue-v1',
    slug: 'rogue-jersey',
    name: 'Rogue Jersey',
    category: 'Basketball',
    cut: 'Structured Match Cut',
    collar: 'Polo Collar',
    sleeves: 'Long Sleeve',
    fabricWeight: '165 GSM Pin-Dot Poly',
    minOrder: 'Custom Quote',
    model_glb_url: DEFAULT_JERSEY_GLB_URL,
    description:
      'Bold crimson and black graphic geometry designed to stand out under stadium lights.',
    presetConfig: {
      body: '#111111',
      sleeves: '#DC2626',
      collar: '#DC2626',
      cuffs: '#111111',
      patternId: 'geometric-shards',
      patternColor: '#DC2626',
      playerName: 'ROGUE',
      playerNumber: '99',
    },
    highlights: ['Breathable Fabric', 'Lightweight', 'Sweat-Wicking'],
  },
];

export const SCROLL_STORY_CHAPTERS = [
  {
    step: '01',
    tag: 'DESIGN',
    title: 'Sharp Athletic Patterns',
    description:
      'Choose from dynamic slashes, classic club stripes, chevrons, and kinetic shards mapped cleanly across your kit.',
    cameraTarget: { rotY: -0.35, rotX: 0.06, zoom: 1.0, posX: 0 },
    kitPreview: {
      body: '#111111',
      sleeves: '#111111',
      collar: '#FFFFFF',
      cuffs: '#FFFFFF',
      patternId: 'diagonal-sash',
      patternColor: '#FFFFFF',
      number: '10',
      name: 'JERSEYON',
    },
  },
  {
    step: '02',
    tag: 'COLOR',
    title: 'Custom Team Colorways',
    description:
      'Dial in primary body tones, sleeve panels, collars, and pattern highlights with calibrated team swatches.',
    cameraTarget: { rotY: 0.85, rotX: 0.12, zoom: 1.12, posX: -0.1 },
    kitPreview: {
      body: '#1D4ED8',
      sleeves: '#111111',
      collar: '#FFFFFF',
      cuffs: '#FFFFFF',
      patternId: 'geometric-shards',
      patternColor: '#111111',
      number: '07',
      name: 'VELOCITY',
    },
  },
  {
    step: '03',
    tag: 'CREST & COLLAR',
    title: 'Collar Styles & Club Crests',
    description:
      'Switch between Crew Neck, V-Neck, and Polo silhouettes while placing your uploaded team crest on the chest.',
    cameraTarget: { rotY: -0.15, rotX: -0.04, zoom: 1.14, posX: 0.08 },
    kitPreview: {
      body: '#FFFFFF',
      sleeves: '#111111',
      collar: '#EAB308',
      cuffs: '#EAB308',
      patternId: 'chevron-band',
      patternColor: '#EAB308',
      number: '24',
      name: 'APEX',
    },
  },
  {
    step: '04',
    tag: 'SQUAD DETAILS',
    title: 'Player Names, Numbers & Sizes',
    description:
      'Preview back player names and squad numbers, save your design, and submit exact sizes for production.',
    cameraTarget: { rotY: Math.PI - 0.22, rotX: 0.08, zoom: 1.05, posX: 0 },
    kitPreview: {
      body: '#111111',
      sleeves: '#DC2626',
      collar: '#DC2626',
      cuffs: '#FFFFFF',
      patternId: 'vertical-stripes',
      patternColor: '#DC2626',
      number: '99',
      name: 'CAPTAIN',
    },
  },
];
