import { MaterialIcons } from '@expo/vector-icons';
import { Modal, Text, TouchableOpacity, View } from 'react-native';
import { typography } from '../../constants/typography';

interface ErrorPopupProps {
  visible: boolean;
  title?: string;
  message: string;
  onClose: () => void;
  onRetry?: () => void;
}

export const ErrorPopup = ({ visible, title = "Temporal Anomaly", message, onClose, onRetry }: ErrorPopupProps) => {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 justify-center items-center px-6 bg-[rgba(0,0,0,0.8)]">
        <View className="bg-surface-container-high rounded-2xl w-full max-w-sm p-6 border border-[#ff4444]/40 shadow-xl items-center">
          <View className="w-14 h-14 rounded-full bg-[#3a1c1c] flex items-center justify-center border border-[#ff4444]/30 mb-4 shadow-sm">
            <MaterialIcons name="error-outline" size={28} color="#ff6b6b" />
          </View>

          <Text className="text-xl text-[#ff6b6b] text-center mb-2" style={typography.serif}>
            {title}
          </Text>

          <Text className="text-on-surface-variant text-[13px] text-center mb-8 leading-relaxed" style={typography.regular}>
            {message}
          </Text>

          <View className="flex-row items-center gap-3 w-full">
            <TouchableOpacity
              onPress={onClose}
              className={`flex-1 py-3 rounded-xl border bg-surface-container border-outline`}
            >
              <Text className={`text-center uppercase tracking-widest text-[11px] text-on-surface`} style={typography.semiBold}>
                Dismiss
              </Text>
            </TouchableOpacity>

            {onRetry && (
              <TouchableOpacity
                onPress={() => {
                  onClose();
                  onRetry();
                }}
                className={`flex-1 py-3 rounded-xl border bg-[#dc2626] border-[#b91c1c]`}
              >
                <Text className={`text-center uppercase tracking-widest text-[11px] text-white`} style={typography.semiBold}>
                  Retry
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};
