import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Image } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { typography } from '../../constants/typography';
import { HISTORICAL_EMPIRES, EmpireTheme } from '../../constants/empires';
import { HISTORICAL_FLAGS, HistoricalFlagOption } from '../../constants/flags';
import { FONT_COLOR_OPTIONS, FontColorOption } from '../../constants/fontColors';
import { useAuthStore } from '../../store/useAuthStore';

export function EmpireSelectorSection() {
  const {
    favoriteEmpire,
    setEmpire,
    fontColorPreference,
    setFontColorPreference,
    backgroundFlag,
    setBackgroundFlag,
  } = useAuthStore();

  const [isFontDropdownOpen, setIsFontDropdownOpen] = useState(false);

  const activeFontColor =
    FONT_COLOR_OPTIONS.find((f) => f.id === fontColorPreference) || FONT_COLOR_OPTIONS[0];

  return (
    <View className="space-y-4">
      {/* 1. Section Header & Empire Cards */}
      <View className="space-y-2.5">
        <View className="flex-row justify-between items-baseline px-1">
          <View className="flex-row items-center gap-2">
            <MaterialIcons name="flag" size={18} color={favoriteEmpire.primaryColor} />
            <Text className="text-lg text-on-surface" style={typography.serif}>
              Allegiance & Empire Theme
            </Text>
          </View>
          <Text className="text-xs text-primary font-medium">
            {favoriteEmpire.shortName} Active
          </Text>
        </View>

        <Text className="text-xs text-on-surface-variant px-1 -mt-1 leading-relaxed">
          Select your allegiance. Your choice shifts the application's atmosphere, insignia tokens, and future welcome greetings.
        </Text>

        {/* Empire Cards Carousel / Scroll */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 4, gap: 12, paddingVertical: 4 }}
        >
          {HISTORICAL_EMPIRES.map((empire: EmpireTheme) => {
            const isSelected = favoriteEmpire.id === empire.id;

            return (
              <TouchableOpacity
                key={empire.id}
                onPress={() => setEmpire(empire.id)}
                activeOpacity={0.85}
                className={`w-64 rounded-2xl p-4 border overflow-hidden relative shadow-lg ${
                  isSelected ? 'border-2 bg-surface-container-high' : 'border-outline bg-surface-container'
                }`}
                style={{
                  borderColor: isSelected ? empire.primaryColor : 'var(--color-outline)',
                }}
              >
                {/* Background Accent Gradient */}
                <LinearGradient
                  colors={empire.gradient}
                  className="absolute inset-0 opacity-30 pointer-events-none"
                />

                {/* Card Header */}
                <View className="flex-row items-center justify-between mb-2">
                  <View className="flex-row items-center gap-2">
                    <View
                      className="w-9 h-9 rounded-xl items-center justify-center border"
                      style={{
                        borderColor: empire.primaryColor,
                        backgroundColor: 'rgba(0,0,0,0.3)',
                      }}
                    >
                      <MaterialIcons
                        name={((empire.emblemIcon || 'flag').replace(/_/g, '-') as any)}
                        size={20}
                        color={empire.primaryColor}
                      />
                    </View>
                    <View>
                      <Text className="text-on-surface text-sm font-semibold" numberOfLines={1}>
                        {empire.name}
                      </Text>
                      <Text className="text-[10px] text-on-surface-variant">
                        {empire.era}
                      </Text>
                    </View>
                  </View>

                  {isSelected && (
                    <View
                      className="w-5 h-5 rounded-full items-center justify-center"
                      style={{ backgroundColor: empire.primaryColor }}
                    >
                      <MaterialIcons name="check" size={13} color="var(--color-on-primary)" />
                    </View>
                  )}
                </View>

                {/* Motto */}
                <Text
                  className="text-[11px] italic my-1"
                  style={[{ color: empire.primaryColor }, typography.serif]}
                  numberOfLines={1}
                >
                  "{empire.motto}"
                </Text>

                {/* Description */}
                <Text className="text-[11px] text-on-surface-variant leading-relaxed mb-3" numberOfLines={2}>
                  {empire.description}
                </Text>

                {/* Palette Color Indicators */}
                <View className="flex-row items-center justify-between pt-2 border-t border-outline">
                  <View className="flex-row items-center gap-1.5">
                    <View
                      className="w-4 h-4 rounded-full border border-black/20"
                      style={{ backgroundColor: empire.primaryColor }}
                    />
                    <View
                      className="w-4 h-4 rounded-full border border-black/20"
                      style={{ backgroundColor: empire.secondaryColor }}
                    />
                    <View
                      className="w-4 h-4 rounded-full border border-black/20"
                      style={{ backgroundColor: empire.accentColor }}
                    />
                  </View>

                  <Text className="text-[10px] text-on-surface-variant font-medium">
                    {empire.citizenTitle.split('•')[0].trim()}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Greeting Preview Banner */}
        <View
          className="rounded-xl p-3.5 border flex-row items-start gap-3 mt-1 bg-surface-container"
          style={{
            borderColor: `${favoriteEmpire.primaryColor}50`,
          }}
        >
          <MaterialIcons name="auto-awesome" size={18} color={favoriteEmpire.primaryColor} />
          <View className="flex-1">
            <Text className="text-[11px] uppercase tracking-wider mb-0.5" style={[{ color: favoriteEmpire.primaryColor }, typography.semiBold]}>
              Active Temporal Welcome Hook
            </Text>
            <Text className="text-xs text-on-surface italic leading-normal">
              "{favoriteEmpire.greeting}"
            </Text>
          </View>
        </View>
      </View>

      {/* 2. Flag Icons Carousel (App Background Selector) */}
      <View className="bg-surface-container-low rounded-xl p-4 border border-outline space-y-3">
        <View className="flex-row justify-between items-center">
          <View className="flex-row items-center gap-2">
            <MaterialIcons name="wallpaper" size={18} color={favoriteEmpire.primaryColor} />
            <Text className="text-xs uppercase tracking-wider text-on-surface-variant font-semibold">
              App Background Banner & Vignette
            </Text>
          </View>
          {backgroundFlag && backgroundFlag !== 'none' && (
            <TouchableOpacity
              onPress={() => setBackgroundFlag('none')}
              className="px-2 py-0.5 rounded-full bg-surface-container border border-outline"
            >
              <Text className="text-[10px] text-on-surface-variant">Reset to Pure</Text>
            </TouchableOpacity>
          )}
        </View>

        <Text className="text-[11px] text-on-surface-variant leading-relaxed">
          Select a historical flag. It renders across the entire app with a subtle atmospheric vignette fade towards the edges.
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 10, paddingVertical: 2 }}
        >
          {HISTORICAL_FLAGS.map((flag: HistoricalFlagOption) => {
            const isSelected = (backgroundFlag || 'none') === flag.id;

            return (
              <TouchableOpacity
                key={flag.id}
                onPress={() => setBackgroundFlag(flag.id)}
                activeOpacity={0.8}
                className={`w-28 rounded-xl p-2 border items-center relative overflow-hidden ${
                  isSelected
                    ? 'border-2 bg-primary/15'
                    : 'border-outline bg-surface-container'
                }`}
                style={{
                  borderColor: isSelected ? favoriteEmpire.primaryColor : 'var(--color-outline)',
                }}
              >
                {/* Flag Thumbnail or None Icon */}
                <View className="w-full h-14 rounded-lg overflow-hidden mb-1.5 items-center justify-center bg-surface-container-high border border-outline/40">
                  {flag.source ? (
                    <Image
                      source={flag.source}
                      className="w-full h-full"
                      resizeMode="cover"
                    />
                  ) : (
                    <MaterialIcons name="layers-clear" size={24} color="var(--color-on-surface-variant)" />
                  )}
                </View>

                {/* Flag Info */}
                <Text
                  className={`text-[11px] font-semibold text-center ${
                    isSelected ? 'text-primary' : 'text-on-surface'
                  }`}
                  numberOfLines={1}
                >
                  {flag.shortName}
                </Text>
                <Text className="text-[9px] text-on-surface-variant text-center" numberOfLines={1}>
                  {flag.era}
                </Text>

                {/* Selection Check Badge */}
                {isSelected && (
                  <View
                    className="absolute top-1 right-1 w-4 h-4 rounded-full items-center justify-center"
                    style={{ backgroundColor: favoriteEmpire.primaryColor }}
                  >
                    <MaterialIcons name="check" size={11} color="var(--color-on-primary)" />
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* 3. Font Color Dropdown Selector */}
      <View className="bg-surface-container-low rounded-xl p-4 border border-outline space-y-2.5">
        <View className="flex-row items-center gap-2">
          <MaterialIcons name="format-color-text" size={18} color={favoriteEmpire.primaryColor} />
          <Text className="text-xs uppercase tracking-wider text-on-surface-variant font-semibold">
            Codex Typography & Font Color
          </Text>
        </View>

        <Text className="text-[11px] text-on-surface-variant leading-relaxed">
          Customize the reading ink across the entire app. Changes dynamically update headers, manuscripts, and dossiers.
        </Text>

        {/* Dropdown Button */}
        <TouchableOpacity
          onPress={() => setIsFontDropdownOpen(!isFontDropdownOpen)}
          activeOpacity={0.8}
          className="flex-row items-center justify-between p-3 rounded-xl bg-surface-container border border-outline mt-1"
        >
          <View className="flex-row items-center gap-2.5">
            <View
              className="w-5 h-5 rounded-full border border-black/30"
              style={{ backgroundColor: activeFontColor.previewColor }}
            />
            <View>
              <Text className="text-xs text-on-surface font-semibold" style={typography.medium}>
                {activeFontColor.name}
              </Text>
              <Text className="text-[10px] text-on-surface-variant">
                {activeFontColor.description}
              </Text>
            </View>
          </View>
          <MaterialIcons
            name={isFontDropdownOpen ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
            size={22}
            color="var(--color-on-surface-variant)"
          />
        </TouchableOpacity>

        {/* Dropdown Options List */}
        {isFontDropdownOpen && (
          <View className="mt-2 rounded-xl bg-surface-container border border-outline overflow-hidden divide-y divide-outline">
            {FONT_COLOR_OPTIONS.map((option: FontColorOption) => {
              const isSelected = (fontColorPreference || 'default') === option.id;

              return (
                <TouchableOpacity
                  key={option.id}
                  onPress={() => {
                    setFontColorPreference(option.id);
                    setIsFontDropdownOpen(false);
                  }}
                  activeOpacity={0.7}
                  className={`flex-row items-center justify-between p-3 ${
                    isSelected ? 'bg-primary/10' : ''
                  }`}
                >
                  <View className="flex-row items-center gap-3">
                    <View
                      className="w-5 h-5 rounded-full border border-black/20"
                      style={{ backgroundColor: option.previewColor }}
                    />
                    <View>
                      <Text
                        className={`text-xs font-medium ${
                          isSelected ? 'text-primary' : 'text-on-surface'
                        }`}
                        style={typography.medium}
                      >
                        {option.name}
                      </Text>
                      <Text className="text-[10px] text-on-surface-variant">
                        {option.description}
                      </Text>
                    </View>
                  </View>

                  {isSelected && (
                    <MaterialIcons name="check" size={18} color="var(--color-primary)" />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </View>
    </View>
  );
}
