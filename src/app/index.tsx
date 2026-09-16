import { MaterialIcons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Modal, NativeScrollEvent, NativeSyntheticEvent, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { BottomNavBar } from '../components/BottomNavBar';
import { CompactCard } from '../components/CompactCard';
import { EventCard } from '../components/EventCard';
import { TopAppBar } from '../components/TopAppBar';
import { ExhibitsIcon, UndoIcon } from '../components/Icons';
import { EventItem, getOnThisDay, OnThisDayData } from '../services/wikipedia';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

export default function Index() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'today' | 'archive' | 'exhibits' | 'wiki' | 'saved'>('today');
  const [data, setData] = useState<OnThisDayData | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState({ month: new Date().getMonth() + 1, day: new Date().getDate() });

  const scrollViewRef = useRef<ScrollView>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [sectionY, setSectionY] = useState({ modern: 0, medieval: 0, ancient: 0, births: 0, deaths: 0 });

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(currentDate.month);

  const fetchData = async (month: number, day: number) => {
    setLoading(true);
    try {
      const events = await getOnThisDay(month, day);
      setData(events);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(currentDate.month, currentDate.day);
  }, [currentDate]);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    setShowScrollTop(offsetY > 400);
  };

  const scrollToSection = (y: number) => {
    scrollViewRef.current?.scrollTo({ y: Math.max(0, y - 80), animated: true });
  };
  const scrollToTop = () => {
    scrollViewRef.current?.scrollTo({ y: 0, animated: true });
  };

  const handleDateSelect = (day: number) => {
    setShowDatePicker(false);
    setCurrentDate({ month: selectedMonth, day });
  };

  const deduplicate = (events: EventItem[] = []) => {
    const seen = new Set();
    return events.filter(e => {
      const key = `${e.title}-${e.year}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  };

  const modernEvents = deduplicate(data?.events?.filter(e => e.era === 'modern'));
  const medievalEvents = deduplicate(data?.events?.filter(e => e.era === 'medieval'));
  const ancientEvents = deduplicate(data?.events?.filter(e => e.era === 'ancient'));

  return (
    <View className="flex-1 bg-surface-container-low">
      <TopAppBar
        title="ON THIS DAY"
        rightAction={
          <>
            <TouchableOpacity className="p-2" onPress={() => setCurrentDate({ month: new Date().getMonth() + 1, day: new Date().getDate() })}>
              <UndoIcon size={24} color="var(--color-on-surface-variant)" />
            </TouchableOpacity>
            <TouchableOpacity className="p-2" onPress={() => setShowDatePicker(true)}>
              <ExhibitsIcon size={24} color="var(--color-on-surface-variant)" />
            </TouchableOpacity>
          </>
        }
      />

      {loading ? (
        <View className="flex-1 justify-center items-center bg-background">
          <ActivityIndicator size="large" color="var(--color-primary)" />
        </View>
      ) : (
        <ScrollView
          ref={scrollViewRef}
          className="flex-1"
          contentContainerStyle={{ padding: 20, paddingTop: 24 }}
          showsVerticalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
        >
          {/* Header Context */}
          <View className="mb-6 pt-2">
            <View className="flex-row items-center justify-between px-4 mb-2 gap-2">
              <Text
                className="text-xl text-primary tracking-widest"
                style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}
              >
                ON THIS DAY
              </Text>
              <Text
                className="text-3xl  text-on-surface tracking-wider"
                style={{ fontFamily: 'PlayfairDisplay_600SemiBold' }}
              >
                {new Date(2024, currentDate.month - 1, currentDate.day).toLocaleDateString('en-US', { month: 'long', day: 'numeric' }).toUpperCase()}
              </Text>
            </View>
            <Text
              className="text-[13px] text-on-surface-variant leading-5 mb-4 px-4"
              style={{ fontFamily: 'PlusJakartaSans_400Regular' }}
            >
              Discover the pivotal events, notable births, and deaths that shaped the world on this date.
            </Text>

            {/* Unified Quick Nav */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="max-h-10 mb-4" contentContainerStyle={{ gap: 12, justifyContent: 'center', paddingHorizontal: 16 }}>
              {modernEvents.length > 0 && (
                <TouchableOpacity className="flex-row items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container-high border border-primary-container" onPress={() => scrollToSection(sectionY.modern)}>
                  <MaterialIcons name="history" size={16} color="var(--color-primary)" />
                  <Text className="text-xs text-primary tracking-wide" style={{ fontFamily: 'PlusJakartaSans_500Medium' }}>Modern</Text>
                </TouchableOpacity>
              )}
              {medievalEvents.length > 0 && (
                <TouchableOpacity className="flex-row items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container-high border border-primary-container" onPress={() => scrollToSection(sectionY.medieval)}>
                  <MaterialIcons name="account-balance" size={16} color="var(--color-primary)" />
                  <Text className="text-xs text-primary tracking-wide" style={{ fontFamily: 'PlusJakartaSans_500Medium' }}>Medieval</Text>
                </TouchableOpacity>
              )}
              {ancientEvents.length > 0 && (
                <TouchableOpacity className="flex-row items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container-high border border-primary-container" onPress={() => scrollToSection(sectionY.ancient)}>
                  <MaterialIcons name="museum" size={16} color="var(--color-primary)" />
                  <Text className="text-xs text-primary tracking-wide" style={{ fontFamily: 'PlusJakartaSans_500Medium' }}>Ancient</Text>
                </TouchableOpacity>
              )}
              {data?.births && data.births.length > 0 && (
                <TouchableOpacity className="flex-row items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container-high border border-primary-container" onPress={() => scrollToSection(sectionY.births)}>
                  <MaterialIcons name="child-care" size={16} color="var(--color-primary)" />
                  <Text className="text-xs text-primary tracking-wide" style={{ fontFamily: 'PlusJakartaSans_500Medium' }}>Births</Text>
                </TouchableOpacity>
              )}
              {data?.deaths && data.deaths.length > 0 && (
                <TouchableOpacity className="flex-row items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container-high border border-primary-container" onPress={() => scrollToSection(sectionY.deaths)}>
                  <MaterialIcons name="nights-stay" size={16} color="var(--color-primary)" />
                  <Text className="text-xs text-primary tracking-wide" style={{ fontFamily: 'PlusJakartaSans_500Medium' }}>Deaths</Text>
                </TouchableOpacity>
              )}
            </ScrollView>
          </View>

          {/* Modern Events Section */}
          {modernEvents.length > 0 && (
            <View className="mt-4 mb-6" onLayout={(e) => setSectionY(prev => ({ ...prev, modern: e.nativeEvent.layout.y }))}>
              {modernEvents.slice(0, 10).map((item, index) => (
                <EventCard key={`modern-${index}`} item={item} categoryName="Modern Event" />
              ))}
            </View>
          )}

          {/* Medieval Events Section */}
          {medievalEvents.length > 0 && (
            <View className="mt-4 mb-6" onLayout={(e) => setSectionY(prev => ({ ...prev, medieval: e.nativeEvent.layout.y }))}>
              {medievalEvents.slice(0, 10).map((item, index) => (
                <EventCard key={`medieval-${index}`} item={item} categoryName="Medieval Event" />
              ))}
            </View>
          )}

          {/* Ancient Events Section */}
          {ancientEvents.length > 0 && (
            <View className="mt-4 mb-6" onLayout={(e) => setSectionY(prev => ({ ...prev, ancient: e.nativeEvent.layout.y }))}>
              {ancientEvents.slice(0, 10).map((item, index) => (
                <EventCard key={`ancient-${index}`} item={item} categoryName="Ancient Event" />
              ))}
            </View>
          )}

          {/* Notable Births Section */}
          {data?.births && data.births.length > 0 && (
            <View className="mt-4 mb-6" onLayout={(e) => setSectionY(prev => ({ ...prev, births: e.nativeEvent.layout.y }))}>
              <View className="flex-row items-center mb-4 gap-3">
                <Text className="text-xs text-on-surface-variant tracking-widest" style={{ fontFamily: 'PlusJakartaSans_500Medium' }}>NOTABLE BIRTHS</Text>
                <View className="flex-1 h-px bg-[var(--color-surface-container-low-border)]" />
              </View>
              {data.births.slice(0, 5).map((item, index) => (
                <CompactCard key={`birth-${index}`} item={item} />
              ))}
            </View>
          )}

          {/* Notable Deaths Section */}
          {data?.deaths && data.deaths.length > 0 && (
            <View className="mt-4 mb-6" onLayout={(e) => setSectionY(prev => ({ ...prev, deaths: e.nativeEvent.layout.y }))}>
              <View className="flex-row items-center mb-4 gap-3">
                <Text className="text-xs text-on-surface-variant tracking-widest" style={{ fontFamily: 'PlusJakartaSans_500Medium' }}>NOTABLE DEATHS</Text>
                <View className="flex-1 h-px bg-[var(--color-surface-container-low-border)]" />
              </View>
              {data.deaths.slice(0, 5).map((item, index) => (
                <CompactCard key={`death-${index}`} item={item} />
              ))}
            </View>
          )}

          <View className="h-[100px]" />
        </ScrollView>
      )}

      {/* Date Picker Modal */}
      <Modal visible={showDatePicker} transparent animationType="fade">
        <View className="flex-1 bg-black/80 justify-center items-center p-5">
          <View className="w-full max-w-[400px] bg-surface-container-low rounded-2xl py-6 border border-[var(--color-surface-container-low-border)] shadow-[0px_8px_30px_rgba(0,0,0,0.9)]">
            <Text className="text-xl text-on-surface text-center mb-5" style={{ fontFamily: 'PlayfairDisplay_600SemiBold' }}>Jump to Date</Text>

            <View className="flex-row flex-wrap gap-2 justify-center px-4 mb-6">
              {MONTHS.map((m, i) => {
                const isActive = selectedMonth === i + 1;
                return (
                  <TouchableOpacity
                    key={m}
                    onPress={() => setSelectedMonth(i + 1)}
                    className={`px-4 py-2 rounded-full border ${isActive ? 'bg-primary border-primary' : 'bg-surface-container border-[var(--color-button-border)]'}`}
                  >
                    <Text className={`text-sm ${isActive ? 'text-on-primary' : 'text-on-surface'}`} style={{ fontFamily: isActive ? 'PlusJakartaSans_600SemiBold' : 'PlusJakartaSans_500Medium' }}>{m}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <ScrollView contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center', paddingHorizontal: 16 }}>
              {DAYS.map(d => (
                <TouchableOpacity
                  key={d}
                  onPress={() => handleDateSelect(d)}
                  className="w-10 h-10 rounded-full bg-surface-container justify-center items-center border border-[var(--color-button-border)]"
                >
                  <Text className="text-sm text-on-surface" style={{ fontFamily: 'PlusJakartaSans_500Medium' }}>{d}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <TouchableOpacity
              onPress={() => setShowDatePicker(false)}
              className="mt-6 mx-4 py-3 rounded-3xl bg-surface-container-high items-center border border-[var(--color-surface-container-low-border)]"
            >
              <Text className="text-sm text-on-surface" style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Scroll to Top FAB */}
      {showScrollTop && (
        <TouchableOpacity
          className="absolute right-5 bottom-[90px] w-12 h-12 rounded-full bg-primary justify-center items-center shadow-[0px_4px_8px_rgba(0,0,0,0.4)] elevation-6 z-10"
          onPress={scrollToTop}
        >
          <MaterialIcons name="arrow-upward" size={24} color="var(--color-background)" />
        </TouchableOpacity>
      )}

      <BottomNavBar 
        activeTab={activeTab} 
        onTabPress={(t) => {
          if (t === 'wiki') {
            router.push('/wiki/search');
          } else {
            setActiveTab(t as any);
          }
        }} 
      />
    </View>
  );
}
