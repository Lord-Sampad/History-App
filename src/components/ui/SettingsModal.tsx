import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, Switch } from 'react-native';
import { PopupDialog } from './PopupDialog';
import { useChatStore } from '../../store/useChatStore';
import { typography } from '../../constants/typography';
import { MaterialIcons } from '@expo/vector-icons';

interface SettingsModalProps {
  visible: boolean;
  onClose: () => void;
}

export const SettingsModal = ({ visible, onClose }: SettingsModalProps) => {
  const { settings, updateSettings } = useChatStore();
  const [localSettings, setLocalSettings] = React.useState(settings);
  const [prevVisible, setPrevVisible] = React.useState(visible);

  if (visible && !prevVisible) {
    setPrevVisible(true);
    setLocalSettings(settings);
  } else if (!visible && prevVisible) {
    setPrevVisible(false);
  }

  const handleSave = () => {
    updateSettings(localSettings);
    onClose();
  };

  const renderSegment = (
    label: string, 
    value: string, 
    options: { label: string, value: string }[], 
    onChange: (val: any) => void
  ) => (
    <View className="mb-5">
      <Text className="text-on-surface text-sm mb-2 uppercase tracking-widest opacity-80" style={typography.medium}>
        {label}
      </Text>
      <View className="flex-row items-center bg-surface-container rounded-lg p-1 border border-outline flex-wrap">
        {options.map(opt => {
          const isSelected = value === opt.value;
          return (
            <TouchableOpacity
              key={opt.value}
              onPress={() => onChange(opt.value)}
              className={`flex-1 py-2 items-center justify-center rounded-md ${isSelected ? 'bg-primary' : 'bg-transparent'}`}
            >
              <Text 
                className={`text-[10px] uppercase tracking-wider ${isSelected ? 'text-on-primary' : 'text-on-surface-variant'}`}
                style={isSelected ? typography.semiBold : typography.medium}
              >
                {opt.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );

  return (
    <PopupDialog visible={visible} onClose={onClose}>
      <View className="flex-row items-center justify-center mb-6 gap-2.5">
        <View className="w-8 h-8 rounded-xl bg-purple-500/15 border border-purple-500/35 items-center justify-center shadow-sm">
          <MaterialIcons name="tune" size={18} color="#c084fc" />
        </View>
        <Text className="text-xl text-primary text-center" style={typography.serif}>
          Response Tuning
        </Text>
      </View>
      
      <ScrollView className="max-h-[400px] w-full" showsVerticalScrollIndicator={false}>
        {renderSegment('Depth & Format', localSettings.responseDepth, [
          { label: 'Standard', value: 'standard' },
          { label: 'TL;DR', value: 'tldr' },
          { label: 'ELI5', value: 'eli5' },
          { label: 'Deep Dive', value: 'deep_dive' },
        ], (val) => setLocalSettings((prev: typeof localSettings) => ({ ...prev, responseDepth: val })))}

        {renderSegment('Historical Tone', localSettings.responseTone, [
          { label: 'Neutral', value: 'neutral' },
          { label: 'Academic', value: 'academic' },
          { label: 'Storyteller', value: 'storyteller' },
        ], (val) => setLocalSettings((prev: typeof localSettings) => ({ ...prev, responseTone: val })))}

        <View className="flex-row items-center justify-between mt-2 mb-4 bg-surface-container p-3 rounded-lg border border-outline">
          <View className="flex-1 pr-4">
            <Text className="text-on-surface text-sm mb-1" style={typography.medium}>
              Fetch Visual Artifacts
            </Text>
            <Text className="text-on-surface-variant text-[10px] leading-tight" style={typography.regular}>
              Automatically query the Met Museum API for related historical artifacts.
            </Text>
          </View>
          <Switch 
            value={localSettings.fetchArtifacts} 
            onValueChange={(val) => setLocalSettings((prev: typeof localSettings) => ({ ...prev, fetchArtifacts: val }))}
            trackColor={{ false: '#262626', true: '#f59e0b' }}
            thumbColor={localSettings.fetchArtifacts ? '#fbbf24' : '#737373'}
          />
        </View>

        <View className="mt-2 mb-2">
          <TouchableOpacity 
            onPress={handleSave}
            className="w-full py-3 rounded-lg bg-primary border border-primary"
          >
            <Text className="text-[#0a0a0a] text-center uppercase tracking-widest text-[11px]" style={typography.semiBold}>Save Changes</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </PopupDialog>
  );
};
