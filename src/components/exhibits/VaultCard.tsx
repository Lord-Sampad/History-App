import React from 'react';
import { TouchableOpacity, Text } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Vault } from '../../types/vault';
import { CuratedArchiveCard } from '../cards/CuratedArchiveCard';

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
    <CuratedArchiveCard
      coverImage={vault.coverImage}
      fallbackIcon="museum"
      badgeIcon="lock"
      badgeText={vault.badge || 'Private Archive'}
      countText={`${itemCount} ${itemCount === 1 ? 'Relic' : 'Relics'}`}
      topActionIcon="edit"
      topActionLabel="Edit Cover"
      onTopActionPress={(e) => {
        e?.stopPropagation?.();
        onEditCover(vault.id);
      }}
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
          className="px-2.5 py-1 rounded-lg bg-surface-container/90 border border-primary/40 flex-row items-center gap-1 active:opacity-70"
        >
          <MaterialIcons name="photo" size={13} color="var(--color-primary)" />
          <Text className="text-[11px] font-semibold text-primary">Cover</Text>
        </TouchableOpacity>
      }
    />
  );
});
