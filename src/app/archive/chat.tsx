import React, { useEffect, useState, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useChatStore } from '../../store/useChatStore';
import { generateHistoricalResponse } from '../../services/geminiService';
import { fetchArtifact } from '../../services/metMuseumService';
import { ChatMessage } from '../../components/chat/ChatMessage';
import { ChatInputBar } from '../../components/chat/ChatInputBar';
import { SettingsModal } from '../../components/SettingsModal';
import { useWikiRouting } from '../../hooks/useWikiRouting';
import { typography } from '../../constants/typography';

export default function ArchiveChat() {
  const { prompt } = useLocalSearchParams();
  const router = useRouter();
  const { openWikiArticle } = useWikiRouting();
  const { messages, isThinking, addMessage, updateMessageArtifact, setThinking, startNewSession, settings } = useChatStore();
  const [inputText, setInputText] = useState('');
  const [isSettingsVisible, setIsSettingsVisible] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const sendMessage = async (text: string) => {
    if (!text.trim() || isThinking) return;
    
    setInputText('');
    addMessage({ role: 'user', content: text });
    setThinking(true);

    try {
      const historyPayload = messages.map(m => ({
        role: m.role,
        content: m.content
      }));
      
      const response = await generateHistoricalResponse(text, historyPayload, settings);
      
      const aiMsgId = addMessage({
        role: 'model',
        content: response.answer_text,
        wiki_references: response.wiki_references,
        action_chips: response.action_chips,
        era_keyword: response.era_keyword,
      });

      if (settings.fetchArtifacts && response.era_keyword) {
        const artifact = await fetchArtifact(response.era_keyword);
        if (artifact) {
          updateMessageArtifact(aiMsgId, artifact);
        }
      }
    } catch (error) {
      console.error(error);
      addMessage({ role: 'model', content: 'An error occurred while consulting the archives.' });
    } finally {
      setThinking(false);
    }
  };

  useEffect(() => {
    if (prompt && typeof prompt === 'string' && messages.length === 0) {
      sendMessage(prompt);
    }
  }, [prompt]);

  return (
    <View className="flex-1 bg-surface">
      {/* Header */}
      <View className="pt-12 pb-3 px-4 flex-row items-center justify-between border-b border-outline/30 bg-surface/95 z-40">
        <View className="flex-row items-center gap-3">
          <TouchableOpacity onPress={() => router.back()} className="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center border border-outline">
            <MaterialIcons name="arrow-back" size={20} color="#e9c176" />
          </TouchableOpacity>
          <View>
            <Text className="text-xl text-primary tracking-wide leading-tight" style={typography.serif}>Archive</Text>
            <View className="flex-row items-center gap-1.5 mt-0.5">
              <View className="w-1.5 h-1.5 rounded-full bg-primary" />
              <Text className="text-[10px] text-on-surface-variant uppercase tracking-wider" style={typography.medium}>
                Archival Intelligence • Connected
              </Text>
            </View>
          </View>
        </View>
        <View className="flex-row items-center gap-2">
          <TouchableOpacity 
            onPress={() => setIsSettingsVisible(true)}
            className="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center border border-outline"
          >
            <MaterialIcons name="tune" size={20} color="#d1c5b4" />
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={startNewSession}
            className="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center border border-outline"
          >
            <MaterialIcons name="delete-outline" size={20} color="#d1c5b4" />
          </TouchableOpacity>
        </View>
      </View>

      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          renderItem={({ item }) => (
            <ChatMessage 
              message={item} 
              onFollowUp={sendMessage}
              onWikiPress={openWikiArticle}
            />
          )}
          ListFooterComponent={isThinking ? (
            <View className="flex-row items-center gap-2 pl-1 mb-6">
              <View className="w-6 h-6 rounded-md bg-surface-container-high flex items-center justify-center border border-outline">
                <MaterialIcons name="auto-stories" size={15} color="#e9c176" />
              </View>
              <Text className="text-[11px] text-primary tracking-wider uppercase" style={typography.semiBold}>
                Consulting Archives...
              </Text>
            </View>
          ) : null}
        />

        <ChatInputBar
          value={inputText}
          onChangeText={setInputText}
          onSubmit={() => sendMessage(inputText)}
          isThinking={isThinking}
          gradientColors={['transparent', 'rgba(10, 10, 10, 0.9)', '#0a0a0a']}
          actionChips={messages.length > 0 ? messages[messages.length - 1].action_chips : []}
          onChipPress={(chip) => sendMessage(chip)}
        />
        
        {/* Spacer for Absolute Bottom Nav */}
        <View style={{ height: 72 }} />
      </KeyboardAvoidingView>
      
      {/* Settings Modal */}
      <SettingsModal visible={isSettingsVisible} onClose={() => setIsSettingsVisible(false)} />
    </View>
  );
}
