export interface FontColorOption {
  id: string;
  name: string;
  color: string;
  variantColor: string;
  previewColor: string;
  description: string;
}

export const FONT_COLOR_OPTIONS: FontColorOption[] = [
  {
    id: 'default',
    name: 'Theme Adaptive',
    color: 'var(--color-on-surface)',
    variantColor: 'var(--color-on-surface-variant)',
    previewColor: '#e5e7eb',
    description: 'Dynamic contrast adapting to dark, parchment, or light mode',
  },
  {
    id: 'gold',
    name: 'Imperial Gold',
    color: '#fccf7c',
    variantColor: '#d4af37',
    previewColor: '#fccf7c',
    description: 'Luminous gold script inspired by Byzantine mosaics',
  },
  {
    id: 'amber',
    name: 'Pharaoh Sun Gold',
    color: '#facc15',
    variantColor: '#ca8a04',
    previewColor: '#facc15',
    description: 'Radiant golden amber from the Nile Valley',
  },
  {
    id: 'ivory',
    name: 'Marble Ivory',
    color: '#ffffff',
    variantColor: '#d1d5db',
    previewColor: '#ffffff',
    description: 'Clean classical Roman marble epigraphy',
  },
  {
    id: 'sepia',
    name: 'Ancient Papyrus',
    color: '#e8dcce',
    variantColor: '#bfae9b',
    previewColor: '#e8dcce',
    description: 'Warm antique tone for natural historical reading',
  },
  {
    id: 'crimson',
    name: 'Roman Scarlet',
    color: '#fca5a5',
    variantColor: '#ef4444',
    previewColor: '#fca5a5',
    description: 'Imperial legion vermilion tint',
  },
  {
    id: 'cyan',
    name: 'Maritime Azure',
    color: '#7dd3fc',
    variantColor: '#38bdf8',
    previewColor: '#7dd3fc',
    description: 'Admiralty naval ocean clarity',
  },
  {
    id: 'emerald',
    name: 'Ottoman Jade',
    color: '#86efac',
    variantColor: '#22c55e',
    previewColor: '#86efac',
    description: 'Iznik palace emerald radiance',
  },
];
