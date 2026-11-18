import {View, Text} from 'react-native';
import { SafeAreaView as RNSafeAreaView} from "react-native-safe-area-context";
import {styled} from "nativewind";
const SafeAreaView = styled(RNSafeAreaView);

const Calendar = () => {
  return (
    <SafeAreaView className="flex-1 p-5">
      <Text>Calendar</Text>
    </SafeAreaView>
  );
};

export default Calendar;