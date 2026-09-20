import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { ChatInputBar } from '../../components/chat/ChatInputBar';
import { PopupDialog } from '../../components/PopupDialog';
import { SettingsModal } from '../../components/SettingsModal';
import { AnimatedEmptyState as EmptyState } from '../../components/states/AnimatedEmptyState';
import { TopAppBar } from '../../components/TopAppBar';
import { typography } from '../../constants/typography';
import { useChatStore } from '../../store/useChatStore';

import { CompactCard } from '../../components/CompactCard';
import { ItemCard } from '../../components/ItemCard';

export default function ArchiveEmptyState() {
  const router = useRouter();
  const [inputText, setInputText] = useState('');
  const [isHistoryVisible, setIsHistoryVisible] = useState(false);
  const [isSettingsVisible, setIsSettingsVisible] = useState(false);
  const { startNewSession, loadSession, sessions, togglePinSession } = useChatStore();
  const pinnedSessions = sessions.filter(s => s.isPinned);
  const savedMessages = sessions.flatMap(session =>
    session.messages
      .filter(msg => msg.isSaved)
      .map(msg => ({ session, msg }))
  );

  const startChat = (prompt: string) => {
    if (!prompt.trim()) return;
    startNewSession();
    setInputText('');
    router.push({
      pathname: '/archive/chat',
      params: { prompt },
    });
  };

  return (
    <View className="flex-1 bg-surface-container-low">
      <TopAppBar
        title="THE NOCTURNE ARCHIVES"
        rightAction={
          <View className="flex-row items-center gap-2">
            <TouchableOpacity
              onPress={() => setIsHistoryVisible(true)}
              className="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center border border-outline"
            >
              <MaterialIcons name="history" size={20} color="#d1c5b4" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setIsSettingsVisible(true)}
              className="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center border border-outline"
            >
              <MaterialIcons name="tune" size={20} color="#d1c5b4" />
            </TouchableOpacity>
          </View>
        }
      />

      <ScrollView className="flex-1 px-4 pt-6" contentContainerStyle={{ paddingBottom: 150 }}>
        {/* Hero Section */}
        <View className="flex-row items-center pt-2 mb-8 gap-4 px-1">
          <View className="relative flex items-center justify-center">
            <View className="absolute w-16 h-16 rounded-full bg-primary opacity-10" />
            <View className="w-12 h-12 rounded-2xl bg-surface-container-low border border-primary flex items-center justify-center" style={{ borderColor: 'rgba(233, 193, 118, 0.4)' }}>
              <View className="w-9 h-9 rounded-xl bg-surface-container flex items-center justify-center border border-outline">
                <MaterialIcons name="explore" size={20} color="#e9c176" />
              </View>
            </View>
          </View>

          <View className="flex-1 flex-col">
            <Text className="text-[9px] uppercase tracking-widest text-primary opacity-80 mb-0.5" style={typography.medium}>
              Archival Synthesis Oracle
            </Text>
            <Text className="text-[20px] text-primary tracking-tight mb-1" style={typography.serif}>
              Inquire of the Archives
            </Text>
            <Text className="text-[11px] leading-relaxed text-on-surface-variant" style={typography.regular}>
              Engage with synthesis trained on verified codices, primary papyri, and peer-accredited historiography.
            </Text>
          </View>
        </View>

        {/* Pinned Archives */}
        {pinnedSessions.length > 0 ? (
          <View className="flex flex-col gap-2.5 mb-6">
            <View className="flex-row items-center justify-between px-1 mb-2">
              <View className="flex-row items-center gap-1.5">
                <MaterialIcons name="push-pin" size={15} color="#e9c176" />
                <Text className="text-[11px] text-[#e9c176] uppercase tracking-wider font-semibold" style={typography.semiBold}>
                  Pinned Archives
                </Text>
              </View>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row pb-2">
              {pinnedSessions.map((session) => (
                <ItemCard
                  key={session.id}
                  title={session.title}
                  subtitle={new Date(session.timestamp).toLocaleDateString()}
                  icon="history-edu"
                  rightIcon="close"
                  onRightIconPress={() => togglePinSession(session.id)}
                  onPress={() => {
                    loadSession(session.id);
                    router.push('/archive/chat');
                  }}
                />
              ))}
            </ScrollView>
          </View>
        ) : (
          <EmptyState
            title="The Vault is Empty"
            description="You haven't pinned any archival records yet. Inquire of the archives and tap the pin icon to save them here."
            source={require('../../../assets/images/archive_empty.jpg')}
          />
        )}

        {/* Saved Messages */}
        {savedMessages.length > 0 && (
          <View className="flex flex-col gap-2.5 mb-6 mt-4">
            <View className="flex-row items-center justify-between px-1 mb-2">
              <View className="flex-row items-center gap-1.5">
                <MaterialIcons name="bookmark" size={15} color="#e9c176" />
                <Text className="text-[11px] text-[#e9c176] uppercase tracking-wider font-semibold" style={typography.semiBold}>
                  Saved Responses
                </Text>
              </View>
            </View>

            {savedMessages.map(({ session, msg }) => (
              <CompactCard
                key={msg.id}
                item={{
                  text: msg.content.replace(/### /g, ''),
                  title: msg.era_keyword || 'Archival Synthesis',
                  year: msg.artifact ? parseInt(msg.artifact.objectDate) || undefined : undefined
                } as any}
                buttonText="View in Chat"
                onReadMore={() => {
                  loadSession(session.id);
                  router.push('/archive/chat');
                }}
              />
            ))}
          </View>
        )}
      </ScrollView>

      <View className="absolute bottom-0 left-0 right-0" pointerEvents="box-none">
        <ChatInputBar
          value={inputText}
          onChangeText={setInputText}
          onSubmit={() => startChat(inputText)}
          gradientColors={['rgba(21, 21, 21, 0)', 'rgba(21, 21, 21, 0.95)', '#151515']}
          bottomInset={88}
        />
      </View>

      {/* History Modal */}
      <PopupDialog visible={isHistoryVisible} onClose={() => setIsHistoryVisible(false)}>
        <Text className="text-xl text-primary mb-4 text-center" style={typography.serif}>Archival Records</Text>
        <ScrollView className="max-h-64 w-full">
          {sessions.length === 0 ? (
            <Text className="text-on-surface-variant text-center my-4" style={typography.regular}>
              No past inquiries found.
            </Text>
          ) : (
            sessions.map((session) => (
              <TouchableOpacity
                key={session.id}
                onPress={() => {
                  loadSession(session.id);
                  setIsHistoryVisible(false);
                  router.push('/archive/chat');
                }}
                className="w-full bg-surface-container-low p-3 rounded-lg border border-outline mb-2 flex-row items-center justify-between"
              >
                <View className="flex-1 mr-3">
                  <Text className="text-on-surface text-sm mb-1" style={typography.medium} numberOfLines={1}>
                    {session.title}
                  </Text>
                  <Text className="text-on-surface-variant text-[10px]" style={typography.regular}>
                    {new Date(session.timestamp).toLocaleDateString()}
                  </Text>
                </View>
                <MaterialIcons name="chevron-right" size={16} color="#9a8f80" />
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      </PopupDialog>

      {/* Settings Modal */}
      <SettingsModal visible={isSettingsVisible} onClose={() => setIsSettingsVisible(false)} />
    </View>
  );
}
