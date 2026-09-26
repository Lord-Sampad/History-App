import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type BlockType =
  | 'cover'
  | 'heading'
  | 'sub-heading'
  | 'divider'
  | 'image'
  | 'card'
  | 'year-slot'
  | 'wiki-link'
  | 'paragraph'
  | 'quote'
  | 'stat-strip'
  | 'artifact-carousel'
  | 'callout'
  | 'dramatis-personae';

export interface BoardBlock {
  id: string;
  type: BlockType;
  content: Record<string, any>;
}

export interface PresentationBoard {
  id: string;
  title: string;
  coverImage: string | null;
  curatorialBadge?: string;
  subtitle?: string;
  durationBadge?: string;
  impactBadge?: string;
  isCompleted: boolean;
  createdAt: number;
  updatedAt: number;
  blocks: BoardBlock[];
}

interface BoardStoreState {
  boards: Record<string, PresentationBoard>;
  activeBoardId: string | null;
  currentBoard: PresentationBoard;

  // Actions
  createNewBoard: (initialTitle?: string) => string;
  loadBoard: (id: string) => void;
  deleteBoard: (id: string) => void;
  saveCurrentBoard: () => void;

  setTitle: (title: string) => void;
  setCoverImage: (uri: string | null) => void;
  setCuratorialBadge: (badge: string) => void;
  setSubtitle: (subtitle: string) => void;
  setDurationBadge: (badge: string) => void;
  setImpactBadge: (badge: string) => void;

  addBlock: (type: BlockType, initialContent?: Record<string, any>) => void;
  removeBlock: (id: string) => void;
  updateBlock: (id: string, content: Record<string, any>) => void;
  moveBlock: (id: string, direction: 'up' | 'down') => void;

  lockPresentation: () => void;
  unlockPresentation: () => void;
  togglePresentationMode: () => void;
}

const createEmptyBoard = (id?: string, title?: string): PresentationBoard => ({
  id: id || `board-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
  title: title || 'Untitled Presentation',
  coverImage: null,
  isCompleted: false,
  createdAt: Date.now(),
  updatedAt: Date.now(),
  blocks: [],
});

export const useBoardStore = create<BoardStoreState>()(
  persist(
    (set, get) => ({
      boards: {},
      activeBoardId: null,
      currentBoard: createEmptyBoard('board-default', 'Untitled Presentation'),

      createNewBoard: (initialTitle?: string) => {
        const newBoard = createEmptyBoard(undefined, initialTitle);
        set((state) => ({
          boards: {
            ...state.boards,
            [newBoard.id]: newBoard,
          },
          activeBoardId: newBoard.id,
          currentBoard: newBoard,
        }));
        return newBoard.id;
      },

      loadBoard: (id: string) => {
        const state = get();
        const existing = state.boards[id];
        if (existing) {
          set({
            activeBoardId: id,
            currentBoard: { ...existing },
          });
        } else {
          const fresh = createEmptyBoard(id);
          set((s) => ({
            boards: { ...s.boards, [id]: fresh },
            activeBoardId: id,
            currentBoard: fresh,
          }));
        }
      },

      deleteBoard: (id: string) => {
        set((state) => {
          const updated = { ...state.boards };
          delete updated[id];
          const nextActiveId = state.activeBoardId === id ? null : state.activeBoardId;
          const nextCurrent =
            state.activeBoardId === id
              ? Object.values(updated)[0] || createEmptyBoard()
              : state.currentBoard;

          return {
            boards: updated,
            activeBoardId: nextActiveId,
            currentBoard: nextCurrent,
          };
        });
      },

      saveCurrentBoard: () => {
        const { currentBoard } = get();
        const updatedBoard: PresentationBoard = {
          ...currentBoard,
          updatedAt: Date.now(),
        };

        set((state) => ({
          currentBoard: updatedBoard,
          boards: {
            ...state.boards,
            [updatedBoard.id]: updatedBoard,
          },
        }));
      },

      setTitle: (title: string) => {
        set((state) => {
          const updated = {
            ...state.currentBoard,
            title,
            updatedAt: Date.now(),
          };
          return {
            currentBoard: updated,
            boards: { ...state.boards, [updated.id]: updated },
          };
        });
      },

      setCoverImage: (uri: string | null) => {
        set((state) => {
          const updated = {
            ...state.currentBoard,
            coverImage: uri,
            updatedAt: Date.now(),
          };
          return {
            currentBoard: updated,
            boards: { ...state.boards, [updated.id]: updated },
          };
        });
      },

      setCuratorialBadge: (badge: string) => {
        set((state) => {
          const updated = {
            ...state.currentBoard,
            curatorialBadge: badge,
            updatedAt: Date.now(),
          };
          return {
            currentBoard: updated,
            boards: { ...state.boards, [updated.id]: updated },
          };
        });
      },

      setSubtitle: (subtitle: string) => {
        set((state) => {
          const updated = {
            ...state.currentBoard,
            subtitle,
            updatedAt: Date.now(),
          };
          return {
            currentBoard: updated,
            boards: { ...state.boards, [updated.id]: updated },
          };
        });
      },

      setDurationBadge: (badge: string) => {
        set((state) => {
          const updated = {
            ...state.currentBoard,
            durationBadge: badge,
            updatedAt: Date.now(),
          };
          return {
            currentBoard: updated,
            boards: { ...state.boards, [updated.id]: updated },
          };
        });
      },

      setImpactBadge: (badge: string) => {
        set((state) => {
          const updated = {
            ...state.currentBoard,
            impactBadge: badge,
            updatedAt: Date.now(),
          };
          return {
            currentBoard: updated,
            boards: { ...state.boards, [updated.id]: updated },
          };
        });
      },

      addBlock: (type: BlockType, initialContent: Record<string, any> = {}) => {
        set((state) => {
          const newBlock: BoardBlock = {
            id: `blk-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            type,
            content: { ...initialContent },
          };
          const updatedBlocks = [...state.currentBoard.blocks, newBlock];
          const updated = {
            ...state.currentBoard,
            blocks: updatedBlocks,
            updatedAt: Date.now(),
          };
          return {
            currentBoard: updated,
            boards: { ...state.boards, [updated.id]: updated },
          };
        });
      },

      removeBlock: (id: string) => {
        set((state) => {
          const updatedBlocks = state.currentBoard.blocks.filter((b) => b.id !== id);
          const updated = {
            ...state.currentBoard,
            blocks: updatedBlocks,
            updatedAt: Date.now(),
          };
          return {
            currentBoard: updated,
            boards: { ...state.boards, [updated.id]: updated },
          };
        });
      },

      updateBlock: (id: string, content: Record<string, any>) => {
        set((state) => {
          const updatedBlocks = state.currentBoard.blocks.map((b) =>
            b.id === id ? { ...b, content: { ...b.content, ...content } } : b
          );
          const updated = {
            ...state.currentBoard,
            blocks: updatedBlocks,
            updatedAt: Date.now(),
          };
          return {
            currentBoard: updated,
            boards: { ...state.boards, [updated.id]: updated },
          };
        });
      },

      moveBlock: (id: string, direction: 'up' | 'down') => {
        set((state) => {
          const blocks = [...state.currentBoard.blocks];
          const index = blocks.findIndex((b) => b.id === id);
          if (index < 0) return state;

          const targetIndex = direction === 'up' ? index - 1 : index + 1;
          if (targetIndex < 0 || targetIndex >= blocks.length) return state;

          const temp = blocks[index];
          blocks[index] = blocks[targetIndex];
          blocks[targetIndex] = temp;

          const updated = {
            ...state.currentBoard,
            blocks,
            updatedAt: Date.now(),
          };
          return {
            currentBoard: updated,
            boards: { ...state.boards, [updated.id]: updated },
          };
        });
      },

      lockPresentation: () => {
        set((state) => {
          const updated = {
            ...state.currentBoard,
            isCompleted: true,
            updatedAt: Date.now(),
          };
          return {
            currentBoard: updated,
            boards: { ...state.boards, [updated.id]: updated },
          };
        });
      },

      unlockPresentation: () => {
        set((state) => {
          const updated = {
            ...state.currentBoard,
            isCompleted: false,
            updatedAt: Date.now(),
          };
          return {
            currentBoard: updated,
            boards: { ...state.boards, [updated.id]: updated },
          };
        });
      },

      togglePresentationMode: () => {
        const { currentBoard } = get();
        if (currentBoard.isCompleted) {
          get().unlockPresentation();
        } else {
          get().lockPresentation();
        }
      },
    }),
    {
      name: 'history-boards-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        boards: state.boards,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.boards) {
          const clean = { ...state.boards };
          let changed = false;
          if (clean['board-ides-of-march']) {
            delete clean['board-ides-of-march'];
            changed = true;
          }
          if (clean['board-default']) {
            delete clean['board-default'];
            changed = true;
          }
          if (changed) {
            state.boards = clean;
            if (
              state.currentBoard?.id === 'board-ides-of-march' ||
              state.currentBoard?.id === 'board-default'
            ) {
              state.currentBoard = Object.values(clean)[0] || createEmptyBoard();
            }
          }
        }
      },
    }
  )
);
