import React, { useRef, useEffect } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, Easing, interpolateColor } from 'react-native-reanimated';
import { MaterialIcons } from '@expo/vector-icons';

interface Props {
  isSaved: boolean;
  onPress: () => void;
  disabled?: boolean;
  className?: string;
}

export function AnimatedSaveButton({ isSaved, onPress, disabled, className }: Props) {
  const width = useSharedValue(isSaved ? 95 : 40);
  const textOpacity = useSharedValue(isSaved ? 1 : 0);
  const borderRadius = useSharedValue(isSaved ? 8 : 20);
  const borderOpacity = useSharedValue(isSaved ? 1 : 0);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    if (isSaved) {
      width.value = withTiming(95, { duration: 300, easing: Easing.out(Easing.cubic) });
      textOpacity.value = withTiming(1, { duration: 300, easing: Easing.out(Easing.cubic) });
      borderRadius.value = withTiming(8, { duration: 300, easing: Easing.out(Easing.cubic) });
      borderOpacity.value = withTiming(1, { duration: 300, easing: Easing.out(Easing.cubic) });
    } else {
      width.value = withTiming(40, { duration: 300, easing: Easing.out(Easing.cubic) });
      textOpacity.value = withTiming(0, { duration: 250 });
      borderRadius.value = withTiming(20, { duration: 300, easing: Easing.out(Easing.cubic) });
      borderOpacity.value = withTiming(0, { duration: 250 });
    }
  }, [isSaved, width, textOpacity, borderRadius, borderOpacity]);

  const containerStyle = useAnimatedStyle(() => {
    const borderColor = interpolateColor(
      borderOpacity.value,
      [0, 1],
      ['rgba(245, 158, 11, 0.25)', 'rgba(59, 130, 246, 0.5)']
    );
    const backgroundColor = interpolateColor(
      borderOpacity.value,
      [0, 1],
      ['rgba(245, 158, 11, 0.08)', 'rgba(59, 130, 246, 0.16)']
    );

    return {
      width: width.value,
      backgroundColor,
      borderRadius: borderRadius.value,
      borderWidth: 1,
      borderColor,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      height: 38,
      overflow: 'hidden',
    };
  });

  const textStyle = useAnimatedStyle(() => {
    return {
      opacity: textOpacity.value,
      marginLeft: 4,
      color: '#60a5fa',
      fontWeight: 'bold',
      fontSize: 13,
    };
  });

  return (
    <View style={{ justifyContent: 'center', alignItems: 'center' }}>
      <Pressable onPress={onPress} disabled={disabled} style={{ padding: 4 }} className={className}>
        <Animated.View style={containerStyle}>
          <MaterialIcons 
            name={isSaved ? "bookmark" : "bookmark-border"} 
            size={20} 
            color={isSaved ? "#60a5fa" : "#f59e0b"} 
          />
          <Animated.Text style={textStyle} numberOfLines={1}>
            Saved
          </Animated.Text>
        </Animated.View>
      </Pressable>
    </View>
  );
}
