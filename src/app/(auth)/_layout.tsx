import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="sign-in" options={{ animationTypeForReplace: 'pop' }} />
      <Stack.Screen name="sign-up" options={{ animationTypeForReplace: 'push' }} />
    </Stack>
  );
}
