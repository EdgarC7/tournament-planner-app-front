import "../../../global.css"
import { Link } from "expo-router";
import { Text, View } from "react-native";
import { SafeAreaView as RNSafeAreaView} from "react-native-safe-area-context";
import {styled} from "nativewind";
const SafeAreaView = styled(RNSafeAreaView);
 
export default function App() {
  return (
    <SafeAreaView className="flex-1 p-5">
      <Text className="text-xl font-bold text-blue-500">
        Welcome to Nativewind!
      </Text>
      <Link href="/onboarding" className="mt-4 rounded bg-blue-500 px-4 py-2 text-black">
        Go to Onboarding
      </Link>
      <Link href="/(auth)/sign-in" className="mt-4 rounded bg-blue-500 px-4 py-2 text-black">
        Go to sign-in
      </Link>
      <Link href="/(auth)/sign-up" className="mt-4 rounded bg-blue-500 px-4 py-2 text-black">
        Go to sign-up
      </Link>
    </SafeAreaView>
  );
}