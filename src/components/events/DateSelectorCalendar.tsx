import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { typography } from '../../constants/typography';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

interface DateSelectorCalendarProps {
  selectedMonth: number; // 1 - 12
  selectedDay: number; // 1 - 31
  onSelectDate: (month: number, day: number) => void;
}

function getDaysInMonth(month: number): number {
  if (month === 2) return 29; // Support leap years
  if ([4, 6, 9, 11].includes(month)) return 30;
  return 31;
}

export const DateSelectorCalendar = React.memo(function DateSelectorCalendar({
  selectedMonth,
  selectedDay,
  onSelectDate,
}: DateSelectorCalendarProps) {
  const daysInMonth = getDaysInMonth(selectedMonth);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <View className="rounded-2xl bg-surface-container border border-outline/40 p-3.5 space-y-3">
      {/* Header Month Indicator */}
      <View className="flex-row items-center justify-between pb-2 border-b border-outline/30">
        <Text className="text-xs uppercase tracking-widest text-primary font-bold" style={typography.semiBold}>
          Calendar Date Selector
        </Text>
        <View className="px-2.5 py-0.5 rounded-full bg-primary/20 border border-primary/40">
          <Text className="text-[11px] font-bold text-primary">
            {MONTH_NAMES[selectedMonth - 1]} {selectedDay}
          </Text>
        </View>
      </View>

      {/* Month Selector Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 6, paddingVertical: 2 }}
      >
        {MONTH_SHORT.map((m, idx) => {
          const mNum = idx + 1;
          const isActive = selectedMonth === mNum;
          return (
            <TouchableOpacity
              key={m}
              onPress={() => {
                const maxDay = getDaysInMonth(mNum);
                const safeDay = Math.min(selectedDay, maxDay);
                onSelectDate(mNum, safeDay);
              }}
              activeOpacity={0.8}
              className={`px-3 py-1.5 rounded-xl border ${
                isActive
                  ? 'bg-primary border-primary shadow-sm'
                  : 'bg-surface-container-high border-outline/30'
              }`}
            >
              <Text
                className={`text-xs font-semibold ${
                  isActive ? 'text-on-primary font-bold' : 'text-on-surface-variant'
                }`}
              >
                {m}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Days Grid */}
      <View className="flex-row flex-wrap gap-1.5 justify-center pt-1">
        {days.map((d) => {
          const isSelected = selectedDay === d;
          return (
            <TouchableOpacity
              key={d}
              onPress={() => onSelectDate(selectedMonth, d)}
              activeOpacity={0.75}
              className={`w-8 h-8 rounded-lg items-center justify-center border ${
                isSelected
                  ? 'bg-primary border-primary shadow-md'
                  : 'bg-surface-container-high border-outline/30'
              }`}
            >
              <Text
                className={`text-xs ${
                  isSelected ? 'text-on-primary font-bold' : 'text-on-surface'
                }`}
                style={typography.medium}
              >
                {d}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
});
