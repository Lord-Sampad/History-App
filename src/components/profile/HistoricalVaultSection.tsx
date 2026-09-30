import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons } from '@expo/vector-icons';
import { typography } from '../../constants/typography';
import { useAuthStore } from '../../store/useAuthStore';
import { useTheme } from '../../context/ThemeContext';

interface SavedArticleItem {
  title: string;
  savedAt: number;
}

const FEATURED_ARCHIVES = [
  {
    title: 'Julius Caesar',
    era: 'Classical Antiquity',
    icon: 'workspace-premium',
    snippet: 'Roman general and statesman who transformed the Roman Republic into an Empire.',
  },
  {
    title: 'Library of Alexandria',
    era: 'Hellenistic Egypt',
    icon: 'auto-stories',
    snippet: 'One of the largest and most significant libraries of the ancient world.',
  },
  {
    title: 'Ashoka the Great',
    era: 'Maurya Empire',
    icon: 'flare',
    snippet: 'Indian emperor of the Maurya Dynasty who promoted Buddhism and moral edicts.',
  },
  {
    title: 'Constantinople',
    era: 'Byzantine Empire',
    icon: 'museum',
    snippet: 'The historic capital of the Roman and Byzantine empires on the Bosphorus strait.',
  },
];

export function HistoricalVaultSection() {
  const router = useRouter();
  const { favoriteEmpire, refreshMetrics } = useAuthStore();
  const { colors } = useTheme();
  const [savedArticles, setSavedArticles] = useState<SavedArticleItem[]>([]);
  const [activeFilter, setActiveFilter] = useState<'all' | 'manuscripts' | 'codices'>('all');

  const loadSaved = async () => {
    try {
      if (typeof window !== 'undefined') {
        const metaStr = await AsyncStorage.getItem('savedWikiArticles_meta');
        if (metaStr) {
          const list = JSON.parse(metaStr);
          if (Array.isArray(list)) {
            setSavedArticles(list);
          }
        }
      }
    } catch (e) {
      console.warn('Failed to load saved vault articles:', e);
    }
  };

  useEffect(() => {
    loadSaved();
  }, []);

  const handleOpenArticle = (title: string) => {
    router.push(`/wiki/${encodeURIComponent(title)}` as any);
  };

  const handleRemoveArticle = async (title: string) => {
    try {
      const updated = savedArticles.filter((a) => a.title !== title);
      setSavedArticles(updated);
      await AsyncStorage.setItem('savedWikiArticles_meta', JSON.stringify(updated));
      await AsyncStorage.removeItem(`@wiki_article_content_${title}`);
      await refreshMetrics();
    } catch (e) {
      console.error('Failed to remove article from vault:', e);
    }
  };

  return (
    <View className="space-y-3">
      {/* Header */}
      <View className="flex-row justify-between items-baseline px-1">
        <View className="flex-row items-center gap-2">
          <MaterialIcons name="bookmark" size={18} color={favoriteEmpire.primaryColor} />
          <Text className="text-xl text-on-surface font-semibold" style={typography.serif}>
            Historical Vault
          </Text>
        </View>
        <Text className="text-xs text-primary font-medium">
          {savedArticles.length > 0 ? `${savedArticles.length} Saved` : '4 Featured'}
        </Text>
      </View>

      {/* Filter Chips */}
      <View className="flex-row gap-2 px-1">
        {[
          { id: 'all', label: 'All Scrolls' },
          { id: 'manuscripts', label: 'Manuscripts' },
          { id: 'codices', label: 'Curated Codices' },
        ].map((tab) => {
          const isSelected = activeFilter === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              onPress={() => setActiveFilter(tab.id as any)}
              activeOpacity={0.7}
              className={`px-3 py-1 rounded-full border ${
                isSelected
                  ? 'border-primary bg-primary/15'
                  : 'border-outline bg-surface-container'
              }`}
            >
              <Text
                className={`text-[11px] ${isSelected ? 'text-primary font-semibold' : 'text-on-surface-variant font-medium'}`}
                style={typography.medium}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Saved Articles List or Featured Vault Scrolls */}
      {savedArticles.length > 0 && activeFilter !== 'codices' ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 2, gap: 12, paddingVertical: 4 }}
        >
          {savedArticles.map((article) => {
            const dateStr = new Date(article.savedAt).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
            });

            return (
              <View
                key={article.title}
                className="w-56 bg-surface-container-low rounded-xl p-4 border border-outline justify-between relative shadow-lg"
              >
                <View>
                  <View className="flex-row items-center justify-between mb-2">
                    <View className="flex-row items-center gap-1.5">
                      <MaterialIcons name="auto-stories" size={14} color={favoriteEmpire.primaryColor} />
                      <Text className="text-[10px] uppercase tracking-wider text-primary font-medium">
                        Saved Codex
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => handleRemoveArticle(article.title)}
                      activeOpacity={0.7}
                      className="p-1 -mr-1"
                    >
                      <MaterialIcons name="close" size={14} color={colors.onSurfaceVariant} />
                    </TouchableOpacity>
                  </View>

                  <Text
                    className="text-sm text-on-surface font-semibold mb-1"
                    style={typography.medium}
                    numberOfLines={2}
                  >
                    {article.title}
                  </Text>
                  <Text className="text-[10px] text-on-surface-variant">
                    Inscribed: {dateStr}
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={() => handleOpenArticle(article.title)}
                  activeOpacity={0.8}
                  className="mt-3 py-2 px-3 rounded-lg flex-row items-center justify-center gap-1.5 border border-primary/40 bg-primary/10"
                >
                  <Text className="text-[11px] text-primary" style={typography.semiBold}>
                    Read Manuscript
                  </Text>
                  <MaterialIcons name="arrow-forward" size={13} color={favoriteEmpire.primaryColor} />
                </TouchableOpacity>
              </View>
            );
          })}
        </ScrollView>
      ) : (
        /* Curated Vault Codices */
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 2, gap: 12, paddingVertical: 4 }}
        >
          {FEATURED_ARCHIVES.map((item) => (
            <TouchableOpacity
              key={item.title}
              onPress={() => handleOpenArticle(item.title)}
              activeOpacity={0.85}
              className="w-56 bg-surface-container-low rounded-xl p-4 border border-outline justify-between shadow-lg"
            >
              <View>
                <View className="flex-row items-center justify-between mb-2">
                  <View
                    className="w-7 h-7 rounded-lg items-center justify-center border"
                    style={{
                      borderColor: favoriteEmpire.primaryColor,
                      backgroundColor: 'rgba(0,0,0,0.3)',
                    }}
                  >
                    <MaterialIcons
                      name={(item.icon as any) || 'auto-stories'}
                      size={15}
                      color={favoriteEmpire.primaryColor}
                    />
                  </View>
                  <Text className="text-[9px] text-on-surface-variant uppercase tracking-widest font-medium">
                    {item.era}
                  </Text>
                </View>

                <Text
                  className="text-sm text-on-surface font-semibold mb-1"
                  style={typography.serif}
                  numberOfLines={1}
                >
                  {item.title}
                </Text>
                <Text
                  className="text-[11px] text-on-surface-variant leading-relaxed"
                  numberOfLines={2}
                >
                  {item.snippet}
                </Text>
              </View>

              <View className="flex-row items-center justify-between pt-3 mt-3 border-t border-outline">
                <Text className="text-[10px] text-primary" style={typography.medium}>
                  Open Archive
                </Text>
                <MaterialIcons name="chevron-right" size={15} color={favoriteEmpire.primaryColor} />
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </View>
  );
}
