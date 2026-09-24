import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Text, TouchableOpacity, View, ScrollView } from 'react-native';
import { ChatInputBar } from '../../components/chat/ChatInputBar';
import { ChatMessage } from '../../components/chat/ChatMessage';
import { ThinkingIndicator } from '../../components/chat/ThinkingIndicator';
import { IconButton } from '../../components/ui/IconButton';
import { MessageBox } from '../../components/ui/MessageBox';
import { SettingsModal } from '../../components/ui/SettingsModal';
import { TopAppBar } from '../../components/layout/TopAppBar';
import { PopupDialog } from '../../components/ui/PopupDialog';
import { SearchingLoadingState } from '../../components/states/SearchingLoadingState';
import { useWikiRouting } from '../../hooks/useWikiRouting';
import { typography } from '../../constants/typography';
import { generateHistoricalResponse } from '../../services/geminiService';
import { fetchArtifact } from '../../services/metMuseumService';
import { useChatStore } from '../../store/useChatStore';

export default function ArchiveChat() {
  const router = useRouter();
  const { openWikiArticle } = useWikiRouting();

  // Selective store subscriptions to prevent re-rendering entire screen on store mutations
  const messages = useChatStore((state) => state.messages);
  const currentSessionId = useChatStore((state) => state.currentSessionId);
  const sessions = useChatStore((state) => state.sessions);
  const deleteSession = useChatStore((state) => state.deleteSession);
  const togglePinSession = useChatStore((state) => state.togglePinSession);
  const toggleSaveMessage = useChatStore((state) => state.toggleSaveMessage);
  const isThinking = useChatStore((state) => state.isThinking);
  const addMessage = useChatStore((state) => state.addMessage);
  const updateMessageArtifact = useChatStore((state) => state.updateMessageArtifact);
  const setThinking = useChatStore((state) => state.setThinking);
  const startNewSession = useChatStore((state) => state.startNewSession);
  const settings = useChatStore((state) => state.settings);
  const pendingPrompt = useChatStore((state) => state.pendingPrompt);
  const pendingReference = useChatStore((state) => state.pendingReference);
  const clearPending = useChatStore((state) => state.clearPending);

  const [inputText, setInputText] = useState('');
  const [isSettingsVisible, setIsSettingsVisible] = useState(false);
  const [isDeleteConfirmVisible, setIsDeleteConfirmVisible] = useState(false);
  const [isContextModalVisible, setIsContextModalVisible] = useState(false);
  const [referenceContext, setReferenceContext] = useState<string | null>(null);
  const [collapsedMessageIds, setCollapsedMessageIds] = useState<Set<string>>(new Set());
  const flatListRef = useRef<FlatList>(null);

  const toggleCollapse = useCallback((id: string) => {
    setCollapsedMessageIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      return newSet;
    });
  }, []);

  const handleFollowUp = useCallback((text: string, contextPreview?: string) => {
    setInputText(text);
    if (contextPreview) setReferenceContext(contextPreview);
  }, []);

  const handleToggleSave = useCallback((messageId: string) => {
    if (currentSessionId) {
      toggleSaveMessage(currentSessionId, messageId);
    }
  }, [currentSessionId, toggleSaveMessage]);

  const currentSession = sessions.find(s => s.id === currentSessionId);
  const isPinned = currentSession?.isPinned || false;

  const sendMessage = useCallback(async (text: string, directReferenceContext?: string) => {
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

      const response = await generateHistoricalResponse(finalContent, historyPayload, settings);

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
  }, [referenceContext, isThinking, addMessage, setThinking, messages, settings, updateMessageArtifact]);

  useEffect(() => {
    if (messages.length === 0) {
      if (pendingPrompt && typeof pendingPrompt === 'string') {
        const prompt = pendingPrompt;
        const ref = typeof pendingReference === 'string' ? pendingReference : undefined;
        clearPending();
        const timer = setTimeout(() => {
          sendMessage(prompt, ref);
        }, 0);
        return () => clearTimeout(timer);
      } else if (pendingReference && typeof pendingReference === 'string') {
        const ref = pendingReference;
        clearPending();
        const timer = setTimeout(() => {
          setReferenceContext(ref);
        }, 0);
        return () => clearTimeout(timer);
      }
    }
  }, [pendingPrompt, pendingReference, messages.length, clearPending, sendMessage]);

  const actionChips = useMemo(
    () => (messages.length > 0 ? messages[messages.length - 1].action_chips ?? [] : []),
    [messages]
  );

  const renderItem = useCallback(({ item, index }: { item: any; index: number }) => {
    const prevItem = index > 0 ? messages[index - 1] : null;
    const isHidden = item.role === 'model' && prevItem?.role === 'user' && collapsedMessageIds.has(prevItem.id);

    return (
      <ChatMessage
        message={item}
        onFollowUp={handleFollowUp}
        onWikiPress={openWikiArticle}
        isCollapsed={collapsedMessageIds.has(item.id)}
        onToggleCollapse={() => toggleCollapse(item.id)}
        isHidden={isHidden}
        onToggleSave={() => handleToggleSave(item.id)}
      />
    );
  }, [messages, collapsedMessageIds, handleFollowUp, openWikiArticle, toggleCollapse, handleToggleSave]);

  return (
    <View className="flex-1 bg-surface">
      {/* Header */}
      <TopAppBar
        containerClassName="pt-4 pb-3 px-4 flex-row items-center justify-between border-b border-outline/30 bg-surface-container-low z-40"
        leftIcon={
          <TouchableOpacity
            onPress={() => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace('/archive');
              }
            }}
            className="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center border border-outline"
          >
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
              <IconButton
                icon="push-pin"
                onPress={() => togglePinSession(currentSessionId)}
                active={isPinned}
                size={18}
              />
            )}
            <IconButton icon="tune" onPress={() => setIsSettingsVisible(true)} />
            <IconButton icon="delete-outline" onPress={() => setIsDeleteConfirmVisible(true)} />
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
          contentContainerStyle={{ padding: 16, paddingBottom: 180, flexGrow: 1 }}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          renderItem={renderItem}
          ListEmptyComponent={
            isThinking ? (
              <SearchingLoadingState
                title="Consulting the Oracle..."
                subtitle="Synthesizing historical codices, papyri, and primary sources..."
                size={170}
                className="mt-12"
              />
            ) : null
          }
          ListFooterComponent={isThinking && messages.length > 0 ? <ThinkingIndicator /> : null}
        />

        <View className="absolute bottom-0 left-0 right-0" pointerEvents="box-none">
          <ChatInputBar
            value={inputText}
            onChangeText={setInputText}
            onSubmit={() => sendMessage(inputText)}
            isThinking={isThinking}
            gradientColors={['rgba(19, 19, 19, 0)', 'rgba(19, 19, 19, 0.95)', '#131313']}
            actionChips={actionChips}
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
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace('/archive');
              }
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
