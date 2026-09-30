import React from 'react';
import { Modal, Text, TouchableOpacity, View } from 'react-native';
import { typography } from '../../constants/typography';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';

export interface MessageBoxAction {
  label: string;
  onPress: () => void;
  style?: 'default' | 'destructive' | 'cancel' | 'primary';
}

interface MessageBoxProps {
  visible: boolean;
  title: string;
  message: string;
  icon?: keyof typeof MaterialIcons.glyphMap;
  actions: MessageBoxAction[];
  onClose?: () => void;
}

export const MessageBox = ({ visible, title, message, icon, actions, onClose }: MessageBoxProps) => {
  const { colors } = useTheme();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity
        className="flex-1 justify-center items-center px-6 bg-[rgba(0,0,0,0.7)]"
        activeOpacity={1}
        onPress={onClose}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={(e) => e.stopPropagation()}
          className="bg-surface-container-high rounded-2xl w-full max-w-sm p-6 border border-outline/40 shadow-xl items-center"
        >
          {icon && (
            <View className="w-14 h-14 rounded-full bg-surface-container flex items-center justify-center border border-outline/30 mb-4 shadow-sm">
              <MaterialIcons name={icon} size={28} color={colors.primary} />
            </View>
          )}
          
          <Text className="text-xl text-primary text-center mb-2" style={typography.serif}>
            {title}
          </Text>
          
          <Text className="text-on-surface-variant text-[13px] text-center mb-6 leading-relaxed" style={typography.regular}>
            {message}
          </Text>

          <View className="flex-row items-center gap-3 w-full">
            {actions.map((action, index) => {
              let bgClass = "bg-surface-container";
              let borderClass = "border-outline";
              let textClass = "text-on-surface";

              if (action.style === 'primary') {
                bgClass = "bg-primary";
                borderClass = "border-primary";
                textClass = "text-on-primary";
              } else if (action.style === 'destructive') {
                bgClass = "bg-[#dc2626]";
                borderClass = "border-[#b91c1c]";
                textClass = "text-white";
              }

              return (
                <TouchableOpacity
                  key={index}
                  onPress={action.onPress}
                  className={`flex-1 py-3 rounded-xl border ${bgClass} ${borderClass}`}
                >
                  <Text className={`text-center uppercase tracking-widest text-[11px] ${textClass}`} style={typography.semiBold}>
                    {action.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};
