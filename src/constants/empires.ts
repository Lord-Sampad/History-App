export interface EmpireTheme {
  id: string;
  name: string;
  shortName: string;
  era: string;
  emblemIcon: string; // MaterialIcons glyph
  motto: string;
  greeting: string;
  description: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  surfaceContainerLow: string;
  gradient: [string, string];
  citizenTitle: string;
}

export const HISTORICAL_EMPIRES: EmpireTheme[] = [
  {
    id: 'roman',
    name: 'The Roman Empire',
    shortName: 'Rome',
    era: '27 BC – 476 AD',
    emblemIcon: 'workspace-premium',
    motto: 'Senatus Populusque Romanus',
    greeting: 'Salve, Civis Romanus! The eternal legions await.',
    description: 'Master of engineering, Roman law, and Mediterranean dominance.',
    primaryColor: '#e9c176', // Imperial Gold
    secondaryColor: '#6d1835', // Tyrian Purple
    accentColor: '#c5a059',
    surfaceContainerLow: '#181414',
    gradient: ['#2e0c19', '#141212'],
    citizenTitle: 'Roman Citizen • Tribune',
  },
  {
    id: 'ottoman',
    name: 'The Ottoman Empire',
    shortName: 'Ottoman',
    era: '1299 – 1922 AD',
    emblemIcon: 'nights-stay',
    motto: 'Devlet-i Aliyye-i Osmaniyye',
    greeting: 'Hosgeldiniz! The Sublime Porte welcomes your intellect.',
    description: 'Bridge between East and West, renowned for calligraphy and architecture.',
    primaryColor: '#f59e0b', // Ottoman Amber Gold
    secondaryColor: '#991b1b', // Imperial Crimson
    accentColor: '#059669', // Iznik Emerald
    surfaceContainerLow: '#191515',
    gradient: ['#2d1114', '#141212'],
    citizenTitle: 'Bey • Sublime Chronicler',
  },
  {
    id: 'maurya',
    name: 'The Maurya Empire',
    shortName: 'Maurya',
    era: '322 – 185 BC',
    emblemIcon: 'flare',
    motto: 'Dhamma Vijaya (Victory by Righteousness)',
    greeting: 'Namaste, Scholar of Pataliputra! May righteousness prevail.',
    description: 'Unification of South Asia under Ashoka the Great and universal moral edicts.',
    primaryColor: '#fb923c', // Saffron Radiant
    secondaryColor: '#b45309', // Sandalwood Bronze
    accentColor: '#38bdf8', // Ashoka Chakra Blue
    surfaceContainerLow: '#191612',
    gradient: ['#2d190c', '#151310'],
    citizenTitle: 'Dharmamahamatra • Scholar',
  },
  {
    id: 'egypt',
    name: 'Dynastic Egypt',
    shortName: 'Egypt',
    era: '3100 – 30 BC',
    emblemIcon: 'auto-awesome',
    motto: 'Ankh, Udja, Seneb (Life, Prosperity, Health)',
    greeting: 'Iiti em hotep! May the wisdom of Thoth guide your search.',
    description: 'Monuments that defied eternity, sacred hieroglyphic wisdom along the Nile.',
    primaryColor: '#facc15', // Pharaoh Sun Gold
    secondaryColor: '#1d4ed8', // Lapis Lazuli Deep
    accentColor: '#2dd4bf', // Nile Turquoise
    surfaceContainerLow: '#171611',
    gradient: ['#1c2035', '#141410'],
    citizenTitle: 'Scribe of the Two Lands',
  },
  {
    id: 'british',
    name: 'The British Empire',
    shortName: 'Britain',
    era: '1583 – 1997 AD',
    emblemIcon: 'explore',
    motto: 'Dieu et mon droit',
    greeting: 'Welcome, Navigator of History! Charts and logs are prepared.',
    description: 'Naval supremacy, Victorian industrial innovation, and global exploration.',
    primaryColor: '#38bdf8', // Admiralty Maritime Blue
    secondaryColor: '#be123c', // Victorian Scarlet
    accentColor: '#e2e8f0', // Sterling Silver
    surfaceContainerLow: '#13161a',
    gradient: ['#111c2e', '#101216'],
    citizenTitle: 'Fellow of the Royal Society',
  },
  {
    id: 'han',
    name: 'The Han Dynasty',
    shortName: 'Han',
    era: '202 BC – 220 AD',
    emblemIcon: 'local-fire-department',
    motto: 'Tian Ming (The Mandate of Heaven)',
    greeting: 'Wansui! May the ancient scrolls illuminate your path.',
    description: 'The Golden Age of Chinese civilization, silk roads, and Confucian academies.',
    primaryColor: '#ef4444', // Vermilion Silk
    secondaryColor: '#15803d', // Imperial Jade
    accentColor: '#fef08a', // Celestial Gold
    surfaceContainerLow: '#191313',
    gradient: ['#2d1010', '#141111'],
    citizenTitle: 'Imperial Grand Historian',
  },
];

export const DEFAULT_EMPIRE = HISTORICAL_EMPIRES[0]; // Roman Empire
