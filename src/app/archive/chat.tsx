import { MaterialIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Text, TouchableOpacity, View, ScrollView } from 'react-native';
import { ChatInputBar } from '../../components/chat/ChatInputBar';
import { ChatMessage } from '../../components/chat/ChatMessage';
import { MessageBox } from '../../components/MessageBox';
import { SettingsModal } from '../../components/SettingsModal';
import { TopAppBar } from '../../components/TopAppBar';
import { PopupDialog } from '../../components/PopupDialog';
import { typography } from '../../constants/typography';
import { useWikiRouting } from '../../hooks/useWikiRouting';
import { generateHistoricalResponse } from '../../services/geminiService';
import { fetchArtifact } from '../../services/metMuseumService';
import { useChatStore } from '../../store/useChatStore';

export default function ArchiveChat() {
  const router = useRouter();
  const { openWikiArticle } = useWikiRouting();
  const { messages, currentSessionId, sessions, deleteSession, togglePinSession, toggleSaveMessage, isThinking, addMessage, updateMessageArtifact, setThinking, startNewSession, settings, pendingPrompt, pendingReference, clearPending } = useChatStore();
  const [inputText, setInputText] = useState('');
  const [isSettingsVisible, setIsSettingsVisible] = useState(false);
  const [isDeleteConfirmVisible, setIsDeleteConfirmVisible] = useState(false);
  const [isContextModalVisible, setIsContextModalVisible] = useState(false);
  const [referenceContext, setReferenceContext] = useState<string | null>(null);
  const [collapsedMessageIds, setCollapsedMessageIds] = useState<Set<string>>(new Set());
  const flatListRef = useRef<FlatList>(null);

  const toggleCollapse = (id: string) => {
    setCollapsedMessageIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      return newSet;
    });
  };

  const currentSession = sessions.find(s => s.id === currentSessionId);
  const isPinned = currentSession?.isPinned || false;

  const sendMessage = async (text: string, directReferenceContext?: string) => {
    const currentRefContext = directReferenceContext || referenceContext;
    if ((!text.trim() && !currentRefContext) || isThinking) return;

    const finalContent = currentRefContext ? `[Referencing: "${currentRefContext}"]\n\n${text}` : text;
    setReferenceContext(null);
    setInputText('');
    addMessage({ role: 'user', content: finalContent });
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
    if (messages.length === 0) {
      if (pendingPrompt && typeof pendingPrompt === 'string') {
        sendMessage(pendingPrompt, typeof pendingReference === 'string' ? pendingReference : undefined);
        clearPending();
      } else if (pendingReference && typeof pendingReference === 'string') {
        setReferenceContext(pendingReference);
        clearPending();
      }
    }
  }, [pendingPrompt, pendingReference, messages.length]);

  return (
    <View className="flex-1 bg-surface">
      {/* Header */}
      <TopAppBar
        containerClassName="pt-4 pb-3 px-4 flex-row items-center justify-between border-b border-outline/30 bg-surface-container-low z-40"
        leftIcon={
          <TouchableOpacity onPress={() => router.back()} className="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center border border-outline">
            <MaterialIcons name="arrow-back" size={20} color="#e9c176" />
          </TouchableOpacity>
        }
        title={
          <View>
            <Text className="text-xl text-primary tracking-wide leading-tight" style={typography.serif}>Archive</Text>
            <View className="flex-row items-center gap-1.5 mt-0.5">
              <View className="w-1.5 h-1.5 rounded-full bg-primary" />
              <Text className="text-[10px] text-on-surface-variant uppercase tracking-wider" style={typography.medium}>
                Archival Intelligence • Connected
              </Text>
            </View>
          </View>
        }
        rightAction={
          <View className="flex-row items-center gap-2">
            {currentSessionId && (
              <TouchableOpacity
                onPress={() => togglePinSession(currentSessionId)}
                className={`w-9 h-9 rounded-lg flex items-center justify-center border ${isPinned ? 'bg-primary/20 border-primary/50' : 'bg-surface-container border-outline'}`}
              >
                <MaterialIcons name="push-pin" size={18} color={isPinned ? "#e9c176" : "#d1c5b4"} style={isPinned ? {} : { transform: [{ rotate: '45deg' }] }} />
              </TouchableOpacity>
            )}
            <TouchableOpacity
              onPress={() => setIsSettingsVisible(true)}
              className="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center border border-outline"
            >
              <MaterialIcons name="tune" size={20} color="#d1c5b4" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setIsDeleteConfirmVisible(true)}
              className="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center border border-outline"
            >
              <MaterialIcons name="delete-outline" size={20} color="#d1c5b4" />
            </TouchableOpacity>
          </View>
        }
      />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, paddingBottom: 180 }}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          renderItem={({ item, index }) => {
            const prevItem = index > 0 ? messages[index - 1] : null;
            const isHidden = item.role === 'model' && prevItem?.role === 'user' && collapsedMessageIds.has(prevItem.id);

            return (
              <ChatMessage
                message={item}
                onFollowUp={(text, contextPreview) => {
                  setInputText(text);
                  if (contextPreview) setReferenceContext(contextPreview);
                }}
                onWikiPress={openWikiArticle}
                isCollapsed={collapsedMessageIds.has(item.id)}
                onToggleCollapse={() => toggleCollapse(item.id)}
                isHidden={isHidden}
                onToggleSave={() => currentSessionId && toggleSaveMessage(currentSessionId, item.id)}
              />
            );
          }}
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

        <View className="absolute bottom-0 left-0 right-0" pointerEvents="box-none">
          <ChatInputBar
            value={inputText}
            onChangeText={setInputText}
            onSubmit={() => sendMessage(inputText)}
            isThinking={isThinking}
            gradientColors={['rgba(19, 19, 19, 0)', 'rgba(19, 19, 19, 0.95)', '#131313']}
            actionChips={messages.length > 0 ? messages[messages.length - 1].action_chips : []}
            onChipPress={(chip) => setInputText(chip)}
            onAddContext={() => setIsContextModalVisible(true)}
            referenceContext={referenceContext}
            onClearReference={() => setReferenceContext(null)}
            bottomInset={88}
          />
        </View>
      </KeyboardAvoidingView>

      {/* Settings Modal */}
      <SettingsModal visible={isSettingsVisible} onClose={() => setIsSettingsVisible(false)} />
      
      {/* Delete Confirmation */}
      <MessageBox
        visible={isDeleteConfirmVisible}
        title="Delete Record"
        message="Are you sure you want to permanently delete this chat session? This action cannot be undone."
        icon="delete-outline"
        onClose={() => setIsDeleteConfirmVisible(false)}
        actions={[
          {
            label: "Cancel",
            onPress: () => setIsDeleteConfirmVisible(false),
            style: "cancel"
          },
          {
            label: "Delete",
            onPress: () => {
              setIsDeleteConfirmVisible(false);
              if (currentSessionId) {
                deleteSession(currentSessionId);
              } else {
                startNewSession();
              }
              router.back();
            },
            style: "destructive"
          }
        ]}
      />

      {/* Context Modal */}
      <PopupDialog
        visible={isContextModalVisible}
        onClose={() => setIsContextModalVisible(false)}
        title="Add Context from Chat"
      >
        <ScrollView className="max-h-[60vh]" showsVerticalScrollIndicator={false}>
          {messages.filter(m => m.role === 'model').length === 0 && (
            <Text className="text-on-surface-variant text-center my-4" style={typography.regular}>
              No archival responses to reference yet.
            </Text>
          )}
          {messages.filter(m => m.role === 'model').map((msg, idx) => (
            <TouchableOpacity 
              key={idx}
              onPress={() => {
                const preview = msg.content.length > 80 ? msg.content.substring(0, 80) + '...' : msg.content;
                setReferenceContext(preview);
                setIsContextModalVisible(false);
              }}
              className="p-3 mb-3 rounded-lg bg-surface-container border border-outline/30"
            >
              <Text className="text-[10px] text-primary uppercase mb-1" style={typography.semiBold}>
                Archival Response
              </Text>
              <Text className="text-on-surface text-xs" numberOfLines={3} style={typography.regular}>
                {msg.content.replace(/### /g, '')}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </PopupDialog>
    </View>
  );
}
