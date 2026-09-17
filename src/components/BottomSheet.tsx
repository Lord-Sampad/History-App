import React from 'react';
import { Modal, TouchableOpacity, View } from 'react-native';

interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  /** Height fraction of screen. Defaults to '3/4' */
  height?: 'half' | 'three-quarters' | 'full';
}

const heightClass: Record<NonNullable<BottomSheetProps['height']>, string> = {
  half: 'h-1/2',
  'three-quarters': 'h-3/4',
  full: 'flex-1',
};

/**
 * Reusable bottom sheet modal scaffold.
 * Extracted from the identical patterns in index.tsx (date picker) and search.tsx (history).
 *
 * Provides:
 * - Semi-transparent backdrop with tap-to-dismiss
 * - Rounded top sheet with consistent background and border
 */
export const BottomSheet = React.memo(function BottomSheet({
  visible,
  onClose,
  children,
  height = 'three-quarters',
}: BottomSheetProps) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      {/* Backdrop — tap to dismiss */}
      <TouchableOpacity
        className="flex-1 justify-end "
        activeOpacity={1}
        onPress={onClose}
      >
        {/* Sheet content — stop propagation so tapping inside doesn't close */}
        <TouchableOpacity
          activeOpacity={1}
          onPress={(e) => e.stopPropagation()}
          className={`bg-surface-container rounded-t-3xl pt-5 px-4 ${heightClass[height]} border-t border-[rgba(255,255,255,0.08)]`}
          style={{ boxShadow: '0px -4px 32px rgba(0,0,0,0.7)' } as any}
        >
          {/* Drag handle */}
          <View className="w-10 h-1 bg-[rgba(255,255,255,0.15)] rounded-full self-center mb-4" />
          {children}
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
});
