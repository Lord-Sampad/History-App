import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Artifact {
  objectID: number;
  title: string;
  primaryImageSmall: string;
  objectDate: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  wiki_references?: string[];
  action_chips?: string[];
  era_keyword?: string;
  artifact?: Artifact | null;
}

export interface ChatSession {
  id: string;
  title: string;
  timestamp: number;
  messages: ChatMessage[];
}

export interface ChatSettings {
  responseDepth: 'standard' | 'tldr' | 'eli5' | 'deep_dive';
  responseTone: 'neutral' | 'academic' | 'storyteller';
  fetchArtifacts: boolean;
}

interface ChatState {
  sessions: ChatSession[];
  currentSessionId: string | null;
  settings: ChatSettings;
  messages: ChatMessage[];
  isThinking: boolean;
  addMessage: (message: Omit<ChatMessage, 'id'>) => string;
  updateMessageArtifact: (id: string, artifact: Artifact) => void;
  setThinking: (thinking: boolean) => void;
  startNewSession: () => void;
  loadSession: (sessionId: string) => void;
  updateSettings: (newSettings: Partial<ChatSettings>) => void;
}

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      sessions: [],
      currentSessionId: null,
      settings: {
        responseDepth: 'standard',
        responseTone: 'neutral',
        fetchArtifacts: true,
      },
      messages: [],
      isThinking: false,
      
      addMessage: (message) => {
        const id = Date.now().toString() + Math.random().toString(36).substring(2, 9);
        const newMessage = { ...message, id };
        
        set((state) => {
          let updatedSessions = [...state.sessions];
          let currentSessionId = state.currentSessionId;
          
          if (!currentSessionId && message.role === 'user') {
            // Create a new session
            currentSessionId = Date.now().toString();
            updatedSessions.unshift({
              id: currentSessionId,
              title: message.content.substring(0, 40) + (message.content.length > 40 ? '...' : ''),
              timestamp: Date.now(),
              messages: [newMessage],
            });
          } else if (currentSessionId) {
            // Update existing session
            updatedSessions = updatedSessions.map(session => 
              session.id === currentSessionId 
                ? { ...session, messages: [...session.messages, newMessage] }
                : session
            );
          }
          
          return {
            messages: [...state.messages, newMessage],
            sessions: updatedSessions,
            currentSessionId,
          };
        });
        
        return id;
      },
      
      updateMessageArtifact: (messageId, artifact) => {
        set((state) => {
          const updatedMessages = state.messages.map((msg) => 
            msg.id === messageId ? { ...msg, artifact } : msg
          );
          
          let updatedSessions = [...state.sessions];
          if (state.currentSessionId) {
            updatedSessions = updatedSessions.map(session => 
              session.id === state.currentSessionId 
                ? { ...session, messages: updatedMessages }
                : session
            );
          }
          
          return {
            messages: updatedMessages,
            sessions: updatedSessions,
          };
        });
      },
      
      setThinking: (thinking) => set({ isThinking: thinking }),
      
      startNewSession: () => set({ messages: [], currentSessionId: null }),
      
      loadSession: (sessionId) => set((state) => {
        const session = state.sessions.find(s => s.id === sessionId);
        return session 
          ? { messages: session.messages, currentSessionId: sessionId }
          : state;
      }),
      
      updateSettings: (newSettings) => set((state) => ({
        settings: { ...state.settings, ...newSettings }
      })),
    }),
    {
      name: 'nocturne-chat-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ sessions: state.sessions, settings: state.settings }), 
    }
  )
);
