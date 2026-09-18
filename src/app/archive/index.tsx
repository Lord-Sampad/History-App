import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { TopAppBar } from '../../components/TopAppBar';
import { PopupDialog } from '../../components/PopupDialog';
import { SettingsModal } from '../../components/SettingsModal';
import { ChatInputBar } from '../../components/chat/ChatInputBar';
import { typography } from '../../constants/typography';
import { useChatStore } from '../../store/useChatStore';

const INQUIRIES = [
  { icon: 'account-balance', title: 'Antiquity & Classical', query: 'What institutional fractures precipitated the Crisis of the Third Century?' },
  { icon: 'history-edu', title: 'Archival Synthesis', query: 'Compare military logistics in Hannibal\'s Alpine crossing vs. Caesar\'s Gallic campaigns.' },
  { icon: 'security', title: 'Medieval & Renaissance', query: 'Examine Venetian naval hegemony during the Fourth Crusade.' },
  { icon: 'museum', title: 'Material Culture', query: 'Deconstruct the metallurgical trade routes of the Mediterranean Bronze Age.' },
];

export default function ArchiveEmptyState() {
  const router = useRouter();
  const [inputText, setInputText] = useState('');
  const [isHistoryVisible, setIsHistoryVisible] = useState(false);
  const [isSettingsVisible, setIsSettingsVisible] = useState(false);
  const { startNewSession, loadSession, sessions } = useChatStore();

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

      <ScrollView className="flex-1 px-4 pt-6">
        {/* Hero Section */}
        <View className="flex flex-col items-center text-center pt-2 mb-8">
          <View className="relative mb-4 flex items-center justify-center">
            <View className="absolute w-20 h-20 rounded-full bg-primary opacity-10" />
            <View className="w-16 h-16 rounded-2xl bg-surface-container-low border border-primary flex items-center justify-center" style={{ borderColor: 'rgba(233, 193, 118, 0.4)' }}>
              <View className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center border border-outline">
                <MaterialIcons name="explore" size={28} color="#e9c176" />
              </View>
            </View>
          </View>

          <Text className="text-[10px] uppercase tracking-widest text-primary opacity-80 mb-1" style={typography.medium}>
            Archival Synthesis Oracle
          </Text>
          <Text className="text-[28px] text-primary tracking-tight mb-2 text-center" style={typography.serif}>
            Inquire of the Archives
          </Text>
          <Text className="text-[13px] leading-relaxed text-on-surface-variant text-center max-w-[340px]" style={typography.regular}>
            Engage with synthesis trained on verified codices, primary papyri, archaeological records, and peer-accredited historiography.
          </Text>
        </View>

        {/* Inquiries */}
        <View className="flex flex-col gap-2.5 mb-6">
          <View className="flex-row items-center justify-between px-1 mb-2">
            <View className="flex-row items-center gap-1.5">
              <MaterialIcons name="lightbulb-outline" size={15} color="#e9c176" />
              <Text className="text-[11px] text-[#e9c176] uppercase tracking-wider font-semibold" style={typography.semiBold}>
                Curated Archival Inquiries
              </Text>
            </View>
          </View>

          {INQUIRIES.map((item, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => startChat(item.query)}
              className="w-full bg-surface-container-low p-3 rounded-lg border border-outline flex-row items-start gap-3 shadow-sm mb-2"
            >
              <View className="w-7 h-7 rounded-md bg-surface-container flex items-center justify-center border border-outline mt-0.5">
                <MaterialIcons name={item.icon as any} size={16} color="#e9c176" />
              </View>
              <View className="flex-1">
                <View className="flex-row items-center justify-between">
                  <Text className="text-[10px] text-primary uppercase tracking-wider font-medium" style={typography.medium}>{item.title}</Text>
                  <MaterialIcons name="north-east" size={15} color="#9a8f80" />
                </View>
                <Text className="text-[13px] text-on-surface leading-snug mt-1" style={typography.medium}>
                  "{item.query}"
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <ChatInputBar
        value={inputText}
        onChangeText={setInputText}
        onSubmit={() => startChat(inputText)}
        gradientColors={['transparent', 'rgba(21, 21, 21, 0.9)', '#151515']}
      />

      {/* Spacer for Absolute Bottom Nav */}
      <View style={{ height: 72 }} />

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
