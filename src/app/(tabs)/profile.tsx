import { useAuth, useUser } from '@clerk/expo';
import { Text, View } from 'react-native';
import { SafeAreaView as RNSafeAreaView } from 'react-native-safe-area-context';
import { styled } from 'nativewind';
import { AuthButton, AuthError } from '../../../components/AuthForm';
import { useAuthForm } from '../../../lib/auth';

const SafeAreaView = styled(RNSafeAreaView);

export default function Profile() {
  const { signOut } = useAuth();
  const { user } = useUser();
  const form = useAuthForm();

  return (
    <SafeAreaView className="flex-1 p-5">
      <Text className="list-title" accessibilityRole="header">
        Profile
      </Text>
      <View className="auth-card mt-5 gap-3">
        {user?.fullName && <Text className="auth-label">{user.fullName}</Text>}
        <Text className="auth-subtitle">{user?.primaryEmailAddress?.emailAddress}</Text>
        <AuthError message={form.errors.form} />
        <AuthButton
          label="Sign out"
          busy={form.busy}
          onPress={() => void form.run(() => signOut(), 'We couldn’t sign you out. Try again.')}
        />
      </View>
    </SafeAreaView>
  );
}
