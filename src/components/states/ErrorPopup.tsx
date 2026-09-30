import { MaterialIcons } from '@expo/vector-icons';
import { Modal, Text, TouchableOpacity, View } from 'react-native';
import { typography } from '../../constants/typography';
import { useTheme } from '../../context/ThemeContext';

interface ErrorPopupProps {
  visible: boolean;
  title?: string;
  message: string;
  onClose: () => void;
  onRetry?: () => void;
}

export const ErrorPopup = ({ visible, title = "Temporal Anomaly", message, onClose, onRetry }: ErrorPopupProps) => {
  const { colors } = useTheme();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 justify-center items-center px-6 bg-[rgba(0,0,0,0.8)]">
        <View className="bg-surface-container-high rounded-2xl w-full max-w-sm p-6 border border-error/40 shadow-xl items-center">
          <View className="w-14 h-14 rounded-full bg-error-container/20 flex items-center justify-center border border-error/30 mb-4 shadow-sm">
            <MaterialIcons name="error-outline" size={28} color={colors.error} />
          </View>

          <Text className="text-xl text-error text-center mb-2" style={typography.serif}>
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
                className={`flex-1 py-3 rounded-xl border bg-error border-error`}
              >
                <Text className={`text-center uppercase tracking-widest text-[11px] text-on-error`} style={typography.semiBold}>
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
