import React from 'react';
import { Modal, Text, TouchableOpacity, View } from 'react-native';
import { typography } from '../../constants/typography';

interface PopupDialogProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
}

/**
 * Reusable popup dialog modal.
 *
 * Provides:
 * - Semi-transparent backdrop with tap-to-dismiss
 * - Centered dialog box with rounded corners and shadow
 * - Cancel button at the bottom
 */
export const PopupDialog = React.memo(function PopupDialog({
  visible,
  onClose,
  children,
  title,
}: PopupDialogProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      {/* Backdrop — tap to dismiss */}
      <TouchableOpacity
        className="flex-1 justify-center items-center px-4 bg-[rgba(0,0,0,0.6)]"
        activeOpacity={1}
        onPress={onClose}
      >
        {/* Dialog content — stop propagation so tapping inside doesn't close */}
        <TouchableOpacity
          activeOpacity={1}
          onPress={(e) => e.stopPropagation()}
          className="bg-surface-container rounded-2xl w-full max-w-sm p-6 border border-[rgba(255,255,255,0.08)]"
          style={{ boxShadow: '0px 8px 32px rgba(0,0,0,0.7)' } as any}
        >
          {title && (
            <Text className="text-xl text-primary mb-4 text-center" style={typography.serif}>
              {title}
            </Text>
          )}
          
          {children}

          {/* Action Row */}
          <View className="mt-3 border-t border-[rgba(255,255,255,0.05)] pt-4">
            <TouchableOpacity onPress={onClose} className="w-full py-3 bg-surface-variant rounded-3xl border border-[rgba(255,255,255,0.05)] items-center justify-center">
              <Text className="text-on-surface text-base font-semibold tracking-wide">Cancel</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
});
