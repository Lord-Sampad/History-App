import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Platform,
  useWindowDimensions,
} from 'react-native';
import * as Linking from 'expo-linking';
import { MaterialIcons } from '@expo/vector-icons';
import { WebView } from 'react-native-webview';
import { typography } from '../../constants/typography';
import { YouTubeVideo } from '../../services/youtubeService';
import { useTheme } from '../../context/ThemeContext';

interface VideoPlayerModalProps {
  video: YouTubeVideo | null;
  onClose: () => void;
}

export function VideoPlayerModal({ video, onClose }: VideoPlayerModalProps) {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const [showFullDesc, setShowFullDesc] = useState(false);

  if (!video) return null;

  const playerHeight = Math.min(Math.round(width * 0.5625), 360); // 16:9 ratio capped at 360px
  const embedUrl = `https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&playsinline=1&rel=0`;

  const handleOpenExternal = () => {
    Linking.openURL(`https://www.youtube.com/watch?v=${video.id}`);
  };

  return (
    <Modal
      visible={!!video}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/90 justify-end md:justify-center items-center">
        {/* Backdrop Tap to Close */}
        <TouchableOpacity
          className="absolute inset-0"
          activeOpacity={1}
          onPress={onClose}
        />

        {/* Modal Sheet */}
        <View className="w-full max-w-2xl bg-surface-container rounded-t-3xl md:rounded-3xl border border-outline/40 overflow-hidden z-10 max-h-[90%] flex-col">
          {/* Header Bar */}
          <View className="flex-row items-center justify-between px-4 py-3 border-b border-outline/30 bg-surface-container-high">
            <View className="flex-row items-center gap-2 flex-1 mr-2">
              <MaterialIcons name="smart-display" size={20} color="#ff0000" />
              <Text className="text-primary text-xs uppercase tracking-widest" style={typography.semiBold}>
                Visual Chronicle
              </Text>
            </View>

            <TouchableOpacity
              onPress={onClose}
              className="w-8 h-8 rounded-full bg-surface-container border border-outline items-center justify-center"
            >
              <MaterialIcons name="close" size={18} color={colors.onSurfaceVariant} />
            </TouchableOpacity>
          </View>

          {/* Embedded Video Player */}
          <View style={{ height: playerHeight, width: '100%' }} className="bg-black">
            {Platform.OS === 'web' ? (
              <iframe
                src={embedUrl}
                title={video.title}
                style={{ width: '100%', height: '100%', border: 'none' }}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : (
              <WebView
                source={{
                  html: `<!DOCTYPE html>
<html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
    <style>
      body { margin: 0; padding: 0; background: #000; display: flex; align-items: center; justify-content: center; height: 100vh; }
      iframe { width: 100%; height: 100%; border: none; }
    </style>
  </head>
  <body>
    <iframe
      src="${embedUrl}"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowfullscreen
    ></iframe>
  </body>
</html>`,
                }}
                allowsFullscreenVideo
                javaScriptEnabled
                domStorageEnabled
                style={{ backgroundColor: '#000000' }}
              />
            )}
          </View>

          {/* Video Information & Actions */}
          <ScrollView className="p-4" showsVerticalScrollIndicator={false}>
            <Text className="text-on-surface text-base mb-2" style={typography.semiBold}>
              {video.title}
            </Text>

            <View className="flex-row items-center justify-between mb-4 pb-3 border-b border-outline/20">
              <View className="flex-row items-center gap-1.5 flex-1 mr-2">
                <MaterialIcons name="account-circle" size={18} color={colors.primary} />
                <Text className="text-primary text-xs" style={typography.medium} numberOfLines={1}>
                  {video.channelTitle}
                </Text>
              </View>

              <TouchableOpacity
                onPress={handleOpenExternal}
                className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-high border border-outline/30"
              >
                <MaterialIcons name="open-in-new" size={14} color={colors.primary} />
                <Text className="text-primary text-xs" style={typography.medium}>
                  Open in YouTube
                </Text>
              </TouchableOpacity>
            </View>

            {video.description ? (
              <View className="bg-surface-container-low p-3 rounded-xl border border-outline/20 mb-4">
                <Text
                  className="text-on-surface-variant text-xs leading-relaxed"
                  style={typography.regular}
                  numberOfLines={showFullDesc ? undefined : 3}
                >
                  {video.description}
                </Text>
                {video.description.length > 120 && (
                  <TouchableOpacity
                    onPress={() => setShowFullDesc(!showFullDesc)}
                    className="mt-2"
                  >
                    <Text className="text-primary text-[11px]" style={typography.medium}>
                      {showFullDesc ? 'Show Less' : 'Read More'}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            ) : null}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
