import React from 'react';
import { TouchableOpacity, Text } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Vault } from '../../types/vault';
import { CuratedArchiveCard } from '../cards/CuratedArchiveCard';
import { useTheme } from '../../context/ThemeContext';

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
  onDeleteVault,
}: VaultCardProps) {
  const { colors } = useTheme();
  const itemCount = vault.mediaIds?.length || 0;

  return (
    <CuratedArchiveCard
      coverImage={vault.coverImage}
      fallbackIcon="museum"
      badgeIcon="lock"
      badgeText={vault.badge || 'Private Archive'}
      countText={`${itemCount} ${itemCount === 1 ? 'Relic' : 'Relics'}`}
      topActionIcon={onDeleteVault ? 'delete-outline' : undefined}
      topActionLabel="Delete vault"
      onTopActionPress={
        onDeleteVault
          ? (e) => {
              e?.stopPropagation?.();
              onDeleteVault(vault.id);
            }
          : undefined
      }
      categoryLabel="Curated Vault"
      title={vault.name}
      subtitle={vault.description}
      onPress={() => onOpenVault(vault.id)}
      bottomAction={
        <TouchableOpacity
          onPress={(e) => {
            e?.stopPropagation?.();
            onEditCover(vault.id);
          }}
          className="px-2.5 py-1 rounded-lg border border-primary/50 flex-row items-center gap-1 active:opacity-70 shadow-md"
          style={{ backgroundColor: 'rgba(18, 18, 22, 0.90)' }}
          accessibilityLabel="Edit vault cover image"
        >
          <MaterialIcons name="photo" size={13} color={colors.primary} />
          <Text className="text-[11px] font-semibold text-primary">Cover</Text>
        </TouchableOpacity>
      }
    />
  );
});
