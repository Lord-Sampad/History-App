import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, NativeScrollEvent, NativeSyntheticEvent, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { CompactCard } from '../components/CompactCard';
import { EventCard } from '../components/EventCard';
import { ExhibitsIcon, UndoIcon } from '../components/Icons';
import { PopupDialog } from '../components/PopupDialog';
import { SectionHeader } from '../components/SectionHeader';
import { AnimatedEmptyState } from '../components/states/AnimatedEmptyState';
import { ErrorPopup } from '../components/states/ErrorPopup';
import { TopAppBar } from '../components/TopAppBar';
import { typography } from '../constants/typography';
import { EventItem, getOnThisDay, OnThisDayData } from '../services/wikipedia';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

export default function Index() {
  const router = useRouter();
  const [data, setData] = useState<OnThisDayData | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState({ month: new Date().getMonth() + 1, day: new Date().getDate() });

  const scrollViewRef = useRef<ScrollView>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [sectionY, setSectionY] = useState({ modern: 0, medieval: 0, ancient: 0, births: 0, deaths: 0 });

  const handleReadMore = useCallback((item: EventItem) => {
    if (item.title) {
      router.push(`/wiki/${encodeURIComponent(item.title)}`);
    }
  }, [router]);

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(currentDate.month);
  const [errorVisible, setErrorVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const fetchData = async (month: number, day: number) => {
    setLoading(true);
    try {
      const events = await getOnThisDay(month, day);
      setData(events);
    } catch (e) {
      console.error(e);
      setErrorMessage('Failed to retrieve today\'s historical events. The timeline is currently obscured.');
      setErrorVisible(true);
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


  const deduplicate = useCallback((events: EventItem[] = []) => {
    const seen = new Set();
    return events.filter(e => {
      const key = `${e.title}-${e.year}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, []);

  const modernEvents = deduplicate(data?.events?.filter(e => e.era === 'modern') ?? []);
  const medievalEvents = deduplicate(data?.events?.filter(e => e.era === 'medieval') ?? []);
  const ancientEvents = deduplicate(data?.events?.filter(e => e.era === 'ancient') ?? []);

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
                <EventCard key={`modern-${index}`} item={item} categoryName="Modern Event" onReadMore={handleReadMore} />
              ))}
            </View>
          )}

          {/* Medieval Events Section */}
          {medievalEvents.length > 0 && (
            <View className="mt-4 mb-6" onLayout={(e) => setSectionY(prev => ({ ...prev, medieval: e.nativeEvent.layout.y }))}>
              {medievalEvents.slice(0, 10).map((item, index) => (
                <EventCard key={`medieval-${index}`} item={item} categoryName="Medieval Event" onReadMore={handleReadMore} />
              ))}
            </View>
          )}

          {/* Ancient Events Section */}
          {ancientEvents.length > 0 && (
            <View className="mt-4 mb-6" onLayout={(e) => setSectionY(prev => ({ ...prev, ancient: e.nativeEvent.layout.y }))}>
              {ancientEvents.slice(0, 10).map((item, index) => (
                <EventCard key={`ancient-${index}`} item={item} categoryName="Ancient Event" onReadMore={handleReadMore} />
              ))}
            </View>
          )}

          {/* Notable Births Section */}
          {data?.births && data.births.length > 0 && (
            <View className="mt-4 mb-6" onLayout={(e) => setSectionY(prev => ({ ...prev, births: e.nativeEvent.layout.y }))}>
              <SectionHeader label="NOTABLE BIRTHS" />
              {data.births.slice(0, 5).map((item, index) => (
                <CompactCard key={`birth-${index}`} item={item} onReadMore={handleReadMore} />
              ))}
            </View>
          )}

          {/* Notable Deaths Section */}
          {data?.deaths && data.deaths.length > 0 && (
            <View className="mt-4 mb-6" onLayout={(e) => setSectionY(prev => ({ ...prev, deaths: e.nativeEvent.layout.y }))}>
              <SectionHeader label="NOTABLE DEATHS" />
              {data.deaths.slice(0, 5).map((item, index) => (
                <CompactCard key={`death-${index}`} item={item} onReadMore={handleReadMore} />
              ))}
            </View>
          )}

          {(!data || (!data.events?.length && !data.births?.length && !data.deaths?.length)) && !loading && (
            <AnimatedEmptyState
              title="The Chronicles are Silent"
              description="We could not retrieve today's historical records. The archives may be temporarily inaccessible."
              source={require('../../assets/images/wiki_idle.jpg')}
              actionLabel="Retry Connection"
              onAction={() => fetchData(currentDate.month, currentDate.day)}
              icon="refresh"
            />
          )}

          <View className="h-[100px]" />
        </ScrollView>
      )}

      {/* Date Picker Popup Dialog */}
      <PopupDialog
        visible={showDatePicker}
        onClose={() => setShowDatePicker(false)}
      >
        <Text className="text-xl text-on-surface text-center mb-5" style={typography.serif}>Jump to Date</Text>

        <View className="flex-row flex-wrap gap-2 justify-center mb-6">
          {MONTHS.map((m, i) => {
            const isActive = selectedMonth === i + 1;
            return (
              <TouchableOpacity
                key={m}
                onPress={() => setSelectedMonth(i + 1)}
                className={`px-4 py-2 rounded-full border ${isActive ? 'bg-primary border-primary' : 'bg-surface-container border-[var(--color-button-border)]'}`}
              >
                <Text
                  className={`text-sm ${isActive ? 'text-on-primary' : 'text-on-surface'}`}
                  style={isActive ? typography.semiBold : typography.medium}
                >
                  {m}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <ScrollView contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
          {DAYS.map(d => (
            <TouchableOpacity
              key={d}
              onPress={() => { setShowDatePicker(false); setCurrentDate({ month: selectedMonth, day: d }); }}
              className="w-10 h-10 rounded-full bg-surface-container justify-center items-center border border-[var(--color-button-border)]"
            >
              <Text className="text-sm text-on-surface" style={typography.medium}>{d}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </PopupDialog>

      {/* Scroll to Top FAB */}
      {showScrollTop && (
        <TouchableOpacity
          className="absolute right-5 bottom-[90px] w-12 h-12 rounded-full bg-primary justify-center items-center shadow-[0px_4px_8px_rgba(0,0,0,0.4)] elevation-6 z-10"
          onPress={scrollToTop}
        >
          <MaterialIcons name="arrow-upward" size={24} color="var(--color-background)" />
        </TouchableOpacity>
      )}

      <ErrorPopup
        visible={errorVisible}
        message={errorMessage}
        onClose={() => setErrorVisible(false)}
        onRetry={() => fetchData(currentDate.month, currentDate.day)}
      />
    </View>
  );
}
