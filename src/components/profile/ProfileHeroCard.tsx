import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import Svg, { Circle, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { typography } from '../../constants/typography';
import { useAuthStore } from '../../store/useAuthStore';
import { useTheme } from '../../context/ThemeContext';

interface ProfileHeroCardProps {
  onEditAvatar: () => void;
  onEditProfile: () => void;
}

const STITCH_DEFAULT_AVATAR =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDYGMVXzdMhVcbgaz9X5KE75Geuzg6QHvscRez7jF7l_lwwSi_3GzNOR089cekrpe-zmYpDNzto518cx6SGfQF7qaHsvWJUo9K8sREp_5806dyTtm4U6wp4R9U3KGRlXR28vbydqB9vuJUamYlInJQgOz_mOTVrnh36-s1wS4uJtQ9nc9Tg6oSPgIf6Cj5a6TXzHVPwxx97PKBht8f-UGizY5yy7SUT4JEwr4ffdGVQZCMG14RO2KRC';

export function ProfileHeroCard({ onEditAvatar, onEditProfile }: ProfileHeroCardProps) {
  const { user, profile, favoriteEmpire, historicalAvatar, streakDays, metrics, historicalRank, customWelcomeText } = useAuthStore();
  const { colors } = useTheme();

  const displayName = profile?.display_name || user?.user_metadata?.full_name || 'Marcus Vance';
  const customAvatarUrl = profile?.avatar_url || user?.user_metadata?.avatar_url;
  const isHistoricalAvatar = !customAvatarUrl || customAvatarUrl.startsWith('historical:');

  const avatarImageSource = customAvatarUrl && !customAvatarUrl.startsWith('historical:')
    ? { uri: customAvatarUrl }
    : { uri: STITCH_DEFAULT_AVATAR };

  // Calculate SVG circular continuum progress
  const size = 112; // w-28 = 7rem = 112px
  const strokeWidth = 3;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(100, Math.max(0, historicalRank.progressPercent || 78));
  const strokeDashoffset = circumference - (circumference * progress) / 100;

  return (
    <View className="bg-surface-container-low rounded-2xl p-5 border border-outline relative overflow-hidden shadow-2xl">
      {/* Ambient Radial Accent Glow */}
      <View
        className="absolute -top-12 -right-12 w-44 h-44 rounded-full pointer-events-none opacity-20"
        style={{
          backgroundColor: favoriteEmpire.primaryColor,
        }}
      />

      <View className="flex-col items-center text-center relative z-10">
        {/* Circular SVG Progress Ring with Avatar */}
        <View className="relative w-28 h-28 items-center justify-center mb-3">
          {/* SVG Progress Circle */}
          <Svg width={size} height={size} className="absolute inset-0">
            <Defs>
              <SvgLinearGradient id="heroProgressGrad" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0%" stopColor={favoriteEmpire.primaryColor} stopOpacity="1" />
                <Stop offset="100%" stopColor={favoriteEmpire.secondaryColor} stopOpacity="0.8" />
              </SvgLinearGradient>
            </Defs>
            {/* Background Ring */}
            <Circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke={colors.outline}
              strokeWidth={strokeWidth}
              fill="none"
            />
            {/* Progress Stroke */}
            <Circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke="url(#heroProgressGrad)"
              strokeWidth={strokeWidth}
              strokeDasharray={`${circumference} ${circumference}`}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="none"
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
            />
          </Svg>

          {/* Inner Avatar Frame */}
          <View className="w-24 h-24 rounded-full overflow-hidden border-2 border-surface p-0.5 bg-surface-container items-center justify-center shadow-lg">
            {isHistoricalAvatar && historicalAvatar.id !== 'roman_laurel' ? (
              <LinearGradient
                colors={historicalAvatar.bgGradient}
                className="w-full h-full items-center justify-center rounded-full"
              >
                <MaterialIcons
                  name={historicalAvatar.icon}
                  size={42}
                  color={historicalAvatar.color}
                />
              </LinearGradient>
            ) : (
              <Image
                source={avatarImageSource}
                className="w-full h-full object-cover rounded-full"
                accessibilityLabel={`Portrait of ${displayName}`}
              />
            )}
          </View>

          {/* Edit Avatar Overlay Button */}
          <TouchableOpacity
            onPress={onEditAvatar}
            activeOpacity={0.8}
            className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-surface-container-high border border-primary/60 items-center justify-center shadow-md"
          >
            <MaterialIcons name="edit" size={14} color={colors.primary} />
          </TouchableOpacity>

          {/* Continuum % Chip Badge */}
          <View className="absolute -bottom-2 px-2.5 py-0.5 rounded-full border border-primary/50 bg-surface-container shadow-sm">
            <Text
              className="text-[10px] text-primary"
              style={typography.semiBold}
            >
              {progress}% Continuum
            </Text>
          </View>
        </View>

        {/* Custom Welcome Salutation / Greeting Tag */}
        <TouchableOpacity
          onPress={onEditProfile}
          activeOpacity={0.7}
          className="flex-row items-center gap-1.5 mt-1 mb-0.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/30"
        >
          <MaterialIcons name="auto-awesome" size={12} color={colors.primary} />
          <Text
            className="text-[11px] font-semibold tracking-wider text-primary"
            style={typography.semiBold}
          >
            {customWelcomeText || favoriteEmpire.greeting.split('!')[0] || 'Welcome, Explorer'}
          </Text>
          <MaterialIcons name="edit" size={10} color={colors.primary} />
        </TouchableOpacity>

        {/* Name & Quick Edit Trigger */}
        <TouchableOpacity
          onPress={onEditProfile}
          activeOpacity={0.8}
          className="flex-row items-center gap-1.5 mt-1"
        >
          <Text
            className="text-2xl text-on-surface tracking-tight"
            style={typography.serif}
          >
            {displayName}
          </Text>
          <MaterialIcons name="edit-note" size={20} color={colors.onSurfaceVariant} />
        </TouchableOpacity>

        {/* Bio or Quote */}
        {profile?.bio ? (
          <Text
            className="text-xs text-on-surface-variant text-center max-w-[280px] italic mt-1 leading-relaxed"
            numberOfLines={2}
          >
            "{profile.bio}"
          </Text>
        ) : (
          <Text
            className="text-xs text-on-surface-variant text-center max-w-[280px] italic mt-1 leading-relaxed"
          >
            "{historicalAvatar.quote}"
          </Text>
        )}

        {/* Era Title Badge */}
        <View className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container border border-primary/40 mt-3">
          <MaterialIcons
            name={((favoriteEmpire.emblemIcon || 'workspace-premium').replace(/_/g, '-') as any)}
            size={15}
            color={favoriteEmpire.primaryColor}
          />
          <Text
            className="text-[12px] tracking-wide"
            style={[typography.semiBold, { color: favoriteEmpire.primaryColor }]}
          >
            {favoriteEmpire.shortName} Citizen
          </Text>
          <Text className="text-on-surface-variant text-[11px] font-bold mx-0.5">•</Text>
          <Text className="text-on-surface text-[11px]" style={typography.medium}>
            {historicalRank.title} {historicalRank.tier}
          </Text>
        </View>

        {/* Streak Badge matching Stitch HTML */}
        <View className="mt-4 w-full bg-surface-container rounded-xl p-3 flex-row items-center justify-between border border-outline">
          <View className="flex-row items-center gap-3">
            <View className="w-8 h-8 rounded-lg bg-primary/15 border border-primary/40 items-center justify-center">
              <MaterialIcons name="local-fire-department" size={18} color={colors.primary} />
            </View>
            <View className="items-start">
              <Text className="text-on-surface text-sm font-semibold" style={typography.medium}>
                {streakDays} Day Streak
              </Text>
              <Text className="text-on-surface-variant text-[11px] mt-0.5">
                Time Traveler Continuum Active
              </Text>
            </View>
          </View>
          <MaterialIcons name="hourglass-bottom" size={20} color={colors.primary} />
        </View>

        {/* Metric Bento Cards matching Stitch HTML */}
        <View className="flex-row gap-2.5 w-full mt-3.5">
          {/* Metric 1: Events */}
          <View className="flex-1 bg-surface-container rounded-xl p-3 items-center border border-outline">
            <Text
              className="text-xl tracking-tight"
              style={[typography.serif, { color: colors.primary }]}
            >
              142
            </Text>
            <Text className="text-[10px] text-on-surface-variant tracking-wider uppercase mt-0.5 font-medium" style={typography.medium}>
              Events
            </Text>
          </View>

          {/* Metric 2: Manuscripts */}
          <View className="flex-1 bg-surface-container rounded-xl p-3 items-center border border-outline">
            <Text
              className="text-xl tracking-tight"
              style={[typography.serif, { color: colors.primary }]}
            >
              {metrics.savedArticles || 28}
            </Text>
            <Text className="text-[10px] text-on-surface-variant tracking-wider uppercase mt-0.5 font-medium" style={typography.medium}>
              Manuscripts
            </Text>
          </View>

          {/* Metric 3: In Field */}
          <View className="flex-1 bg-surface-container rounded-xl p-3 items-center border border-outline">
            <View className="flex-row items-baseline">
              <Text
                className="text-xl tracking-tight"
                style={[typography.serif, { color: colors.primary }]}
              >
                36
              </Text>
              <Text className="text-[12px] text-on-surface font-normal ml-0.5">h</Text>
            </View>
            <Text className="text-[10px] text-on-surface-variant tracking-wider uppercase mt-0.5 font-medium" style={typography.medium}>
              In Field
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}
