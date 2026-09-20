import { create } from 'zustand';

interface UIState {
  selectedTextForAI: string | null;
  setSelectedTextForAI: (text: string | null) => void;
}

export const useUIStore = create<UIState>((set) => ({
  selectedTextForAI: null,
  setSelectedTextForAI: (text) => set({ selectedTextForAI: text }),
}));
