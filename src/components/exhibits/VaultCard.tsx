import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Image } from 'expo-image';
import { typography } from '../../constants/typography';
import { Vault } from '../../types/vault';

interface VaultCardProps {
  vault: Vault;
  onOpenVault: (vaultId: string) => void;
  onEditCover: (vaultId: string) => void;
  onDeleteVault?: (vaultId: string) => void;
}

export const VaultCard = React.memo(function VaultCard({
  vault,
  onOpenVault,
  onEditCover,
}: VaultCardProps) {
  const itemCount = vault.mediaIds?.length || 0;

  return (
    <TouchableOpacity
      onPress={() => onOpenVault(vault.id)}
      activeOpacity={0.88}
      className="group rounded-2xl overflow-hidden border border-outline/30 bg-surface-container-low shadow-xl mb-4"
    >
      <View className="relative h-44 w-full overflow-hidden bg-surface-container-high">
        {vault.coverImage ? (
          <Image
            source={{ uri: vault.coverImage }}
            className="w-full h-full"
            contentFit="cover"
            cachePolicy="memory-disk"
            transition={200}
          />
        ) : (
          <View className="w-full h-full items-center justify-center bg-surface-container">
            <MaterialIcons name="museum" size={40} color="var(--color-primary)" />
          </View>
        )}

        {/* Gradient overlay from bottom */}
        <LinearGradient
          colors={['transparent', 'rgba(10,10,12,0.65)', 'rgba(8,8,10,0.95)']}
          locations={[0.2, 0.65, 0.95]}
          className="absolute inset-0"
        />

        {/* Top Badges */}
        <View className="absolute top-3 left-3 flex-row items-center gap-2">
          <View className="px-2.5 py-1 rounded-full bg-surface-container-low border border-primary/40 flex-row items-center gap-1">
            <MaterialIcons name="lock" size={12} color="var(--color-primary)" />
            <Text className="text-[10px] font-semibold text-primary uppercase tracking-wider">
              {vault.badge || 'Private Archive'}
            </Text>
          </View>

          <View className="px-2.5 py-1 rounded-full bg-surface-container-low border border-outline/30">
            <Text className="text-[10px] text-on-surface font-medium">
              {itemCount} {itemCount === 1 ? 'Relic' : 'Relics'}
            </Text>
          </View>
        </View>

        {/* Top Right Quick Edit Cover Button */}
        <TouchableOpacity
          onPress={(e) => {
            e.stopPropagation?.();
            onEditCover(vault.id);
          }}
          activeOpacity={0.7}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-surface-container-low border border-outline/40 items-center justify-center"
          accessibilityLabel="Edit Cover"
        >
          <MaterialIcons name="edit" size={15} color="var(--color-primary)" />
        </TouchableOpacity>

        {/* Bottom Details */}
        <View className="absolute bottom-3 left-3 right-3 flex-row items-end justify-between">
          <View className="flex-1 pr-3">
            <Text className="text-primary text-[10px] uppercase tracking-wider font-semibold mb-0.5">
              Curated Vault
            </Text>
            <Text
              className="text-lg font-bold text-on-surface leading-tight drop-shadow-sm"
              style={typography.serif}
              numberOfLines={1}
            >
              {vault.name}
            </Text>
            {vault.description ? (
              <Text
                className="text-on-surface-variant text-xs mt-0.5"
                numberOfLines={1}
              >
                {vault.description}
              </Text>
            ) : null}
          </View>

          <TouchableOpacity
            onPress={(e) => {
              e.stopPropagation?.();
              onEditCover(vault.id);
            }}
            className="px-2.5 py-1 rounded-lg bg-surface-container/90 border border-primary/40 flex-row items-center gap-1 active:opacity-70"
          >
            <MaterialIcons name="photo" size={13} color="var(--color-primary)" />
            <Text className="text-[11px] font-semibold text-primary">Cover</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
});
