import { MaterialIcons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Modal, NativeScrollEvent, NativeSyntheticEvent, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BottomNavBar } from '../components/BottomNavBar';
import { CompactCard } from '../components/CompactCard';
import { EventCard } from '../components/EventCard';
import { TopAppBar } from '../components/TopAppBar';
import { EventItem, getOnThisDay, OnThisDayData } from '../services/wikipedia';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

export default function Index() {
  const [activeTab, setActiveTab] = useState<'today' | 'archive' | 'exhibits' | 'wiki' | 'saved'>('today');
  const [data, setData] = useState<OnThisDayData | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState({ month: new Date().getMonth() + 1, day: new Date().getDate() });

  const scrollViewRef = useRef<ScrollView>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [sectionY, setSectionY] = useState({ modern: 0, medieval: 0, ancient: 0, births: 0, deaths: 0 });

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(currentDate.month);

  useEffect(() => {
    fetchData(currentDate.month, currentDate.day);
  }, [currentDate]);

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

  // Helper to remove duplicates by event title and year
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
    <View style={styles.container}>
      <TopAppBar
        title="ON THIS DAY"
        onCalendarPress={() => setShowDatePicker(true)}
        onRevertPress={() => setCurrentDate({ month: new Date().getMonth() + 1, day: new Date().getDate() })}
      />

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="var(--color-primary)" />
        </View>
      ) : (
        <ScrollView
          ref={scrollViewRef}
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
        >
          {/* Header Context */}
          <View style={styles.headerContext}>
            <View style={styles.titleRow}>
              <Text style={styles.eyebrowText}>ON THIS DAY</Text>
              <Text style={styles.dateText}>
                {new Date(2024, currentDate.month - 1, currentDate.day).toLocaleDateString('en-US', { month: 'long', day: 'numeric' }).toUpperCase()}
              </Text>
            </View>
            <Text style={styles.subtitleText}>Discover the pivotal events, notable births, and deaths that shaped the world on this date.</Text>

            {/* Unified Quick Nav */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.eraNavScroll} contentContainerStyle={styles.eraNavContent}>
              {modernEvents.length > 0 && (
                <TouchableOpacity style={styles.eraNavBtn} onPress={() => scrollToSection(sectionY.modern)}>
                  <MaterialIcons name="history" size={16} color="var(--color-primary)" />
                  <Text style={styles.eraNavText}>Modern</Text>
                </TouchableOpacity>
              )}
              {medievalEvents.length > 0 && (
                <TouchableOpacity style={styles.eraNavBtn} onPress={() => scrollToSection(sectionY.medieval)}>
                  <MaterialIcons name="account-balance" size={16} color="var(--color-primary)" />
                  <Text style={styles.eraNavText}>Medieval</Text>
                </TouchableOpacity>
              )}
              {ancientEvents.length > 0 && (
                <TouchableOpacity style={styles.eraNavBtn} onPress={() => scrollToSection(sectionY.ancient)}>
                  <MaterialIcons name="museum" size={16} color="var(--color-primary)" />
                  <Text style={styles.eraNavText}>Ancient</Text>
                </TouchableOpacity>
              )}
              {data?.births && data.births.length > 0 && (
                <TouchableOpacity style={styles.eraNavBtn} onPress={() => scrollToSection(sectionY.births)}>
                  <MaterialIcons name="child-care" size={16} color="var(--color-primary)" />
                  <Text style={styles.eraNavText}>Births</Text>
                </TouchableOpacity>
              )}
              {data?.deaths && data.deaths.length > 0 && (
                <TouchableOpacity style={styles.eraNavBtn} onPress={() => scrollToSection(sectionY.deaths)}>
                  <MaterialIcons name="nights-stay" size={16} color="var(--color-primary)" />
                  <Text style={styles.eraNavText}>Deaths</Text>
                </TouchableOpacity>
              )}
            </ScrollView>
          </View>

          {/* Modern Events Section */}
          {modernEvents.length > 0 && (
            <View
              style={styles.sectionContainer}
              onLayout={(e) => setSectionY(prev => ({ ...prev, modern: e.nativeEvent.layout.y }))}
            >
              {modernEvents.slice(0, 10).map((item, index) => (
                <EventCard key={`modern-${index}`} item={item} categoryName="Modern Event" />
              ))}
            </View>
          )}

          {/* Medieval Events Section */}
          {medievalEvents.length > 0 && (
            <View
              style={styles.sectionContainer}
              onLayout={(e) => setSectionY(prev => ({ ...prev, medieval: e.nativeEvent.layout.y }))}
            >
              {medievalEvents.slice(0, 10).map((item, index) => (
                <EventCard key={`medieval-${index}`} item={item} categoryName="Medieval Event" />
              ))}
            </View>
          )}

          {/* Ancient Events Section */}
          {ancientEvents.length > 0 && (
            <View
              style={styles.sectionContainer}
              onLayout={(e) => setSectionY(prev => ({ ...prev, ancient: e.nativeEvent.layout.y }))}
            >
              {ancientEvents.slice(0, 10).map((item, index) => (
                <EventCard key={`ancient-${index}`} item={item} categoryName="Ancient Event" />
              ))}
            </View>
          )}

          {/* Notable Births Section */}
          {data?.births && data.births.length > 0 && (
            <View
              style={styles.sectionContainer}
              onLayout={(e) => setSectionY(prev => ({ ...prev, births: e.nativeEvent.layout.y }))}
            >
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>NOTABLE BIRTHS</Text>
                <View style={styles.sectionLine} />
              </View>
              {data.births.slice(0, 5).map((item, index) => (
                <CompactCard key={`birth-${index}`} item={item} />
              ))}
            </View>
          )}

          {/* Notable Deaths Section */}
          {data?.deaths && data.deaths.length > 0 && (
            <View
              style={styles.sectionContainer}
              onLayout={(e) => setSectionY(prev => ({ ...prev, deaths: e.nativeEvent.layout.y }))}
            >
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>NOTABLE DEATHS</Text>
                <View style={styles.sectionLine} />
              </View>
              {data.deaths.slice(0, 5).map((item, index) => (
                <CompactCard key={`death-${index}`} item={item} />
              ))}
            </View>
          )}

          <View style={{ height: 100 }} />
        </ScrollView>
      )}

      {/* Date Picker Modal */}
      <Modal visible={showDatePicker} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Jump to Date</Text>

            {/* Replaced ScrollView with a Grid for months so it doesn't need to be scrolled */}
            <View style={styles.monthsGrid}>
              {MONTHS.map((m, i) => {
                const isActive = selectedMonth === i + 1;
                return (
                  <TouchableOpacity key={m} onPress={() => setSelectedMonth(i + 1)} style={[styles.monthBtn, isActive && styles.monthBtnActive]}>
                    <Text style={[styles.monthText, isActive && styles.monthTextActive]}>{m}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <ScrollView contentContainerStyle={styles.daysGrid}>
              {DAYS.map(d => (
                <TouchableOpacity key={d} onPress={() => handleDateSelect(d)} style={styles.dayBtn}>
                  <Text style={styles.dayText}>{d}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <TouchableOpacity onPress={() => setShowDatePicker(false)} style={styles.closeBtn}>
              <Text style={styles.closeBtnText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Scroll to Top FAB */}
      {showScrollTop && (
        <TouchableOpacity style={styles.fab} onPress={scrollToTop}>
          <MaterialIcons name="arrow-upward" size={24} color="var(--color-background)" />
        </TouchableOpacity>
      )}

      <BottomNavBar activeTab={activeTab} onTabPress={(t) => setActiveTab(t as any)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'var(--color-background)',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'var(--color-background)',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingTop: 24,
  },
  headerContext: {
    marginBottom: 24,
    paddingHorizontal: 0,
    paddingTop: 8,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 8,
    gap: 8,
  },
  eyebrowText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 14,
    color: 'var(--color-primary)',
    letterSpacing: 2,
  },
  dateText: {
    fontFamily: 'PlayfairDisplay_600SemiBold',
    fontSize: 26,
    color: 'var(--color-on-surface)',
    letterSpacing: 2,
  },
  subtitleText: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 13,
    color: 'var(--color-on-surface-variant)',
    lineHeight: 20,
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  eraNavScroll: {
    maxHeight: 40,
    marginBottom: 16,
  },
  eraNavContent: {
    gap: 12,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  eraNavBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'var(--color-surface-container-high)',
    borderWidth: 1,
    borderColor: 'var(--color-primary-container)',
  },
  eraNavText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 12,
    color: 'var(--color-primary)',
    letterSpacing: 1,
  },
  sectionContainer: {
    marginTop: 16,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  sectionTitle: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 12,
    color: 'var(--color-on-surface-variant)',
    letterSpacing: 2,
  },
  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'var(--color-surface-container-low-border)',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 90,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'var(--color-primary)',
    justifyContent: 'center',
    alignItems: 'center',
    boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.4)',
    elevation: 6,
    zIndex: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: 'var(--color-surface-container-low)',
    borderRadius: 16,
    paddingVertical: 24,
    borderWidth: 1,
    borderColor: 'var(--color-surface-container-low-border)',
    boxShadow: '0px 8px 30px rgba(0, 0, 0, 0.9)',
  },
  modalTitle: {
    fontFamily: 'PlayfairDisplay_600SemiBold',
    fontSize: 20,
    color: 'var(--color-on-surface)',
    textAlign: 'center',
    marginBottom: 20,
  },
  monthsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  monthBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'var(--color-surface-container)',
    borderWidth: 1,
    borderColor: 'var(--color-button-border)',
  },
  monthBtnActive: {
    backgroundColor: 'var(--color-primary)',
    borderColor: 'var(--color-primary)',
  },
  monthText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 14,
    color: 'var(--color-on-surface)',
  },
  monthTextActive: {
    color: 'var(--color-on-primary)',
    fontFamily: 'PlusJakartaSans_600SemiBold',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  dayBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'var(--color-surface-container)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'var(--color-button-border)',
  },
  dayText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 14,
    color: 'var(--color-on-surface)',
  },
  closeBtn: {
    marginTop: 24,
    marginHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 24,
    backgroundColor: 'var(--color-surface-container-high)',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'var(--color-surface-container-low-border)',
  },
  closeBtnText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 14,
    color: 'var(--color-on-surface)',
  }
});
