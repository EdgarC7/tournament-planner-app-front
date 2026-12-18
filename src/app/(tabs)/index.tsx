import '../../../global.css';
import { HOME_OVERVIEW, NUM_COLUMNS, HOME_SCHEDULE } from '../../../constants/data';
import { icons } from '../../../constants/icons';
import { FlatList, Pressable, Text, View } from 'react-native';
import { SafeAreaView as RNSafeAreaView } from 'react-native-safe-area-context';
import { styled } from 'nativewind';
import ListHeading from '../../../components/ListHeading';
import TourOverviewCards from '../../../components/TourOverviewCards';
import ScheduleEventCard from '../../../components/ScheduleEventCard';
import { useCalendarSchedule } from '../../../components/CalendarScheduleProvider';

const SafeAreaView = styled(RNSafeAreaView);

export default function App() {
  const { isConnected, summary, error, isLoading, refresh } = useCalendarSchedule();
  const next = summary?.nextTournament;
  const nextCard = isConnected
    ? next && { ...next, iconCalendar: icons.calendar, iconChevronRight: icons.chevronRight }
    : HOME_SCHEDULE;
  const overview = summary
    ? HOME_OVERVIEW.map((item, index) => ({
        ...item,
        value: [
          String(summary.tournamentCount),
          summary.mostCommonSurface ?? '—',
          summary.mostCommonContinent ?? '—',
        ][index],
      }))
    : isConnected
      ? []
      : HOME_OVERVIEW;

  return (
    <SafeAreaView className="flex-1 p-5">
      <Text className="text-5xl font-sans-extrabold">Welcome back!!</Text>
      {error && (
        <Pressable accessibilityRole="button" onPress={() => void refresh()}>
          <Text accessibilityLiveRegion="polite" className="text-destructive">
            {error} Retry
          </Text>
        </Pressable>
      )}
      <View>
        <ListHeading eyebrow="Up next" title="Your Schedule" />
        {nextCard ? (
          <ScheduleEventCard {...nextCard} />
        ) : isLoading ? (
          <Text accessibilityLiveRegion="polite">Loading your schedule…</Text>
        ) : !error ? (
          <Text>No upcoming events</Text>
        ) : null}
      </View>
      {overview.length > 0 && (
        <View>
          <ListHeading eyebrow="At a glance" title="Tour Overview" />
          <FlatList
            data={overview}
            keyExtractor={(item) => item.label}
            numColumns={NUM_COLUMNS}
            scrollEnabled={false}
            columnWrapperClassName="upcoming-row"
            renderItem={({ item }) => <TourOverviewCards {...item} />}
          />
        </View>
      )}
    </SafeAreaView>
  );
}
