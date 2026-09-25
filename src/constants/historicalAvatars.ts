import { MaterialIcons } from '@expo/vector-icons';

export interface HistoricalAvatar {
  id: string;
  name: string;
  archetype: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  color: string;
  bgGradient: [string, string];
  quote: string;
  era: string;
}

export const HISTORICAL_AVATARS: HistoricalAvatar[] = [
  {
    id: 'roman_laurel',
    name: 'Julius Caesar',
    archetype: 'The Statesman',
    icon: 'workspace-premium',
    color: '#e9c176',
    bgGradient: ['#4a0e2e', '#230716'],
    quote: 'Veni, vidi, vici.',
    era: 'Classical Antiquity',
  },
  {
    id: 'spartan_helmet',
    name: 'Leonidas',
    archetype: 'The Defender',
    icon: 'shield',
    color: '#f87171',
    bgGradient: ['#4c0519', '#1f040a'],
    quote: 'Molon labe (Come and take them).',
    era: 'Archaic Greece',
  },
  {
    id: 'egyptian_ankh',
    name: 'Cleopatra',
    archetype: 'The Pharaoh',
    icon: 'auto-awesome',
    color: '#facc15',
    bgGradient: ['#1e3a8a', '#0f172a'],
    quote: 'I will not be triumphed over.',
    era: 'Ptolemaic Egypt',
  },
  {
    id: 'samurai_kabuto',
    name: 'Miyamoto Musashi',
    archetype: 'The Swordmaster',
    icon: 'sports-martial-arts',
    color: '#38bdf8',
    bgGradient: ['#0f172a', '#020617'],
    quote: 'Truth is not what you want it to be; it is what it is.',
    era: 'Feudal Japan',
  },
  {
    id: 'renaissance_quill',
    name: 'Leonardo da Vinci',
    archetype: 'The Polymath',
    icon: 'history-edu',
    color: '#a78bfa',
    bgGradient: ['#312e81', '#1e1b4b'],
    quote: 'Simplicity is the ultimate sophistication.',
    era: 'High Renaissance',
  },
  {
    id: 'byzantine_crown',
    name: 'Justinian I',
    archetype: 'The Lawgiver',
    icon: 'military-tech',
    color: '#fbbf24',
    bgGradient: ['#3b0764', '#1e053a'],
    quote: 'Justice is the constant and perpetual will to render everyone his due.',
    era: 'Byzantine Empire',
  },
  {
    id: 'persian_lion',
    name: 'Cyrus the Great',
    archetype: 'The Liberator',
    icon: 'flare',
    color: '#fb923c',
    bgGradient: ['#431407', '#1c0702'],
    quote: 'Diversity in counsel, unity in command.',
    era: 'Achaemenid Empire',
  },
  {
    id: 'cartographer_astrolabe',
    name: 'Al-Idrisi',
    archetype: 'The Cartographer',
    icon: 'explore',
    color: '#34d399',
    bgGradient: ['#064e3b', '#022c22'],
    quote: 'The world is round like a sphere.',
    era: 'Islamic Golden Age',
  },
];

export const DEFAULT_AVATAR = HISTORICAL_AVATARS[0];
