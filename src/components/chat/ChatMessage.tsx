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
import { ImageViewer } from '../media/ImageViewer';
import { useTheme } from '../../context/ThemeContext';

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
  const { colors } = useTheme();
  const isUser = message.role === 'user';
  const [copied, setCopied] = useState(false);
  const [viewingArtifact, setViewingArtifact] = useState(false);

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
              className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center border border-outline mt-1"
            >
              <MaterialIcons name={isCollapsed ? "expand-more" : "expand-less"} size={18} color={colors.onSurfaceVariant} />
            </TouchableOpacity>
          )}
          <View className="bg-surface-container-low rounded-lg p-4 border border-outline/40 shadow-md relative overflow-hidden group shrink">
            <View className="absolute top-0 right-0 w-8 h-8 pointer-events-none rounded-tr-lg overflow-hidden">
              <View className="w-12 h-12 bg-primary/10 -rotate-45 transform origin-top-right translate-x-4 -translate-y-4" />
            </View>
            
            {referenceContext && (
              <View className="flex-row items-center justify-between bg-surface-container rounded-lg p-2.5 mb-2 border border-outline/30">
                <View className="flex-1">
                  <Text className="text-[10px] text-primary uppercase mb-0.5 tracking-wider font-semibold">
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
        <View className="w-6 h-6 rounded-md bg-surface-container-high flex items-center justify-center border border-outline">
          <MaterialIcons name="auto-stories" size={15} color={colors.primary} />
        </View>
        <Text className="text-[11px] text-primary tracking-wider uppercase" style={typography.semiBold}>
          Archival Synthesis Generated
        </Text>
      </View>

      <View className="bg-surface-container-low rounded-lg border border-outline overflow-hidden shadow-lg">
        <View className="px-4 pt-4 pb-3 border-b border-outline flex-row items-center justify-between bg-surface-container/40">
          <View className="flex-row items-center gap-1.5 px-2.5 py-1 rounded bg-primary-container/15 border border-primary/30">
            <MaterialIcons name="verified" size={14} color={colors.primary} />
            <Text className="text-[10px] text-primary tracking-wider uppercase" style={typography.semiBold}>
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
            <>
              <TouchableOpacity
                activeOpacity={0.88}
                onPress={() => setViewingArtifact(true)}
                className="bg-surface-container rounded-lg border border-outline overflow-hidden mt-2 relative"
              >
                <Image
                  source={{ uri: message.artifact.primaryImageSmall }}
                  className="w-full h-48"
                  contentFit="cover"
                  transition={250}
                  cachePolicy="memory-disk"
                />
                <View className="absolute top-2 right-2 p-1 rounded-full bg-black/60 border border-white/20">
                  <MaterialIcons name="zoom-in" size={16} color="#fbf0d9" />
                </View>
                <View className="p-3 bg-surface-container-high border-t border-outline">
                  <Text className="text-on-surface font-semibold" style={typography.semiBold}>{message.artifact.title}</Text>
                  <Text className="text-on-surface-variant text-xs mt-1" style={typography.regular}>{message.artifact.objectDate}</Text>
                </View>
              </TouchableOpacity>

              <ImageViewer
                url={viewingArtifact ? (message.artifact?.primaryImageSmall ?? null) : null}
                title={message.artifact?.title}
                showDownload={true}
                onClose={() => setViewingArtifact(false)}
              />
            </>
          )}

          {message.wiki_references && message.wiki_references.length > 0 && (
            <View className="flex-col gap-2 pt-2">
              <SectionLabel icon="account-balance" label="Institutional Archives & Citations" color={colors.onSurfaceVariant} />
              <View className="flex-row flex-wrap gap-2 pt-1">
                {message.wiki_references.map((wiki, idx) => (
                  <TouchableOpacity 
                    key={idx}
                    onPress={() => onWikiPress(wiki)}
                    className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container border border-outline"
                  >
                    <MaterialIcons name="menu-book" size={14} color={colors.primary} />
                    <Text className="text-[11px] text-on-surface" style={typography.medium}>{wiki}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </View>

        <View className="pt-3 pb-3 px-4 border-t border-outline flex-row items-center justify-between">
          <TouchableOpacity 
            onPress={handleCopy}
            className="flex-1 flex-row items-center justify-center gap-1.5 py-2 px-2 rounded-lg bg-surface-container border border-outline mr-2"
          >
            <MaterialIcons name={copied ? "check" : "content-copy"} size={15} color={colors.primary} />
            <Text className="text-on-surface text-xs opacity-90" style={typography.medium}>
              {copied ? 'Copied!' : 'Copy'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={handleElaborate}
            className="flex-1 flex-row items-center justify-center gap-1.5 py-2 px-2 rounded-lg bg-surface-container border border-outline mr-2"
          >
            <MaterialIcons name="auto-fix-high" size={15} color={colors.primary} />
            <Text className="text-on-surface text-xs opacity-90" style={typography.medium}>Elaborate</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={handleShare}
            className="flex-1 flex-row items-center justify-center gap-1.5 py-2 px-2 rounded-lg bg-surface-container border border-outline"
          >
            <MaterialIcons name="ios-share" size={15} color={colors.primary} />
            <Text className="text-on-surface text-xs opacity-90" style={typography.medium}>Share</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
});
