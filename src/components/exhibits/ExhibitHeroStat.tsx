import React from 'react';
import { View, Text } from 'react-native';
import { typography } from '../../constants/typography';

interface ExhibitHeroStatProps {
  totalArtifacts: number;
  totalVaults: number;
}

export const ExhibitHeroStat = React.memo(function ExhibitHeroStat({
  totalArtifacts,
  totalVaults,
}: ExhibitHeroStatProps) {
  return (
    <View className="flex-row items-end justify-between pt-1 pb-2 border-b border-outline/20">
      <View>
        <Text
          className="text-primary text-[11px] uppercase tracking-widest font-semibold mb-0.5"
          style={typography.semiBold}
        >
          Imperial & Antiquarian Media
        </Text>
        <Text
          className="text-2xl font-bold text-on-surface leading-tight"
          style={typography.serif}
        >
          Master Archives
        </Text>
      </View>

      <View className="items-end mb-1">
        <Text className="text-primary text-xs font-semibold">
          {totalVaults} {totalVaults === 1 ? 'Vault' : 'Vaults'}
        </Text>
        <Text className="text-on-surface-subtle text-[11px]">
          {totalArtifacts} {totalArtifacts === 1 ? 'Artifact' : 'Artifacts'}
        </Text>
      </View>
    </View>
  );
});
