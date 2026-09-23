import { MaterialIcons } from '@expo/vector-icons';
import { TouchableOpacity } from 'react-native';

export type IconVariant = 'gold' | 'amber' | 'purple' | 'rose' | 'blue' | 'emerald' | 'cyan';

interface IconButtonProps {
  icon: keyof typeof MaterialIcons.glyphMap;
  onPress: () => void;
  color?: string;
  size?: number;
  active?: boolean;
  disabled?: boolean;
  className?: string;
  variant?: IconVariant;
}

const variantStyles: Record<IconVariant, { bg: string; border: string; activeBg: string; activeBorder: string; color: string; activeColor: string }> = {
  gold: {
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/30',
    activeBg: 'bg-amber-500/25',
    activeBorder: 'border-amber-500/60',
    color: '#e9c176',
    activeColor: '#fbbf24',
  },
  amber: {
    bg: 'bg-amber-500/12',
    border: 'border-amber-500/30',
    activeBg: 'bg-amber-500/25',
    activeBorder: 'border-amber-500/60',
    color: '#f59e0b',
    activeColor: '#fbbf24',
  },
  purple: {
    bg: 'bg-purple-500/12',
    border: 'border-purple-500/30',
    activeBg: 'bg-purple-500/25',
    activeBorder: 'border-purple-500/60',
    color: '#c084fc',
    activeColor: '#e9d5ff',
  },
  rose: {
    bg: 'bg-rose-500/12',
    border: 'border-rose-500/30',
    activeBg: 'bg-rose-500/25',
    activeBorder: 'border-rose-500/60',
    color: '#fb7185',
    activeColor: '#ffe4e6',
  },
  blue: {
    bg: 'bg-blue-500/12',
    border: 'border-blue-500/30',
    activeBg: 'bg-blue-500/25',
    activeBorder: 'border-blue-500/60',
    color: '#60a5fa',
    activeColor: '#bfdbfe',
  },
  emerald: {
    bg: 'bg-emerald-500/12',
    border: 'border-emerald-500/30',
    activeBg: 'bg-emerald-500/25',
    activeBorder: 'border-emerald-500/60',
    color: '#34d399',
    activeColor: '#a7f3d0',
  },
  cyan: {
    bg: 'bg-cyan-500/12',
    border: 'border-cyan-500/30',
    activeBg: 'bg-cyan-500/25',
    activeBorder: 'border-cyan-500/60',
    color: '#38bdf8',
    activeColor: '#bae6fd',
  },
};

function resolveVariant(icon: string, explicitVariant?: IconVariant): IconVariant {
  if (explicitVariant) return explicitVariant;
  switch (icon) {
    case 'tune':
      return 'purple';
    case 'history':
    case 'schedule':
      return 'amber';
    case 'delete':
    case 'delete-outline':
    case 'close':
      return 'rose';
    case 'push-pin':
      return 'blue';
    case 'chat-bubble-outline':
    case 'chat':
      return 'emerald';
    default:
      return 'gold';
  }
}

export const IconButton = ({
  icon,
  onPress,
  color,
  size = 20,
  active,
  disabled,
  className = '',
  variant,
}: IconButtonProps) => {
  const chosenVariant = resolveVariant(icon, variant);
  const styleConfig = variantStyles[chosenVariant];

  const iconColor = active
    ? styleConfig.activeColor
    : (color || styleConfig.color);

  const containerClasses = active
    ? `${styleConfig.activeBg} ${styleConfig.activeBorder}`
    : `${styleConfig.bg} ${styleConfig.border}`;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
      className={`w-9 h-9 rounded-xl flex items-center justify-center border shadow-sm ${containerClasses} ${className}`}
    >
      <MaterialIcons name={icon} size={size} color={iconColor} />
    </TouchableOpacity>
  );
};
