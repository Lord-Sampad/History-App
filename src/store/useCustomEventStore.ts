import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CustomHistoryEvent } from '../types/customEvent';
import {
  scheduleCustomEventNotification,
  cancelCustomEventNotification,
} from '../services/notificationService';

interface CustomEventState {
  events: CustomHistoryEvent[];
  addEvent: (eventData: Omit<CustomHistoryEvent, 'id' | 'createdAt'>) => Promise<CustomHistoryEvent>;
  deleteEvent: (id: string) => Promise<void>;
  updateEvent: (id: string, updates: Partial<CustomHistoryEvent>) => Promise<void>;
}

export const useCustomEventStore = create<CustomEventState>()(
  persist(
    (set, get) => ({
      events: [],

      addEvent: async (eventData) => {
        const id = `custom-evt-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

        // Schedule push notification for the specific event date on device notification bar
        const notificationId = await scheduleCustomEventNotification({
          id,
          title: eventData.title,
          year: eventData.year,
          month: eventData.month,
          day: eventData.day,
        });

        const newEvent: CustomHistoryEvent = {
          ...eventData,
          id,
          createdAt: Date.now(),
          notificationId,
        };

        set((state) => ({
          events: [newEvent, ...state.events],
        }));

        return newEvent;
      },

      deleteEvent: async (id) => {
        await cancelCustomEventNotification(id);
        set((state) => ({
          events: state.events.filter((e) => e.id !== id),
        }));
      },

      updateEvent: async (id, updates) => {
        const current = get().events.find((e) => e.id === id);
        if (current && (updates.month !== undefined || updates.day !== undefined || updates.title || updates.year)) {
          await cancelCustomEventNotification(id);
          const newNotifId = await scheduleCustomEventNotification({
            id,
            title: updates.title ?? current.title,
            year: updates.year ?? current.year,
            month: updates.month ?? current.month,
            day: updates.day ?? current.day,
          });
          updates.notificationId = newNotifId;
        }

        set((state) => ({
          events: state.events.map((e) => (e.id === id ? { ...e, ...updates } : e)),
        }));
      },
    }),
    {
      name: 'history-custom-events-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
