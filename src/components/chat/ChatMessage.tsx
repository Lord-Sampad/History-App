import React, { memo, useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, Share } from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { typography } from '../../constants/typography';
import { ChatMessage as IChatMessage } from '../../store/useChatStore';
import { AnimatedSaveButton } from '../ui/AnimatedSaveButton';
import { SectionLabel } from '../layout/SectionLabel';
import * as Clipboard from 'expo-clipboard';
import { SelectableAIText } from '../AIconn/SelectableAIText';

interface Props {
  message: IChatMessage;
  onFollowUp: (prompt: string, contextPreview?: string) => void;
  onWikiPress: (title: string) => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  isHidden?: boolean;
  onToggleSave?: () => void;
}

export const ChatMessage = memo(function ChatMessage({ message, onFollowUp, onWikiPress, isCollapsed, onToggleCollapse, isHidden, onToggleSave }: Props) {
  const isUser = message.role === 'user';
  const [copied, setCopied] = useState(false);

  const { userText, referenceContext } = useMemo(() => {
    if (!isUser) return { userText: message.content, referenceContext: null };
    const refMatch = message.content.match(/^\[Referencing: "([\s\S]*?)"\]\n\n([\s\S]*)$/);
    if (refMatch) {
      return { referenceContext: refMatch[1], userText: refMatch[2] };
    }
    return { referenceContext: null, userText: message.content };
  }, [message.content, isUser]);

  if (isHidden) return null;

  const handleCopy = async () => {
    await Clipboard.setStringAsync(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    try {
      const shareText = `Historical Archival Record\n\n${message.content}` + 
        (message.wiki_references?.length ? `\n\nReferences:\n${message.wiki_references.map(w => `• ${w}`).join('\n')}` : '');
        
      await Share.share({
        message: shareText,
        title: "Historical Record"
      });
    } catch (error) {
      console.error('Error sharing', error);
    }
  };

  const handleElaborate = () => {
    const preview = message.content.length > 80 ? message.content.substring(0, 80) + '...' : message.content;
    onFollowUp("Could you please elaborate on the details of this specific topic in a bit more depth?", preview);
  };

  const renderFormattedText = (text: string) => {
    return text.split('\n').map((line, index) => {
      if (line.startsWith('### ')) {
        return (
          <Text key={index} style={typography.semiBold} className="text-primary text-[14px]">
            {line.replace('### ', '')}{'\n'}
          </Text>
        );
      }
      return <Text key={index}>{line}{'\n'}</Text>;
    });
  };

  if (isUser) {

    return (
      <View className="flex-col items-end gap-1.5 max-w-[88%] self-end mb-4 w-full">
        <View className="flex-row items-start justify-end gap-2 w-full">
          {onToggleCollapse && (
            <TouchableOpacity 
              onPress={onToggleCollapse} 
              className="w-8 h-8 rounded-full bg-blue-500/15 flex items-center justify-center border border-blue-500/35 mt-1"
            >
              <MaterialIcons name={isCollapsed ? "expand-more" : "expand-less"} size={18} color="#60a5fa" />
            </TouchableOpacity>
          )}
          <View className="bg-surface-container-low rounded-lg p-4 border border-outline/40 shadow-md relative overflow-hidden group shrink">
            <View className="absolute top-0 right-0 w-8 h-8 pointer-events-none rounded-tr-lg overflow-hidden">
              <View className="w-12 h-12 bg-primary/10 -rotate-45 transform origin-top-right translate-x-4 -translate-y-4" />
            </View>
            
            {referenceContext && (
              <View className="flex-row items-center justify-between bg-sky-500/10 rounded-lg p-2.5 mb-2 border border-sky-500/25">
                <View className="flex-1">
                  <Text className="text-[10px] text-sky-400 uppercase mb-0.5 tracking-wider font-semibold">
                    Referencing Archive
                  </Text>
                  <Text className="text-on-surface-variant text-xs" numberOfLines={2}>
                    {referenceContext}
                  </Text>
                </View>
              </View>
            )}

            {userText.trim().length > 0 && (
              <Text className="text-on-surface leading-relaxed" style={typography.regular}>
                {renderFormattedText(userText)}
              </Text>
            )}
          </View>
        </View>
        <View className="flex-row items-center gap-1.5 pr-1">
          <Text className="text-on-surface-variant text-[11px]" style={typography.medium}>You</Text>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-col gap-2 w-full mb-6">
      <View className="flex-row items-center gap-2 pl-1">
        <View className="w-6 h-6 rounded-lg bg-amber-500/15 flex items-center justify-center border border-amber-500/30 shadow-sm">
          <MaterialIcons name="auto-stories" size={14} color="#f59e0b" />
        </View>
        <Text className="text-[11px] text-amber-400 tracking-wider uppercase" style={typography.semiBold}>
          Archival Synthesis Generated
        </Text>
      </View>

      <View className="bg-surface-container-low rounded-lg border border-outline/40 overflow-hidden shadow-lg border-t border-t-white/10">
        <View className="px-4 pt-4 pb-3 border-b border-outline/30 flex-row items-center justify-between bg-surface-container/40">
          <View className="flex-row items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/12 border border-emerald-500/30">
            <MaterialIcons name="verified" size={14} color="#10b981" />
            <Text className="text-[10px] text-emerald-300 tracking-wider uppercase" style={typography.semiBold}>
              Historical Synthesis • Peer Accredited
            </Text>
          </View>
          <AnimatedSaveButton 
            isSaved={!!message.isSaved}
            onPress={() => onToggleSave && onToggleSave()}
          />
        </View>

        <View className="p-4 flex-col gap-4">
          <SelectableAIText 
            content={message.content}
            className="text-on-surface leading-relaxed text-justify opacity-90" 
            style={typography.regular}
          >
            {renderFormattedText(message.content)}
          </SelectableAIText>

          {message.artifact && (
            <View className="bg-surface-container rounded-lg border border-outline overflow-hidden mt-2">
              <Image
                source={{ uri: message.artifact.primaryImageSmall }}
                className="w-full h-48"
                contentFit="cover"
                transition={250}
                cachePolicy="memory-disk"
              />
              <View className="p-3 bg-surface-container-high border-t border-outline">
                <Text className="text-on-surface font-semibold" style={typography.semiBold}>{message.artifact.title}</Text>
                <Text className="text-on-surface-variant text-xs mt-1" style={typography.regular}>{message.artifact.objectDate}</Text>
              </View>
            </View>
          )}

          {message.wiki_references && message.wiki_references.length > 0 && (
            <View className="flex-col gap-2 pt-2">
              <SectionLabel icon="account-balance" label="Institutional Archives & Citations" color="#38bdf8" />
              <View className="flex-row flex-wrap gap-2 pt-1">
                {message.wiki_references.map((wiki, idx) => (
                  <TouchableOpacity 
                    key={idx}
                    onPress={() => onWikiPress(wiki)}
                    className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500/10 border border-sky-500/25"
                  >
                    <MaterialIcons name="menu-book" size={14} color="#38bdf8" />
                    <Text className="text-[11px] text-sky-200" style={typography.medium}>{wiki}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </View>

        <View className="pt-3 pb-3 px-4 border-t border-outline/30 flex-row items-center justify-between">
          <TouchableOpacity 
            onPress={handleCopy}
            className="flex-1 flex-row items-center justify-center gap-1.5 py-2 px-2 rounded-xl bg-emerald-500/12 border border-emerald-500/30 mr-2 active:opacity-75"
          >
            <MaterialIcons name={copied ? "check" : "content-copy"} size={15} color={copied ? "#34d399" : "#10b981"} />
            <Text className="text-emerald-300 text-xs" style={typography.medium}>
              {copied ? 'Copied!' : 'Copy'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={handleElaborate}
            className="flex-1 flex-row items-center justify-center gap-1.5 py-2 px-2 rounded-xl bg-purple-500/12 border border-purple-500/30 mr-2 active:opacity-75"
          >
            <MaterialIcons name="auto-fix-high" size={15} color="#c084fc" />
            <Text className="text-purple-300 text-xs" style={typography.medium}>Elaborate</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={handleShare}
            className="flex-1 flex-row items-center justify-center gap-1.5 py-2 px-2 rounded-xl bg-sky-500/12 border border-sky-500/30 active:opacity-75"
          >
            <MaterialIcons name="ios-share" size={15} color="#38bdf8" />
            <Text className="text-sky-300 text-xs" style={typography.medium}>Share</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
});
