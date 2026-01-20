import { create } from 'zustand';

interface UserPreference {
  key: string;
  value: string;
}

interface UserState {
  name: string | null;
  lastInteraction: Date | null;
  preferences: UserPreference[];
  conversationHistory: Array<{ type: 'user' | 'ai'; content: string }>;
  setName: (name: string) => void;
  addPreference: (key: string, value: string) => void;
  addToHistory: (type: 'user' | 'ai', content: string) => void;
  clearHistory: () => void;
}

export const useUserStore = create<UserState>()((set) => ({
  name: null,
  lastInteraction: null,
  preferences: [],
  conversationHistory: [],
  setName: (name) => set({ name }),
  addPreference: (key, value) =>
    set((state) => ({
      preferences: [...state.preferences.filter((p) => p.key !== key), { key, value }],
    })),
  addToHistory: (type, content) =>
    set((state) => ({
      conversationHistory: [...state.conversationHistory, { type, content }],
      lastInteraction: new Date(),
    })),
  clearHistory: () => set({ conversationHistory: [] }),
}));