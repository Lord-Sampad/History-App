import React, { useRef } from 'react';
import { Text, TextProps } from 'react-native';
import { useUIStore } from '../../store/useUIStore';

interface SelectableAITextProps extends TextProps {
  content: string;
}

export const SelectableAIText: React.FC<SelectableAITextProps> = ({ content, children, onPress, ...props }) => {
  const lastTap = useRef(0);
  const setSelectedTextForAI = useUIStore((state) => state.setSelectedTextForAI);

  const handlePress = (e: any) => {
    const now = Date.now();
    if (now - lastTap.current < 300) {
      // Double tap detected
      setSelectedTextForAI(content);
    }
    lastTap.current = now;

    if (onPress) {
      onPress(e);
    }
  };

  return (
    <Text onPress={handlePress} {...props}>
      {children}
    </Text>
  );
};
