import { MaterialIcons } from '@expo/vector-icons';
import { Switch, Text, TouchableOpacity, View } from 'react-native';
import { ERA_FONTS, typography } from '../../constants/typography';
import { EraPreference, ReadingPace, useAuthStore } from '../../store/useAuthStore';
import { THEME_PALETTES, AppTheme } from '../../constants/themeColors';
import { FONT_COLOR_OPTIONS } from '../../constants/fontColors';
import { useTheme } from '../../context/ThemeContext';

export function CustomizationSettingsSection() {
  const {
    themePreference,
    setThemePreference,
    favoriteEmpire,
    eraPreference,
    setEraPreference,
    fontColorPreference,
    setFontColorPreference,
    readingPace,
    setReadingPace,
    dailyBriefingEnabled,
    setDailyBriefingEnabled,
    soundscapeEnabled,
    setSoundscapeEnabled,
    hapticsEnabled,
    setHapticsEnabled,
  } = useAuthStore();

  const { colors } = useTheme();

  const themeOptions: {
    id: AppTheme;
    label: string;
    icon: keyof typeof MaterialIcons.glyphMap;
    description: string;
  }[] = [
    {
      id: 'dark',
      label: 'Obsidian Dark',
      icon: 'dark-mode',
      description: 'Deeper obsidian blacks with cinematic gold accents.',
    },
    {
      id: 'parchment',
      label: 'Parchment',
      icon: 'menu-book',
      description: 'Antique papyrus tone for long-form archive reading.',
    },
    {
      id: 'light',
      label: 'Classical Light',
      icon: 'light-mode',
      description: 'Clean classical museum placard marble aesthetics.',
    },
  ];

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
          {themeOptions.map((opt) => {
            const isSelected = themePreference === opt.id;
            const palette = THEME_PALETTES[opt.id];

            return (
              <TouchableOpacity
                key={opt.id}
                onPress={() => setThemePreference(opt.id)}
                activeOpacity={0.8}
                className={`flex-1 py-3 px-2 rounded-xl items-center border ${
                  isSelected ? 'border-primary' : 'border-outline'
                }`}
                style={{
                  backgroundColor: isSelected ? `${favoriteEmpire.primaryColor}20` : palette.surfaceContainer,
                  borderColor: isSelected ? favoriteEmpire.primaryColor : colors.outline,
                }}
              >
                {/* Palette Color Swatch Dots */}
                <View className="flex-row items-center gap-1 mb-2">
                  <View
                    className="w-3.5 h-3.5 rounded-full border border-white/20"
                    style={{ backgroundColor: palette.background }}
                  />
                  <View
                    className="w-3.5 h-3.5 rounded-full border border-white/20"
                    style={{ backgroundColor: palette.surface }}
                  />
                  <View
                    className="w-3.5 h-3.5 rounded-full border border-white/20"
                    style={{ backgroundColor: palette.primary }}
                  />
                </View>

                <MaterialIcons
                  name={opt.icon}
                  size={20}
                  color={isSelected ? favoriteEmpire.primaryColor : colors.onSurfaceVariant}
                />
                <Text
                  className={`text-xs mt-1.5 ${
                    isSelected ? 'font-semibold' : 'text-on-surface-variant'
                  }`}
                  style={{
                    color: isSelected ? favoriteEmpire.primaryColor : colors.onSurfaceVariant,
                    ...typography.medium,
                  }}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text className="text-[11px] text-on-surface-variant mt-2.5 leading-relaxed">
          {themePreference === 'parchment'
            ? 'Parchment mode mimics antique papyrus contrast for comfortable long-form archive reading.'
            : themePreference === 'dark'
              ? 'Obsidian Dark enhances museum gallery images and low-light codex review.'
              : 'Classical Light replicates clean museum placard marble aesthetics.'}
        </Text>
      </View>

      {/* 2. Inscription Ink & Text Contrast Palette */}
      <View className="bg-surface-container-low rounded-xl p-4 border border-outline">
        <View className="flex-row items-center justify-between mb-1.5">
          <Text className="text-xs uppercase tracking-wider text-on-surface-variant font-semibold">
            Inscribed Ink & Script Color
          </Text>
          <View className="px-2 py-0.5 rounded-full bg-primary/15 border border-primary/30">
            <Text className="text-[10px] text-primary font-medium">
              {FONT_COLOR_OPTIONS.find((f) => f.id === fontColorPreference)?.name || 'Theme Adaptive'}
            </Text>
          </View>
        </View>

        <Text className="text-[11px] text-on-surface-variant mb-3 leading-relaxed">
          Fine-tune the contrast and hue of inscriptions, bookmarked manuscripts, and historical dossier text.
        </Text>

        <View className="flex-row flex-wrap gap-2">
          {FONT_COLOR_OPTIONS.map((opt) => {
            const isSelected = (fontColorPreference || 'default') === opt.id;
            return (
              <TouchableOpacity
                key={opt.id}
                onPress={() => setFontColorPreference(opt.id)}
                activeOpacity={0.7}
                className={`py-2 px-3 rounded-lg border flex-row items-center gap-2 ${
                  isSelected
                    ? 'bg-primary/15 border-primary'
                    : 'bg-surface-container border-outline'
                }`}
                style={{
                  borderColor: isSelected ? favoriteEmpire.primaryColor : colors.outline,
                }}
              >
                <View
                  className="w-4 h-4 rounded-full border border-white/20 items-center justify-center"
                  style={{ backgroundColor: opt.previewColor }}
                >
                  {isSelected && (
                    <MaterialIcons
                      name="check"
                      size={10}
                      color={opt.id === 'ivory' || opt.id === 'default' ? '#000000' : '#ffffff'}
                    />
                  )}
                </View>
                <Text
                  className={`text-xs ${
                    isSelected ? 'font-semibold' : 'text-on-surface'
                  }`}
                  style={{
                    color: isSelected ? favoriteEmpire.primaryColor : colors.onSurface,
                    ...typography.medium,
                  }}
                >
                  {opt.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* 3. Era Timeline Focus & Dynamic Typography */}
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
                style={{
                  borderColor: isSelected ? favoriteEmpire.primaryColor : colors.outline,
                }}
              >
                <View className="flex-row items-center justify-between">
                  <Text
                    className={`text-xs ${isSelected ? 'text-primary font-semibold' : 'text-on-surface font-medium'}`}
                    style={{ fontFamily: era.font, fontWeight: '600' }}
                  >
                    {era.label}
                  </Text>
                  {isSelected && (
                    <MaterialIcons name="check" size={14} color={favoriteEmpire.primaryColor} />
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
                style={{
                  borderColor: isSelected ? favoriteEmpire.primaryColor : colors.outline,
                }}
              >
                <MaterialIcons
                  name={pace.icon as any}
                  size={18}
                  color={isSelected ? favoriteEmpire.primaryColor : colors.onSurfaceVariant}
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
            trackColor={{ false: colors.outline, true: favoriteEmpire.primaryColor }}
            thumbColor={dailyBriefingEnabled ? colors.surfaceContainerHigh : colors.onSurfaceVariant}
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
            trackColor={{ false: colors.outline, true: favoriteEmpire.primaryColor }}
            thumbColor={hapticsEnabled ? colors.surfaceContainerHigh : colors.onSurfaceVariant}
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
            trackColor={{ false: colors.outline, true: favoriteEmpire.primaryColor }}
            thumbColor={soundscapeEnabled ? colors.surfaceContainerHigh : colors.onSurfaceVariant}
          />
        </View>
      </View>
    </View>
  );
}
