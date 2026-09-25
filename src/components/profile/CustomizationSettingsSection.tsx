import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Switch } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { typography, ERA_FONTS } from '../../constants/typography';
import { useAuthStore, EraPreference } from '../../store/useAuthStore';

type ReadingPace = 'concise' | 'scholarly' | 'primary_source';

export function CustomizationSettingsSection() {
  const {
    themePreference,
    setThemePreference,
    favoriteEmpire,
    eraPreference,
    setEraPreference,
  } = useAuthStore();
  
  const [readingPace, setReadingPace] = useState<ReadingPace>('scholarly');
  const [dailyBriefingEnabled, setDailyBriefingEnabled] = useState(true);
  const [soundscapeEnabled, setSoundscapeEnabled] = useState(false);
  const [hapticsEnabled, setHapticsEnabled] = useState(true);

  return (
    <View className="space-y-4">
      {/* Section Title */}
      <View className="flex-row items-center gap-2 px-1">
        <MaterialIcons name="tune" size={18} color={favoriteEmpire.primaryColor} />
        <Text className="text-lg text-on-surface" style={typography.serif}>
          Codex & Reading Customization
        </Text>
      </View>

      {/* 1. Theme Mode: Dark, Parchment, Light */}
      <View className="bg-surface-container-low rounded-xl p-4 border border-outline">
        <Text className="text-xs uppercase tracking-wider text-on-surface-variant font-semibold mb-2.5">
          E-Reader Atmosphere & Parchment Mode
        </Text>
        <View className="flex-row gap-2">
          {/* Dark Mode */}
          <TouchableOpacity
            onPress={() => setThemePreference('dark')}
            activeOpacity={0.8}
            className={`flex-1 py-3 px-2 rounded-xl items-center border ${
              themePreference === 'dark'
                ? 'bg-primary/15 border-primary'
                : 'bg-surface-container border-outline'
            }`}
          >
            <MaterialIcons
              name="dark-mode"
              size={20}
              color={themePreference === 'dark' ? favoriteEmpire.primaryColor : 'var(--color-on-surface-variant)'}
            />
            <Text
              className={`text-xs mt-1.5 ${themePreference === 'dark' ? 'text-primary font-semibold' : 'text-on-surface-variant'}`}
              style={typography.medium}
            >
              Obsidian Dark
            </Text>
          </TouchableOpacity>

          {/* Parchment Mode */}
          <TouchableOpacity
            onPress={() => setThemePreference('parchment')}
            activeOpacity={0.8}
            className={`flex-1 py-3 px-2 rounded-xl items-center border ${
              themePreference === 'parchment'
                ? 'bg-primary/15 border-primary'
                : 'bg-surface-container border-outline'
            }`}
          >
            <MaterialIcons
              name="menu-book"
              size={20}
              color={themePreference === 'parchment' ? favoriteEmpire.primaryColor : 'var(--color-on-surface-variant)'}
            />
            <Text
              className={`text-xs mt-1.5 ${themePreference === 'parchment' ? 'text-primary font-semibold' : 'text-on-surface-variant'}`}
              style={typography.medium}
            >
              Parchment
            </Text>
          </TouchableOpacity>

          {/* Light Mode */}
          <TouchableOpacity
            onPress={() => setThemePreference('light')}
            activeOpacity={0.8}
            className={`flex-1 py-3 px-2 rounded-xl items-center border ${
              themePreference === 'light'
                ? 'bg-primary/15 border-primary'
                : 'bg-surface-container border-outline'
            }`}
          >
            <MaterialIcons
              name="light-mode"
              size={20}
              color={themePreference === 'light' ? favoriteEmpire.primaryColor : 'var(--color-on-surface-variant)'}
            />
            <Text
              className={`text-xs mt-1.5 ${themePreference === 'light' ? 'text-primary font-semibold' : 'text-on-surface-variant'}`}
              style={typography.medium}
            >
              Classical Light
            </Text>
          </TouchableOpacity>
        </View>
        <Text className="text-[11px] text-on-surface-variant mt-2.5 leading-relaxed">
          {themePreference === 'parchment'
            ? 'Parchment mode mimics antique papyrus contrast for comfortable long-form archive reading.'
            : themePreference === 'dark'
            ? 'Obsidian Dark enhances museum gallery images and low-light codex review.'
            : 'Classical Light replicates clean museum placard marble aesthetics.'}
        </Text>
      </View>

      {/* 2. Era Timeline Focus & Dynamic Typography */}
      <View className="bg-surface-container-low rounded-xl p-4 border border-outline">
        <View className="flex-row items-center justify-between mb-1.5">
          <Text className="text-xs uppercase tracking-wider text-on-surface-variant font-semibold">
            Priority Historical Era & Typeface
          </Text>
          <View className="px-2 py-0.5 rounded-full bg-primary/15 border border-primary/30">
            <Text className="text-[10px] text-primary font-medium">
              {ERA_FONTS[eraPreference]?.fontName || 'Cinzel Monumental'}
            </Text>
          </View>
        </View>

        <Text className="text-[11px] text-on-surface-variant mb-3 leading-relaxed">
          Selecting an era re-casts the entire application's display typography in an authentic period script.
        </Text>

        <View className="flex-row flex-wrap gap-2">
          {[
            { id: 'antiquity', label: 'Classical Antiquity', sub: 'Before 500 AD', font: 'Cinzel Monumental' },
            { id: 'medieval', label: 'Medieval & Crusades', sub: '500 – 1500 AD', font: 'MedievalSharp Gothic' },
            { id: 'early_modern', label: 'Renaissance & Sail', sub: '1500 – 1800 AD', font: 'EB Garamond' },
            { id: 'contemporary', label: 'Industrial & Global', sub: '1800 – Present', font: 'Playfair & Modern' },
          ].map((era) => {
            const isSelected = eraPreference === era.id;
            return (
              <TouchableOpacity
                key={era.id}
                onPress={() => setEraPreference(era.id as EraPreference)}
                activeOpacity={0.7}
                className={`py-2 px-3 rounded-lg border flex-grow ${
                  isSelected
                    ? 'bg-primary/15 border-primary'
                    : 'bg-surface-container border-outline'
                }`}
              >
                <View className="flex-row items-center justify-between">
                  <Text
                    className={`text-xs ${isSelected ? 'text-primary font-semibold' : 'text-on-surface font-medium'}`}
                    style={typography.semiBold}
                  >
                    {era.label}
                  </Text>
                  {isSelected && (
                    <MaterialIcons name="check" size={14} color="var(--color-primary)" />
                  )}
                </View>
                <Text className="text-[10px] text-on-surface-variant mt-0.5">
                  {era.sub} • <Text className="italic text-primary/80">{era.font}</Text>
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* 3. Reading Depth */}
      <View className="bg-surface-container-low rounded-xl p-4 border border-outline">
        <Text className="text-xs uppercase tracking-wider text-on-surface-variant font-semibold mb-2.5">
          Historical Reading Depth
        </Text>
        <View className="flex-row gap-2">
          {[
            { id: 'concise', label: 'Executive Codex', icon: 'flash-on' },
            { id: 'scholarly', label: 'Scholarly Depth', icon: 'auto-stories' },
            { id: 'primary_source', label: 'Primary Epigraphy', icon: 'source' },
          ].map((pace) => {
            const isSelected = readingPace === pace.id;
            return (
              <TouchableOpacity
                key={pace.id}
                onPress={() => setReadingPace(pace.id as ReadingPace)}
                activeOpacity={0.7}
                className={`flex-1 py-2.5 px-2 rounded-lg items-center border ${
                  isSelected
                    ? 'bg-primary/15 border-primary'
                    : 'bg-surface-container border-outline'
                }`}
              >
                <MaterialIcons
                  name={pace.icon as any}
                  size={18}
                  color={isSelected ? favoriteEmpire.primaryColor : 'var(--color-on-surface-variant)'}
                />
                <Text
                  className={`text-[11px] text-center mt-1 ${isSelected ? 'text-primary font-semibold' : 'text-on-surface-variant font-medium'}`}
                  style={typography.medium}
                >
                  {pace.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* 4. Ambient Sensory Preferences */}
      <View className="bg-surface-container-low rounded-xl p-4 border border-outline space-y-3">
        <Text className="text-xs uppercase tracking-wider text-on-surface-variant font-semibold mb-1">
          Immersion & Chronicle Alerts
        </Text>

        {/* Daily Alert */}
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-2.5 flex-1 pr-2">
            <MaterialIcons name="notifications-active" size={18} color={favoriteEmpire.primaryColor} />
            <View>
              <Text className="text-xs text-on-surface font-medium">Daily On This Day Briefing</Text>
              <Text className="text-[10px] text-on-surface-variant">Receive a morning dossier notification</Text>
            </View>
          </View>
          <Switch
            value={dailyBriefingEnabled}
            onValueChange={setDailyBriefingEnabled}
            trackColor={{ false: 'var(--color-outline)', true: favoriteEmpire.primaryColor }}
            thumbColor={dailyBriefingEnabled ? 'var(--color-surface-container-high)' : 'var(--color-on-surface-variant)'}
          />
        </View>

        {/* Tactile Haptics */}
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-2.5 flex-1 pr-2">
            <MaterialIcons name="vibration" size={18} color={favoriteEmpire.primaryColor} />
            <View>
              <Text className="text-xs text-on-surface font-medium">Tactile Codex Haptics</Text>
              <Text className="text-[10px] text-on-surface-variant">Haptic response when browsing eras and maps</Text>
            </View>
          </View>
          <Switch
            value={hapticsEnabled}
            onValueChange={setHapticsEnabled}
            trackColor={{ false: 'var(--color-outline)', true: favoriteEmpire.primaryColor }}
            thumbColor={hapticsEnabled ? 'var(--color-surface-container-high)' : 'var(--color-on-surface-variant)'}
          />
        </View>

        {/* Library Ambient Audio */}
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-2.5 flex-1 pr-2">
            <MaterialIcons name="headphones" size={18} color={favoriteEmpire.primaryColor} />
            <View>
              <Text className="text-xs text-on-surface font-medium">Archive Soundscape</Text>
              <Text className="text-[10px] text-on-surface-variant">Ambient monastery and library audio background</Text>
            </View>
          </View>
          <Switch
            value={soundscapeEnabled}
            onValueChange={setSoundscapeEnabled}
            trackColor={{ false: 'var(--color-outline)', true: favoriteEmpire.primaryColor }}
            thumbColor={soundscapeEnabled ? 'var(--color-surface-container-high)' : 'var(--color-on-surface-variant)'}
          />
        </View>
      </View>
    </View>
  );
}
