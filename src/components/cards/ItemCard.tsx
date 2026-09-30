import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { typography } from '../../constants/typography';
import { useTheme } from '../../context/ThemeContext';

interface ItemCardProps {
  title: string;
  subtitle?: string;
  icon?: keyof typeof MaterialIcons.glyphMap;
  rightIcon?: keyof typeof MaterialIcons.glyphMap;
  onPress: () => void;
  onRightIconPress?: () => void;
  className?: string;
}

export const ItemCard = React.memo(function ItemCard({ 
  title, 
  subtitle, 
  icon = "history-edu", 
  rightIcon,
  onPress, 
  onRightIconPress,
  className = "" 
}: ItemCardProps) {
  const { colors } = useTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      className={`w-44 bg-surface-container-low rounded-xl p-4 border border-outline flex-col justify-between shadow-sm mr-4 ${className}`}
      style={{ height: 130 }}
    >
      <View className="flex-row items-start justify-between">
        <View className="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center border border-outline">
          <MaterialIcons name={icon} size={18} color={colors.primary} />
        </View>
        {rightIcon && (
          onRightIconPress ? (
            <TouchableOpacity onPress={onRightIconPress} className="p-1.5 -m-1.5 rounded-full bg-surface-container border border-outline">
              <MaterialIcons name={rightIcon} size={14} color={colors.onSurfaceVariant} />
            </TouchableOpacity>
          ) : (
            <MaterialIcons name={rightIcon} size={14} color={colors.primary} style={{ opacity: 0.8 }} />
          )
        )}
      </View>
      
      <View className="mt-auto">
        <Text 
          className="text-on-surface text-sm leading-snug mb-1.5" 
          style={typography.semiBold}
          numberOfLines={2}
        >
          {title}
        </Text>
        {subtitle && (
          <Text className="text-on-surface-variant text-[10px] tracking-wider uppercase" style={typography.medium}>
            {subtitle}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
});
