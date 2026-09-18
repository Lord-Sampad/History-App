import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, Switch } from 'react-native';
import { PopupDialog } from './PopupDialog';
import { useChatStore } from '../store/useChatStore';
import { typography } from '../constants/typography';
import { MaterialIcons } from '@expo/vector-icons';

interface SettingsModalProps {
  visible: boolean;
  onClose: () => void;
}

export const SettingsModal = ({ visible, onClose }: SettingsModalProps) => {
  const { settings, updateSettings } = useChatStore();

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
      <View className="flex-row items-center justify-center mb-6 gap-2">
        <MaterialIcons name="tune" size={24} color="#e9c176" />
        <Text className="text-xl text-primary text-center" style={typography.serif}>
          Response Tuning
        </Text>
      </View>
      
      <ScrollView className="max-h-[400px] w-full" showsVerticalScrollIndicator={false}>
        {renderSegment('Depth & Format', settings.responseDepth, [
          { label: 'Standard', value: 'standard' },
          { label: 'TL;DR', value: 'tldr' },
          { label: 'ELI5', value: 'eli5' },
          { label: 'Deep Dive', value: 'deep_dive' },
        ], (val) => updateSettings({ responseDepth: val }))}

        {renderSegment('Historical Tone', settings.responseTone, [
          { label: 'Neutral', value: 'neutral' },
          { label: 'Academic', value: 'academic' },
          { label: 'Storyteller', value: 'storyteller' },
        ], (val) => updateSettings({ responseTone: val }))}

        <View className="flex-row items-center justify-between mt-2 mb-2 bg-surface-container p-3 rounded-lg border border-outline">
          <View className="flex-1 pr-4">
            <Text className="text-on-surface text-sm mb-1" style={typography.medium}>
              Fetch Visual Artifacts
            </Text>
            <Text className="text-on-surface-variant text-[10px] leading-tight" style={typography.regular}>
              Automatically query the Met Museum API for related historical artifacts.
            </Text>
          </View>
          <Switch 
            value={settings.fetchArtifacts} 
            onValueChange={(val) => updateSettings({ fetchArtifacts: val })}
            trackColor={{ false: '#3f3f3f', true: '#e9c176' }}
            thumbColor={settings.fetchArtifacts ? '#4e3700' : '#d1c5b4'}
          />
        </View>
      </ScrollView>
    </PopupDialog>
  );
};
