import { ClerkProvider, useAuth, useSession } from '@clerk/expo';
import { tokenCache } from '@clerk/expo/token-cache';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import '../../global.css';
import { useFonts } from 'expo-font';
import { useEffect } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { AuthButton, AuthCard, AuthError, AuthScreen } from '../../components/AuthForm';
import { colors } from '../../constants/theme';
import { useAuthForm } from '../../lib/auth';
import { isMockSchedule } from '../../lib/scheduleApi';

void SplashScreen.preventAutoHideAsync();
const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    'sans-regular': require('../../assets/fonts/PlusJakartaSans-Regular.ttf'),
    'sans-medium': require('../../assets/fonts/PlusJakartaSans-Medium.ttf'),
    'sans-semibold': require('../../assets/fonts/PlusJakartaSans-SemiBold.ttf'),
    'sans-bold': require('../../assets/fonts/PlusJakartaSans-Bold.ttf'),
    'sans-extrabold': require('../../assets/fonts/PlusJakartaSans-ExtraBold.ttf'),
    'sans-extralight': require('../../assets/fonts/PlusJakartaSans-ExtraLight.ttf'),
    'sans-light': require('../../assets/fonts/PlusJakartaSans-Light.ttf'),
  });

  useEffect(() => {
    if (fontError) console.error('Error loading fonts:', fontError);
    if (fontsLoaded || fontError) {
      void SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  if (isMockSchedule) {
    return (
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={false}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
        <Stack.Screen name="(tabs)" />
      </Stack>
    );
  }

  if (!publishableKey) {
    return (
      <AuthScreen>
        <AuthCard
          title="Sign-in is unavailable"
          description="Baseline couldn’t start authentication. Please try again later."
        />
      </AuthScreen>
    );
  }

  return (
    <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
      <RootNavigator />
    </ClerkProvider>
  );
}

function RootNavigator() {
  const { isLoaded, isSignedIn, signOut } = useAuth();
  const { session } = useSession();
  const { isSignedIn: hasSession } = useAuth({ treatPendingAsSignedOut: false });
  const form = useAuthForm();

  if (!isLoaded) {
    return (
      <View className="flex-1 items-center justify-center gap-3 bg-background">
        <ActivityIndicator color={colors.foreground} />
        <Text className="auth-helper" accessibilityRole="progressbar">
          Opening Baseline…
        </Text>
      </View>
    );
  }

  if ((hasSession && !isSignedIn) || session?.currentTask) {
    return (
      <AuthScreen>
        <AuthCard
          title="Your account needs attention"
          description={
            session?.currentTask?.key === 'reset-password'
              ? 'Sign out, then choose Forgot password to reset your password.'
              : 'Finish the required account step in your Clerk Account Portal, then sign in again.'
          }
        >
          <AuthError message={form.errors.form} />
          <AuthButton
            label="Sign out"
            busy={form.busy}
            onPress={() => void form.run(() => signOut(), 'We couldn’t sign you out. Try again.')}
          />
        </AuthCard>
      </AuthScreen>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: 'white' } }}>
      <Stack.Protected guard={isSignedIn}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" />
      </Stack.Protected>
      <Stack.Protected guard={!isSignedIn}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}
