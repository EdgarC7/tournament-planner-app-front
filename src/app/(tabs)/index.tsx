import '../../../global.css';
import { Link } from 'expo-router';
import { HOME_OVERVIEW, NUM_COLUMNS, HOME_SCHEDULE } from '../../../constants/data';
import { FlatList, Text, View } from 'react-native';
import { SafeAreaView as RNSafeAreaView } from 'react-native-safe-area-context';
import { styled } from 'nativewind';
import ListHeading from '../../../components/ListHeading';
import TourOverviewCards from '../../../components/TourOverviewCards';
import ScheduleEventCard from '../../../components/ScheduleEventCard';
const SafeAreaView = styled(RNSafeAreaView);

export default function App() {
  return (
    <SafeAreaView className="flex-1 p-5">
      <Text className="text-5xl font-sans-extrabold">Welcome back!!</Text>
      <View>
        <ListHeading eyebrow="Up next" title="Your Schedule" />
        <ScheduleEventCard {...HOME_SCHEDULE} />
      </View>
      <View>
        <ListHeading eyebrow="At a glance" title="Tour Overview" />
        <FlatList
          data={HOME_OVERVIEW}
          keyExtractor={(item) => item.label}
          // horizontal
          // showsHorizontalScrollIndicator={false}
          numColumns={NUM_COLUMNS}
          scrollEnabled={false}
          columnWrapperClassName="upcoming-row"
          ListEmptyComponent={<Text>No upcoming events</Text>}
          renderItem={({ item }) => <TourOverviewCards {...item} />}
        />
      </View>
    </SafeAreaView>
  );
}
