import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  Platform,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { typography } from '../../constants/typography';
import { HISTORICAL_EMPIRES, EmpireTheme } from '../../constants/empires';
import { HISTORICAL_FLAGS, HistoricalFlagOption } from '../../constants/flags';
import { FONT_COLOR_OPTIONS, FontColorOption } from '../../constants/fontColors';
import { useAuthStore } from '../../store/useAuthStore';
import { useTheme } from '../../context/ThemeContext';

interface ConcentricCirclesProps {
  primaryColor: string;
  secondaryColor: string;
  accentColor?: string;
  isSelected?: boolean;
  size?: number;
}

function ConcentricCircles({
  primaryColor,
  secondaryColor,
  isSelected,
  size = 32,
}: ConcentricCirclesProps) {
  const outerSize = size;
  const middleSize = Math.round(size * 0.65);
  const innerSize = Math.max(6, Math.round(size * 0.32));

  return (
    <View
      style={{
        width: outerSize,
        height: outerSize,
        borderRadius: outerSize / 2,
        borderWidth: isSelected ? 2.5 : 1.5,
        borderColor: primaryColor,
        backgroundColor: `${primaryColor}18`,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <View
        style={{
          width: middleSize,
          height: middleSize,
          borderRadius: middleSize / 2,
          borderWidth: 1.5,
          borderColor: secondaryColor,
          backgroundColor: `${secondaryColor}25`,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            width: innerSize,
            height: innerSize,
            borderRadius: innerSize / 2,
            backgroundColor: primaryColor,
          }}
        />
      </View>
    </View>
  );
}

interface EmpireSelectorSectionProps {
  onEditWelcomeText?: () => void;
}

export function EmpireSelectorSection({ onEditWelcomeText }: EmpireSelectorSectionProps) {
  const {
    favoriteEmpire,
    setEmpire,
    backgroundFlag,
    setBackgroundFlag,
    fontColorPreference,
    setFontColorPreference,
    customWelcomeText,
  } = useAuthStore();
  const { colors } = useTheme();

  const [isEmpireDropdownOpen, setIsEmpireDropdownOpen] = useState(false);
  const [isFontColorDropdownOpen, setIsFontColorDropdownOpen] = useState(false);
  const flagScrollRef = useRef<ScrollView>(null);
  const scrollOffsetRef = useRef(0);

  const currentFontColor =
    FONT_COLOR_OPTIONS.find((f) => f.id === (fontColorPreference || 'default')) ||
    FONT_COLOR_OPTIONS[0];

  const scrollLeft = () => {
    const newX = Math.max(0, scrollOffsetRef.current - 240);
    flagScrollRef.current?.scrollTo({ x: newX, animated: true });
    scrollOffsetRef.current = newX;
  };

  const scrollRight = () => {
    const newX = scrollOffsetRef.current + 240;
    flagScrollRef.current?.scrollTo({ x: newX, animated: true });
    scrollOffsetRef.current = newX;
  };

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrollOffsetRef.current = event.nativeEvent.contentOffset.x;
  };

  // Support mouse wheel horizontal scrolling on web
  useEffect(() => {
    if (Platform.OS === 'web' && flagScrollRef.current) {
      const node =
        (flagScrollRef.current as any)?.getScrollableNode?.() ||
        (flagScrollRef.current as any);
      if (node && node.addEventListener) {
        const handleWheel = (e: WheelEvent) => {
          if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
            e.preventDefault();
            node.scrollLeft += e.deltaY;
            scrollOffsetRef.current = node.scrollLeft;
          }
        };
        node.addEventListener('wheel', handleWheel, { passive: false });
        return () => {
          node.removeEventListener('wheel', handleWheel);
        };
      }
    }
  }, []);

  // Auto-scroll towards the selected flag if one is already chosen
  useEffect(() => {
    if (backgroundFlag && backgroundFlag !== 'none') {
      const idx = HISTORICAL_FLAGS.findIndex((f) => f.id === backgroundFlag);
      if (idx > 0) {
        const targetX = Math.max(0, (idx - 1) * 122);
        flagScrollRef.current?.scrollTo({ x: targetX, animated: true });
        scrollOffsetRef.current = targetX;
      }
    }
  }, []);

  return (
    <View className="space-y-4">
      {/* 1. Section Header & Empire Dropdown Selector */}
      <View className="space-y-2.5">
        <View className="flex-row justify-between items-baseline px-1">
          <View className="flex-row items-center gap-2">
            <MaterialIcons name="flag" size={18} color={colors.primary} />
            <Text className="text-lg text-on-surface" style={typography.serif}>
              Allegiance & Empire Theme
            </Text>
          </View>
          <Text className="text-xs text-primary font-medium">
            {favoriteEmpire.shortName} Active
          </Text>
        </View>

        <Text className="text-xs text-on-surface-variant px-1 -mt-1 leading-relaxed">
          Select your allegiance. Your choice shifts the application's atmosphere, insignia tokens, and greeting.
        </Text>

        {/* Empire Dropdown Trigger Button */}
        <TouchableOpacity
          onPress={() => setIsEmpireDropdownOpen(!isEmpireDropdownOpen)}
          activeOpacity={0.8}
          className="flex-row items-center justify-between p-3.5 rounded-xl bg-surface-container border"
          style={{
            borderColor: isEmpireDropdownOpen ? colors.primary : colors.outline,
          }}
        >
          <View className="flex-row items-center gap-3 flex-1 pr-2">
            <ConcentricCircles
              primaryColor={favoriteEmpire.primaryColor}
              secondaryColor={favoriteEmpire.secondaryColor}
              accentColor={favoriteEmpire.accentColor}
              isSelected={true}
              size={36}
            />
            <View className="flex-1">
              <Text
                className="text-sm font-semibold text-on-surface"
                style={typography.semiBold}
                numberOfLines={1}
              >
                {favoriteEmpire.name}
              </Text>
              <Text className="text-[11px] text-on-surface-variant mt-0.5" numberOfLines={1}>
                {favoriteEmpire.era} • {favoriteEmpire.citizenTitle.split('•')[0].trim()}
              </Text>
            </View>
          </View>

          <View className="flex-row items-center gap-1.5">
            <View
              className="px-2 py-0.5 rounded-full"
              style={{ backgroundColor: `${colors.primary}20` }}
            >
              <Text
                className="text-[10px] font-medium"
                style={{ color: colors.primary }}
              >
                Selected
              </Text>
            </View>
            <MaterialIcons
              name={isEmpireDropdownOpen ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
              size={22}
              color={colors.onSurfaceVariant}
            />
          </View>
        </TouchableOpacity>

        {/* Empire Dropdown Options Menu */}
        {isEmpireDropdownOpen && (
          <View className="rounded-xl bg-surface-container border border-outline overflow-hidden divide-y divide-outline shadow-lg mt-1">
            {HISTORICAL_EMPIRES.map((empire: EmpireTheme) => {
              const isSelected = favoriteEmpire.id === empire.id;

              return (
                <TouchableOpacity
                  key={empire.id}
                  onPress={() => {
                    setEmpire(empire.id);
                    setIsEmpireDropdownOpen(false);
                  }}
                  activeOpacity={0.7}
                  className={`flex-row items-center justify-between p-3.5 ${
                    isSelected ? 'bg-primary/10' : 'bg-surface-container'
                  }`}
                >
                  <View className="flex-row items-center gap-3.5 flex-1 pr-2">
                    {/* Concentric Circles Option Icon */}
                    <ConcentricCircles
                      primaryColor={empire.primaryColor}
                      secondaryColor={empire.secondaryColor}
                      accentColor={empire.accentColor}
                      isSelected={isSelected}
                      size={32}
                    />

                    <View className="flex-1">
                      <View className="flex-row items-center gap-2">
                        <Text
                          className={`text-xs ${
                            isSelected ? 'text-primary font-bold' : 'text-on-surface font-semibold'
                          }`}
                          style={typography.semiBold}
                          numberOfLines={1}
                        >
                          {empire.name}
                        </Text>
                        <Text className="text-[10px] text-on-surface-variant">
                          ({empire.shortName})
                        </Text>
                      </View>

                      <Text
                        className="text-[10px] text-on-surface-variant mt-0.5 italic"
                        numberOfLines={1}
                      >
                        "{empire.motto}" • {empire.era}
                      </Text>
                    </View>
                  </View>

                  {/* Selection Indicator */}
                  {isSelected ? (
                    <View
                      className="w-5 h-5 rounded-full items-center justify-center"
                      style={{ backgroundColor: colors.primary }}
                    >
                      <MaterialIcons name="check" size={13} color={colors.onPrimary} />
                    </View>
                  ) : (
                    <View
                      className="w-4 h-4 rounded-full border border-outline/80"
                    />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* 1.1 Font Color Dropdown Selector (Directly Below Allegiance Dropdown) */}
        <View className="space-y-1.5 mt-2">
          <View className="flex-row justify-between items-baseline px-1">
            <View className="flex-row items-center gap-1.5">
              <MaterialIcons name="format-color-text" size={17} color={colors.primary} />
              <Text className="text-xs uppercase tracking-wider text-on-surface-variant font-semibold">
                Inscribed Font & Accent Color
              </Text>
            </View>
            <Text className="text-xs text-primary font-medium">
              {currentFontColor.name}
            </Text>
          </View>

          <Text className="text-[11px] text-on-surface-variant px-1 leading-relaxed">
            Select your script highlight hue. Modifies the primary accent color across titles, borders, and badges without altering reading contrast.
          </Text>

          {/* Font Color Dropdown Trigger Button */}
          <TouchableOpacity
            onPress={() => setIsFontColorDropdownOpen(!isFontColorDropdownOpen)}
            activeOpacity={0.8}
            className="flex-row items-center justify-between p-3.5 rounded-xl bg-surface-container border"
            style={{
              borderColor: isFontColorDropdownOpen ? colors.primary : colors.outline,
            }}
          >
            <View className="flex-row items-center gap-3 flex-1 pr-2">
              <View
                className="w-7 h-7 rounded-full border border-white/20 items-center justify-center shadow-sm"
                style={{ backgroundColor: currentFontColor.previewColor }}
              >
                <MaterialIcons
                  name="check"
                  size={14}
                  color={currentFontColor.id === 'ivory' || currentFontColor.id === 'default' ? '#000000' : '#ffffff'}
                />
              </View>
              <View className="flex-1">
                <Text
                  className="text-sm font-semibold text-on-surface"
                  style={typography.semiBold}
                  numberOfLines={1}
                >
                  {currentFontColor.name}
                </Text>
                <Text className="text-[11px] text-on-surface-variant mt-0.5" numberOfLines={1}>
                  {currentFontColor.description}
                </Text>
              </View>
            </View>

            <View className="flex-row items-center gap-1.5">
              <View
                className="px-2 py-0.5 rounded-full"
                style={{ backgroundColor: `${colors.primary}20` }}
              >
                <Text
                  className="text-[10px] font-medium"
                  style={{ color: colors.primary }}
                >
                  Active
                </Text>
              </View>
              <MaterialIcons
                name={isFontColorDropdownOpen ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
                size={22}
                color={colors.onSurfaceVariant}
              />
            </View>
          </TouchableOpacity>

          {/* Font Color Dropdown Options Menu */}
          {isFontColorDropdownOpen && (
            <View className="rounded-xl bg-surface-container border border-outline overflow-hidden divide-y divide-outline shadow-lg mt-1">
              {FONT_COLOR_OPTIONS.map((opt: FontColorOption) => {
                const isSelected = (fontColorPreference || 'default') === opt.id;

                return (
                  <TouchableOpacity
                    key={opt.id}
                    onPress={() => {
                      setFontColorPreference(opt.id);
                      setIsFontColorDropdownOpen(false);
                    }}
                    activeOpacity={0.7}
                    className={`flex-row items-center justify-between p-3.5 ${
                      isSelected ? 'bg-primary/10' : 'bg-surface-container'
                    }`}
                  >
                    <View className="flex-row items-center gap-3 flex-1 pr-2">
                      <View
                        className="w-6 h-6 rounded-full border border-white/20 items-center justify-center shadow-sm"
                        style={{ backgroundColor: opt.previewColor }}
                      >
                        {isSelected && (
                          <MaterialIcons
                            name="check"
                            size={12}
                            color={opt.id === 'ivory' || opt.id === 'default' ? '#000000' : '#ffffff'}
                          />
                        )}
                      </View>
                      <View className="flex-1">
                        <Text
                          className={`text-xs ${
                            isSelected ? 'text-primary font-bold' : 'text-on-surface font-semibold'
                          }`}
                          style={typography.semiBold}
                          numberOfLines={1}
                        >
                          {opt.name}
                        </Text>
                        <Text
                          className="text-[10px] text-on-surface-variant mt-0.5"
                          numberOfLines={1}
                        >
                          {opt.description}
                        </Text>
                      </View>
                    </View>

                    {isSelected ? (
                      <View
                        className="w-5 h-5 rounded-full items-center justify-center"
                        style={{ backgroundColor: colors.primary }}
                      >
                        <MaterialIcons name="check" size={13} color={colors.onPrimary} />
                      </View>
                    ) : (
                      <View className="w-4 h-4 rounded-full border border-outline/80" />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>

        {/* Greeting Preview Banner with Custom Welcome Text */}
        <TouchableOpacity
          onPress={onEditWelcomeText}
          activeOpacity={onEditWelcomeText ? 0.8 : 1}
          className="rounded-xl p-3.5 border flex-row items-start gap-3 mt-1 bg-surface-container"
          style={{
            borderColor: `${colors.primary}50`,
          }}
        >
          <MaterialIcons name="auto-awesome" size={18} color={colors.primary} />
          <View className="flex-1">
            <View className="flex-row items-center justify-between">
              <Text
                className="text-[11px] uppercase tracking-wider mb-0.5"
                style={[{ color: colors.primary }, typography.semiBold]}
              >
                {customWelcomeText ? 'Custom Welcome Salutation' : 'Active Temporal Welcome Hook'}
              </Text>
              {onEditWelcomeText && (
                <View className="flex-row items-center gap-1">
                  <MaterialIcons name="edit" size={12} color={colors.primary} />
                  <Text className="text-[10px] text-primary font-medium">Edit</Text>
                </View>
              )}
            </View>
            <Text className="text-xs text-on-surface italic leading-normal">
              "{customWelcomeText || favoriteEmpire.greeting}"
            </Text>
            {customWelcomeText && (
              <Text className="text-[10px] text-on-surface-variant mt-0.5">
                (Imperial Default: "{favoriteEmpire.greeting}")
              </Text>
            )}
          </View>
        </TouchableOpacity>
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
          <View className="flex-row items-center gap-1.5">
            {/* Scroll Navigation Chevrons */}
            <TouchableOpacity
              onPress={scrollLeft}
              className="w-7 h-7 rounded-full bg-surface-container border border-outline items-center justify-center active:opacity-60"
              accessibilityLabel="Scroll flags left"
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            >
              <MaterialIcons name="chevron-left" size={18} color={colors.onSurface} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={scrollRight}
              className="w-7 h-7 rounded-full bg-surface-container border border-outline items-center justify-center active:opacity-60"
              accessibilityLabel="Scroll flags right"
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            >
              <MaterialIcons name="chevron-right" size={18} color={colors.onSurface} />
            </TouchableOpacity>

            {backgroundFlag && backgroundFlag !== 'none' && (
              <TouchableOpacity
                onPress={() => setBackgroundFlag('none')}
                className="px-2 py-1 rounded-full bg-surface-container border border-outline ml-1"
              >
                <Text className="text-[10px] text-on-surface-variant">Reset</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        <Text className="text-[11px] text-on-surface-variant leading-relaxed">
          Select a historical flag. It renders across the entire app with a subtle atmospheric vignette fade towards the edges.
        </Text>

        <ScrollView
          ref={flagScrollRef}
          horizontal
          showsHorizontalScrollIndicator={true}
          persistentScrollbar={true}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          contentContainerStyle={{ gap: 10, paddingVertical: 4, paddingHorizontal: 2 }}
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
                  borderColor: isSelected ? favoriteEmpire.primaryColor : colors.outline,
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
                    <MaterialIcons name="layers-clear" size={24} color={colors.onSurfaceVariant} />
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
                    <MaterialIcons name="check" size={11} color={colors.onPrimary} />
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );
}
