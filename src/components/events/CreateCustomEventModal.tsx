import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { MaterialIcons } from '@expo/vector-icons';
import { typography } from '../../constants/typography';
import { DateSelectorCalendar } from './DateSelectorCalendar';
import { useCustomEventStore } from '../../store/useCustomEventStore';
import { useTheme } from '../../context/ThemeContext';

interface CreateCustomEventModalProps {
  visible: boolean;
  onClose: () => void;
  initialMonth?: number;
  initialDay?: number;
}

export function CreateCustomEventModal({
  visible,
  onClose,
  initialMonth,
  initialDay,
}: CreateCustomEventModalProps) {
  const { colors } = useTheme();
  const addEvent = useCustomEventStore((s) => s.addEvent);

  const [title, setTitle] = useState('');
  const [year, setYear] = useState('');
  const [month, setMonth] = useState(initialMonth || new Date().getMonth() + 1);
  const [day, setDay] = useState(initialDay || new Date().getDate());
  const [description, setDescription] = useState('');
  const [coverImageUri, setCoverImageUri] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handlePickCover = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setErrorMsg('Gallery access permission is required to pick a cover image.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.9,
      });

      if (!result.canceled && result.assets && result.assets[0]?.uri) {
        setCoverImageUri(result.assets[0].uri);
        setErrorMsg(null);
      }
    } catch (e: any) {
      setErrorMsg(e?.message || 'Failed to open image gallery');
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      setErrorMsg('Please enter an event title.');
      return;
    }
    if (!year.trim()) {
      setErrorMsg('Please enter a historical year (e.g. 1944, 1776, 44 BCE).');
      return;
    }
    if (!description.trim()) {
      setErrorMsg('Please provide a description of the historical event.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      await addEvent({
        title: title.trim(),
        year: year.trim(),
        month,
        day,
        description: description.trim(),
        coverImageUri: coverImageUri || undefined,
      });

      // Reset form
      setTitle('');
      setYear('');
      setDescription('');
      setCoverImageUri(null);
      setIsSubmitting(false);
      onClose();

      const successNotice = `Anniversary recorded! A notification will sound on ${month}/${day} at 9:00 AM on your device.`;
      if (Platform.OS === 'web') {
        alert(successNotice);
      } else {
        Alert.alert('Anniversary Saved', successNotice);
      }
    } catch (err: any) {
      setIsSubmitting(false);
      setErrorMsg(err?.message || 'Failed to save custom event.');
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 bg-black/80 justify-end">
        <View className="bg-surface-container rounded-t-3xl p-5 border-t border-outline max-h-[92%]">
          {/* Header */}
          <View className="flex-row items-center justify-between pb-3 border-b border-outline/30 mb-4">
            <View>
              <Text className="text-base font-bold text-on-surface" style={typography.serif}>
                Create Custom "On This Day" Card
              </Text>
              <Text className="text-xs text-on-surface-variant">
                Record your milestone or custom historical anniversary
              </Text>
            </View>

            <TouchableOpacity
              onPress={onClose}
              className="w-8 h-8 rounded-full bg-surface-container-high items-center justify-center border border-outline/40"
            >
              <MaterialIcons name="close" size={18} color={colors.onSurface} />
            </TouchableOpacity>
          </View>

          {errorMsg ? (
            <View className="p-2.5 rounded-lg bg-error-container/40 border border-error/30 mb-3">
              <Text className="text-xs text-error font-medium">{errorMsg}</Text>
            </View>
          ) : null}

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 25 }}>
            <View className="space-y-4">
              {/* Cover Image Picker from Gallery */}
              <View>
                <Text className="text-xs font-semibold text-primary mb-1.5 uppercase tracking-wider">
                  Cover Image (From Gallery)
                </Text>

                {coverImageUri ? (
                  <View className="relative h-44 w-full rounded-2xl overflow-hidden border border-outline/40 bg-surface-container-high shadow-md">
                    <Image source={{ uri: coverImageUri }} className="w-full h-full" contentFit="cover" />
                    <TouchableOpacity
                      onPress={() => setCoverImageUri(null)}
                      className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/75 items-center justify-center border border-white/20"
                    >
                      <MaterialIcons name="close" size={16} color="#ffffff" />
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={handlePickCover}
                      className="absolute bottom-3 right-3 px-3 py-1.5 rounded-xl bg-black/80 border border-white/30 flex-row items-center gap-1"
                    >
                      <MaterialIcons name="photo-camera" size={14} color={colors.primary} />
                      <Text className="text-[11px] font-semibold text-primary">Change Photo</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <TouchableOpacity
                    onPress={handlePickCover}
                    activeOpacity={0.8}
                    className="w-full py-6 rounded-2xl border-2 border-dashed border-primary/50 bg-primary/5 items-center justify-center"
                  >
                    <MaterialIcons name="add-photo-alternate" size={32} color={colors.primary} />
                    <Text className="text-xs font-semibold text-on-surface mt-1.5">
                      Select Cover Photo from Gallery
                    </Text>
                    <Text className="text-[10px] text-on-surface-subtle mt-0.5">
                      Personal photos, museum pictures, or historical artwork
                    </Text>
                  </TouchableOpacity>
                )}
              </View>

              {/* Date Selector Calendar */}
              <DateSelectorCalendar
                selectedMonth={month}
                selectedDay={day}
                onSelectDate={(m, d) => {
                  setMonth(m);
                  setDay(d);
                }}
              />

              {/* Year & Title Inputs */}
              <View className="flex-row gap-3">
                <View className="w-1/3">
                  <Text className="text-xs font-semibold text-primary mb-1 uppercase tracking-wider">
                    Year *
                  </Text>
                  <TextInput
                    value={year}
                    onChangeText={setYear}
                    placeholder="e.g. 1945"
                    placeholderTextColor={colors.onSurfaceSubtle}
                    className="bg-surface-container-low text-on-surface px-3 py-2.5 rounded-xl border border-outline text-xs outline-none font-bold"
                  />
                </View>

                <View className="flex-1">
                  <Text className="text-xs font-semibold text-primary mb-1 uppercase tracking-wider">
                    Event Title *
                  </Text>
                  <TextInput
                    value={title}
                    onChangeText={setTitle}
                    placeholder="e.g. Apollo 11 Lunar Landing"
                    placeholderTextColor={colors.onSurfaceSubtle}
                    className="bg-surface-container-low text-on-surface px-3.5 py-2.5 rounded-xl border border-outline text-xs outline-none"
                    autoCapitalize="words"
                  />
                </View>
              </View>

              {/* Description Input */}
              <View>
                <Text className="text-xs font-semibold text-primary mb-1 uppercase tracking-wider">
                  Event Description *
                </Text>
                <TextInput
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Describe the significance, participants, and historical background..."
                  placeholderTextColor={colors.onSurfaceSubtle}
                  className="bg-surface-container-low text-on-surface p-3 rounded-xl border border-outline text-xs outline-none min-h-[90px]"
                  multiline
                  textAlignVertical="top"
                />
              </View>

              {/* Push Notification Alert Info Banner */}
              <View className="p-3 rounded-xl bg-primary/10 border border-primary/30 flex-row items-center gap-2.5">
                <MaterialIcons name="notifications-active" size={20} color={colors.primary} />
                <View className="flex-1">
                  <Text className="text-xs font-bold text-primary">
                    Device Notification Bar Scheduled
                  </Text>
                  <Text className="text-[11px] text-on-surface-variant leading-tight mt-0.5">
                    A notification will be placed in your notification bar on this specific date every year at 9:00 AM.
                  </Text>
                </View>
              </View>

              {/* Submit Button */}
              <TouchableOpacity
                onPress={handleSave}
                disabled={isSubmitting}
                activeOpacity={0.85}
                className="w-full py-3.5 rounded-xl bg-primary items-center justify-center flex-row gap-2 shadow-lg mt-2"
              >
                {isSubmitting ? (
                  <ActivityIndicator size="small" color={colors.onPrimary} />
                ) : (
                  <>
                    <MaterialIcons name="event-available" size={20} color={colors.onPrimary} />
                    <Text className="text-xs font-bold text-on-primary uppercase tracking-wider">
                      Save to Timeline & Schedule Notification
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
