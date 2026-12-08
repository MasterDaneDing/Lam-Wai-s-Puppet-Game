export type ThemeId = 'cute' | 'horror' | 'normal';

export type HeadShapeId = 'sock-classic' | 'sock-long' | 'sock-boot';

export type PatternId = 'none' | 'spots' | 'stripes' | 'stitched';

export type EyeStyleId = 'spiral' | 'slit' | 'button' | 'x-stitch' | 'triangle';

export type MouthStyleId = 'zigzag' | 'smile' | 'idk';

export type AccessoryId =
  | 'fur'
  | 'ears'
  | 'piercings'
  | 'nose'
  | 'scars'
  | 'tentacles'
  | 'wings';

export type StageBackdropId =
  | 'curtains'
  | 'pastel-toybox'
  | 'haunted-attic'
  | 'felt-studio'
  | 'custom';

export type VoicePresetId = 'none' | 'cute' | 'horror' | 'normal';

export interface PuppetConfig {
  name: string;
  theme: ThemeId;
  headShape: HeadShapeId;
  pattern: PatternId;
  baseColor: string;
  accentColor: string;
  eyeStyle: EyeStyleId;
  movingEyes: boolean;
  mouthStyle: MouthStyleId;
  fourJawed: boolean;
  accessories: AccessoryId[];
}

export interface ColorSwatch {
  id: string;
  label: string;
  base: string;
  accent: string;
}

export interface ThemeDefinition {
  id: ThemeId;
  label: string;
  tagline: string;
  pageBg: string;
  panelBg: string;
  panelBorder: string;
  inkColor: string;
  mutedInk: string;
  accentBg: string;
  accentText: string;
  accentHex: string;
  stageSky: string;
  stageFloor: string;
  swatches: ColorSwatch[];
  defaultBackdrop: StageBackdropId;
}

export const THEME_CONFIGS: Record<ThemeId, ThemeDefinition> = {
  cute: {
    id: 'cute',
    label: 'Cute',
    tagline: 'Pastel plush & music-box charm',
    pageBg: '#FFF5F8',
    panelBg: '#FFFFFF',
    panelBorder: '#E5B8C9',
    inkColor: '#3D1E2E',
    mutedInk: '#7E5468',
    accentBg: '#DB2777',
    accentText: '#FFFFFF',
    accentHex: '#DB2777',
    stageSky: '#FCE7F3',
    stageFloor: '#FBCFE8',
    defaultBackdrop: 'pastel-toybox',
    swatches: [
      { id: 'blush', label: 'Strawberry Milk', base: '#F9A8D4', accent: '#BE185D' },
      { id: 'butter', label: 'Buttercream', base: '#FDE68A', accent: '#D97706' },
      { id: 'mint', label: 'Mint Macaron', base: '#A7F3D0', accent: '#047857' },
      { id: 'lavender', label: 'Lilac Puff', base: '#DDD6FE', accent: '#6D28D9' },
      { id: 'sky', label: 'Cloud Blue', base: '#BAE6FD', accent: '#0369A1' },
      { id: 'peach', label: 'Peach Sorbet', base: '#FDBA74', accent: '#C2410C' },
    ],
  },
  horror: {
    id: 'horror',
    label: 'Horror',
    tagline: 'Grungy stitches & midnight dread',
    pageBg: '#121013',
    panelBg: '#1E191E',
    panelBorder: '#47363F',
    inkColor: '#F2EAE4',
    mutedInk: '#A8999E',
    accentBg: '#DC2626',
    accentText: '#FFFFFF',
    accentHex: '#DC2626',
    stageSky: '#1B1418',
    stageFloor: '#2B1D22',
    defaultBackdrop: 'haunted-attic',
    swatches: [
      { id: 'crimson', label: 'Dried Crimson', base: '#7F1D1D', accent: '#FCA5A5' },
      { id: 'moss', label: 'Grave Moss', base: '#3F4E3A', accent: '#BEF264' },
      { id: 'bone', label: 'Aged Bone', base: '#C7BDA9', accent: '#451A03' },
      { id: 'abyss', label: 'Occult Plum', base: '#3B1D4A', accent: '#E879F9' },
      { id: 'charcoal', label: 'Soot Felt', base: '#37393E', accent: '#E11D48' },
      { id: 'bile', label: 'Murky Teal', base: '#1B4347', accent: '#5EEAD4' },
    ],
  },
  normal: {
    id: 'normal',
    label: 'Normal',
    tagline: 'Classic bright felt theater',
    pageBg: '#F4F6F9',
    panelBg: '#FFFFFF',
    panelBorder: '#CBD5E1',
    inkColor: '#0F172A',
    mutedInk: '#475569',
    accentBg: '#0F766E',
    accentText: '#FFFFFF',
    accentHex: '#0F766E',
    stageSky: '#E2E8F0',
    stageFloor: '#CBD5E1',
    defaultBackdrop: 'curtains',
    swatches: [
      { id: 'felt-green', label: 'Stage Green', base: '#22C55E', accent: '#14532D' },
      { id: 'cobalt', label: 'Cobalt Sock', base: '#3B82F6', accent: '#1E3A8A' },
      { id: 'marigold', label: 'Marigold', base: '#F59E0B', accent: '#78350F' },
      { id: 'cherry', label: 'Puppet Red', base: '#EF4444', accent: '#7F1D1D' },
      { id: 'tangerine', label: 'Tangerine', base: '#F97316', accent: '#7C2D12' },
      { id: 'slate', label: 'Heather Wool', base: '#94A3B8', accent: '#1E293B' },
    ],
  },
};

export const HEAD_SHAPES: { id: HeadShapeId; label: string }[] = [
  { id: 'sock-classic', label: 'Classic Curved' },
  { id: 'sock-long', label: 'Long Snout' },
  { id: 'sock-boot', label: 'Tall Sock' },
];

export const PATTERNS: { id: PatternId; label: string }[] = [
  { id: 'none', label: 'Plain' },
  { id: 'spots', label: 'Spots' },
  { id: 'stripes', label: 'Stripes' },
  { id: 'stitched', label: 'Stitched' },
];

export const EYE_STYLES: { id: EyeStyleId; label: string }[] = [
  { id: 'spiral', label: 'Spiral' },
  { id: 'slit', label: 'Slit' },
  { id: 'button', label: 'Button' },
  { id: 'x-stitch', label: 'X-Stitch' },
  { id: 'triangle', label: 'Triangle' },
];

export const MOUTH_STYLES: { id: MouthStyleId; label: string }[] = [
  { id: 'zigzag', label: 'Zigzag' },
  { id: 'smile', label: 'Smile' },
  { id: 'idk', label: 'IDK Smirk' },
];

export const ACCESSORIES: { id: AccessoryId; label: string }[] = [
  { id: 'fur', label: 'Fur' },
  { id: 'ears', label: 'Ears' },
  { id: 'piercings', label: 'Piercings' },
  { id: 'nose', label: 'Nose' },
  { id: 'scars', label: 'Scars' },
  { id: 'tentacles', label: 'Tentacles' },
  { id: 'wings', label: 'Wings' },
];

export const DEFAULT_PUPPET: PuppetConfig = {
  name: 'Socko',
  theme: 'normal',
  headShape: 'sock-classic',
  pattern: 'stripes',
  baseColor: THEME_CONFIGS.normal.swatches[0].base,
  accentColor: THEME_CONFIGS.normal.swatches[0].accent,
  eyeStyle: 'button',
  movingEyes: true,
  mouthStyle: 'smile',
  fourJawed: false,
  accessories: ['ears'],
};
