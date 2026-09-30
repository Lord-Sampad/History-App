import React, { useState, useMemo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useCustomEventStore } from '../../store/useCustomEventStore';
import { CustomEventCard } from './CustomEventCard';
import { CreateCustomEventModal } from './CreateCustomEventModal';
import { typography } from '../../constants/typography';
import { useTheme } from '../../context/ThemeContext';

interface CustomEventsHeaderSectionProps {
  currentMonth: number;
  currentDay: number;
}

export const CustomEventsHeaderSection = React.memo(function CustomEventsHeaderSection({
  currentMonth,
  currentDay,
}: CustomEventsHeaderSectionProps) {
  const { colors } = useTheme();
  const events = useCustomEventStore((s) => s.events);
  const deleteEvent = useCustomEventStore((s) => s.deleteEvent);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showAllDates, setShowAllDates] = useState(false);

  // Events that match the currently selected date
  const dateEvents = useMemo(() => {
    return events.filter((e) => e.month === currentMonth && e.day === currentDay);
  }, [events, currentMonth, currentDay]);

  const displayedEvents = showAllDates ? events : dateEvents;

  return (
    <View className="mb-6">
      {/* Section Header & Create Button */}
      <View className="flex-row items-center justify-between mb-3 px-1">
        <View className="flex-row items-center gap-1.5">
          <MaterialIcons name="bookmarks" size={18} color={colors.primary} />
          <Text
            className="text-xs uppercase tracking-widest text-primary font-bold"
            style={typography.semiBold}
          >
            My Custom Anniversaries {displayedEvents.length > 0 ? `(${displayedEvents.length})` : ''}
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => setIsModalOpen(true)}
          activeOpacity={0.8}
          className="flex-row items-center gap-1 px-2.5 py-1 rounded-lg bg-primary/20 border border-primary/40"
        >
          <MaterialIcons name="add" size={15} color={colors.primary} />
          <Text className="text-xs font-bold text-primary">New Event</Text>
        </TouchableOpacity>
      </View>

      {/* Filter Toggle if user has events on other dates */}
      {events.length > 0 && events.length !== dateEvents.length && (
        <View className="flex-row justify-end mb-3">
          <TouchableOpacity
            onPress={() => setShowAllDates((prev) => !prev)}
            className="px-2.5 py-1 rounded-full bg-surface-container-high border border-outline/30 flex-row items-center gap-1"
          >
            <MaterialIcons
              name={showAllDates ? 'filter-list' : 'visibility'}
              size={13}
              color={colors.primary}
            />
            <Text className="text-[11px] font-semibold text-primary">
              {showAllDates ? `Show Only This Date (${dateEvents.length})` : `Show All My Anniversaries (${events.length})`}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Render Custom Event Cards at Top */}
      {displayedEvents.length > 0 ? (
        <View>
          {displayedEvents.map((evt) => (
            <CustomEventCard
              key={evt.id}
              event={evt}
              onDelete={deleteEvent}
            />
          ))}
        </View>
      ) : (
        <TouchableOpacity
          onPress={() => setIsModalOpen(true)}
          activeOpacity={0.85}
          className="p-4 rounded-2xl border border-dashed border-primary/40 bg-surface-container-low flex-row items-center justify-between shadow-sm"
        >
          <View className="flex-row items-center gap-3 flex-1 pr-2">
            <View className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/30 items-center justify-center">
              <MaterialIcons name="add-photo-alternate" size={20} color={colors.primary} />
            </View>
            <View className="flex-1">
              <Text className="text-xs font-bold text-on-surface" style={typography.serif}>
                Add Custom "On This Day" Card
              </Text>
              <Text className="text-[11px] text-on-surface-variant mt-0.5">
                Include gallery cover, calendar date, year, and scheduled notification.
              </Text>
            </View>
          </View>
          <View className="px-2.5 py-1 rounded-lg bg-primary">
            <Text className="text-xs font-bold text-on-primary uppercase tracking-wider">Create</Text>
          </View>
        </TouchableOpacity>
      )}

      {/* Create Custom Event Modal */}
      <CreateCustomEventModal
        visible={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialMonth={currentMonth}
        initialDay={currentDay}
      />
    </View>
  );
});
