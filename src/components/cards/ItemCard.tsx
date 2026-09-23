import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { typography } from '../../constants/typography';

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
  return (
    <TouchableOpacity
      onPress={onPress}
      className={`w-44 bg-surface-container-low rounded-xl p-4 border border-outline/30 flex-col justify-between shadow-sm mr-4 ${className}`}
      style={{ height: 130 }}
    >
      <View className="flex-row items-start justify-between">
        <View className="w-9 h-9 rounded-xl bg-amber-500/15 flex items-center justify-center border border-amber-500/35 shadow-sm">
          <MaterialIcons name={icon} size={18} color="#f59e0b" />
        </View>
        {rightIcon && (
          onRightIconPress ? (
            <TouchableOpacity onPress={onRightIconPress} className="p-1.5 -m-1.5 rounded-full bg-rose-500/15 border border-rose-500/30">
              <MaterialIcons name={rightIcon} size={14} color="#fb7185" />
            </TouchableOpacity>
          ) : (
            <MaterialIcons name={rightIcon} size={14} color="#f59e0b" style={{ opacity: 0.9 }} />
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
