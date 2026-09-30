import React from 'react';
import { MaterialIcons } from '@expo/vector-icons';
import { TouchableOpacity } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { resolveThemeColor } from '../../constants/themeColors';

interface IconButtonProps {
  icon: keyof typeof MaterialIcons.glyphMap;
  onPress: () => void;
  color?: string;
  size?: number;
  active?: boolean;
  disabled?: boolean;
  className?: string;
}

export const IconButton = ({
  icon,
  onPress,
  color,
  size = 20,
  active,
  disabled,
  className = '',
}: IconButtonProps) => {
  const { colors } = useTheme();
  const iconColor = active
    ? colors.primary
    : resolveThemeColor(color, colors, colors.onSurfaceVariant);

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      className={`w-9 h-9 rounded-lg flex items-center justify-center border ${
        active ? 'bg-primary/20 border-primary/50' : 'bg-surface-container border-outline'
      } ${className}`}
    >
      <MaterialIcons name={icon} size={size} color={iconColor} />
    </TouchableOpacity>
  );
};
