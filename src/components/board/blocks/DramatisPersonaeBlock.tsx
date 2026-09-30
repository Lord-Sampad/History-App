import React from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useBoardStore } from '../../../store/useBoardStore';
import { typography } from '../../../constants/typography';
import { useTheme } from '../../../context/ThemeContext';

export interface PersonaProfile {
  initials: string;
  name: string;
  role: string;
  badge: string;
  badgeType?: 'target' | 'leader' | 'conspirator' | 'avenger';
}

interface DramatisPersonaeBlockProps {
  id: string;
  content: {
    title?: string;
    profiles?: PersonaProfile[];
  };
  isCompleted: boolean;
}

export const DramatisPersonaeBlock = React.memo(function DramatisPersonaeBlock({
  id,
  content,
  isCompleted,
}: DramatisPersonaeBlockProps) {
  const { colors } = useTheme();
  const updateBlock = useBoardStore((s) => s.updateBlock);

  const title = content.title || 'Dramatis Personae • Key Figures';
  const profiles: PersonaProfile[] = content.profiles || [];

  const getBadgeStyle = (type?: string) => {
    switch (type) {
      case 'target':
        return 'bg-red-500/20 text-red-400 border border-red-500/30';
      case 'leader':
        return 'bg-surface-container-high text-primary border border-primary/30';
      case 'conspirator':
        return 'bg-surface-container-high text-primary border border-primary/30';
      case 'avenger':
        return 'bg-primary/20 text-primary border border-primary/40';
      default:
        return 'bg-surface-container text-on-surface-variant border border-outline';
    }
  };

  if (isCompleted) {
    return (
      <View className="bg-surface-container-low rounded-xl p-4 border border-outline/30 space-y-3 my-3 shadow-md">
        <View className="flex-row items-center justify-between border-b border-outline/20 pb-2">
          <View className="flex-row items-center gap-2">
            <MaterialIcons name="groups" size={18} color={colors.primary} />
            <Text
              className="text-xs uppercase tracking-wider text-primary font-bold"
              style={typography.medium}
            >
              {title}
            </Text>
          </View>
          <Text className="text-[11px] text-on-surface-variant" style={typography.regular}>
            {profiles.length} Profiles
          </Text>
        </View>

        <View className="space-y-2">
          {profiles.map((p, idx) => (
            <View
              key={idx}
              className="flex-row items-center justify-between p-2 rounded-lg bg-surface-container/60 border border-outline/10"
            >
              <View className="flex-row items-center gap-2.5 flex-1 pr-2">
                <View className="w-9 h-9 rounded-lg bg-surface-container-high border border-outline/40 items-center justify-center">
                  <Text className="text-xs font-bold text-primary" style={typography.medium}>
                    {p.initials}
                  </Text>
                </View>
                <View className="flex-1">
                  <Text
                    className="text-sm font-semibold text-on-surface leading-tight"
                    style={typography.serif}
                    numberOfLines={1}
                  >
                    {p.name}
                  </Text>
                  <Text
                    className="text-[11px] text-on-surface-variant mt-0.5"
                    style={typography.regular}
                    numberOfLines={1}
                  >
                    {p.role}
                  </Text>
                </View>
              </View>

              <View className={`px-2 py-0.5 rounded ${getBadgeStyle(p.badgeType)}`}>
                <Text className="text-[10px] font-semibold" style={typography.medium}>
                  {p.badge}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    );
  }

  return (
    <View className="bg-surface-container-low p-3.5 rounded-xl border border-outline/40 space-y-3">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-1.5">
          <MaterialIcons name="groups" size={18} color={colors.primary} />
          <Text className="text-xs uppercase tracking-wider text-primary font-semibold">
            Dramatis Personae Profiles
          </Text>
        </View>
        <Text className="text-xs text-on-surface-variant">
          {profiles.length} Personas
        </Text>
      </View>

      <TextInput
        value={title}
        onChangeText={(text) => updateBlock(id, { ...content, title: text })}
        placeholder="Section Title"
        placeholderTextColor={colors.onSurfaceSubtle}
        className="w-full bg-surface-container text-on-surface px-3 py-1.5 rounded-lg border border-outline text-xs outline-none font-semibold"
      />

      <View className="space-y-2">
        {profiles.map((p, idx) => (
          <View key={idx} className="bg-surface-container p-2 rounded-lg border border-outline space-y-1.5">
            <View className="flex-row justify-between items-center">
              <Text className="text-xs font-semibold text-primary">Persona #{idx + 1}</Text>
              <TouchableOpacity
                onPress={() => {
                  const updated = profiles.filter((_, i) => i !== idx);
                  updateBlock(id, { ...content, profiles: updated });
                }}
              >
                <MaterialIcons name="delete-outline" size={16} color={colors.error} />
              </TouchableOpacity>
            </View>

            <View className="flex-row gap-2">
              <TextInput
                value={p.initials}
                onChangeText={(text) => {
                  const updated = [...profiles];
                  updated[idx] = { ...updated[idx], initials: text };
                  updateBlock(id, { ...content, profiles: updated });
                }}
                placeholder="Initials"
                placeholderTextColor={colors.onSurfaceSubtle}
                className="w-16 bg-surface-container-high text-on-surface px-2 py-1 rounded border border-outline text-xs text-center font-bold"
              />
              <TextInput
                value={p.name}
                onChangeText={(text) => {
                  const updated = [...profiles];
                  updated[idx] = { ...updated[idx], name: text };
                  updateBlock(id, { ...content, profiles: updated });
                }}
                placeholder="Full Name"
                placeholderTextColor={colors.onSurfaceSubtle}
                className="flex-1 bg-surface-container-high text-on-surface px-2 py-1 rounded border border-outline text-xs font-semibold"
              />
            </View>

            <View className="flex-row gap-2">
              <TextInput
                value={p.role}
                onChangeText={(text) => {
                  const updated = [...profiles];
                  updated[idx] = { ...updated[idx], role: text };
                  updateBlock(id, { ...content, profiles: updated });
                }}
                placeholder="Role / Title"
                placeholderTextColor={colors.onSurfaceSubtle}
                className="flex-1 bg-surface-container-high text-on-surface px-2 py-1 rounded border border-outline text-xs"
              />
              <TextInput
                value={p.badge}
                onChangeText={(text) => {
                  const updated = [...profiles];
                  updated[idx] = { ...updated[idx], badge: text };
                  updateBlock(id, { ...content, profiles: updated });
                }}
                placeholder="Badge (Leader/Target)"
                placeholderTextColor={colors.onSurfaceSubtle}
                className="w-28 bg-surface-container-high text-on-surface px-2 py-1 rounded border border-outline text-xs"
              />
            </View>
          </View>
        ))}

        <TouchableOpacity
          onPress={() => {
            const newPersona: PersonaProfile = {
              initials: 'NN',
              name: 'Historical Figure',
              role: 'Statesman / Scholar',
              badge: 'Key Figure',
              badgeType: 'leader',
            };
            updateBlock(id, { ...content, profiles: [...profiles, newPersona] });
          }}
          className="w-full py-2 bg-surface-container border border-dashed border-primary rounded-lg items-center"
        >
          <Text className="text-xs font-semibold text-primary">+ Add Persona Profile</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
});
