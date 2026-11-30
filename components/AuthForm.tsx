import { clsx } from 'clsx';
import { Link, type Href } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { styled } from 'nativewind';
import { useEffect, useId, useState, type ComponentRef, type ReactNode, type Ref } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { SafeAreaView as RNSafeAreaView } from 'react-native-safe-area-context';
import { icons } from '../constants/icons';
import { colors } from '../constants/theme';

const SafeAreaView = styled(RNSafeAreaView);
export type AuthInput = ComponentRef<typeof TextInput>;

export function AuthScreen({ children }: { children: ReactNode }) {
  return (
    <SafeAreaView className="auth-safe-area">
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          className="auth-scroll"
          contentContainerClassName="auth-content"
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <View className="auth-shell">
            <View className="auth-hero">
              <View className="auth-court" pointerEvents="none" accessible={false}>
                <View className="auth-court-singles" />
                <View className="auth-court-net" />
                <View className="auth-court-center" />
              </View>
              <View className="auth-logo-wrap">
                <View className="auth-logo-mark">
                  <Image
                    source={icons.tennisBall}
                    resizeMode="contain"
                    style={{ width: 20, height: 20 }}
                    accessible={false}
                  />
                </View>
                <Text className="auth-wordmark">Baseline</Text>
              </View>
              <Text className="auth-hero-title">Your season starts here.</Text>
              <Text className="auth-hero-copy">Plan your tournament season.</Text>
            </View>
            {children}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const destinations = [
  { mode: 'sign-in', label: 'Sign in', href: '/(auth)/sign-in' },
  { mode: 'sign-up', label: 'Create account', href: '/(auth)/sign-up' },
] as const satisfies readonly { mode: string; label: string; href: Href }[];

export function AuthTabs({
  active,
  disabled,
}: {
  active: 'sign-in' | 'sign-up';
  disabled: boolean;
}) {
  return (
    <View className="auth-tabs">
      {destinations.map(({ mode, label, href }) => {
        const selected = mode === active;
        const segment = (
          <Pressable
            className={clsx('auth-tab', selected && 'auth-tab-active')}
            accessibilityRole="tab"
            accessibilityState={{ selected, disabled: disabled && !selected }}
            disabled={disabled || selected}
          >
            <Text className={clsx('auth-tab-text', selected && 'auth-tab-text-active')}>
              {label}
            </Text>
          </Pressable>
        );

        return selected || disabled ? (
          <View key={mode} className="flex-1">
            {segment}
          </View>
        ) : (
          <Link key={mode} href={href} replace asChild>
            {segment}
          </Link>
        );
      })}
    </View>
  );
}

export function AuthCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <View className="auth-card">
      <View className="mb-5 gap-1">
        <Text className="auth-title" accessibilityRole="header">
          {title}
        </Text>
        <Text className="auth-subtitle">{description}</Text>
      </View>
      <View className="auth-form">{children}</View>
    </View>
  );
}

export function AuthField({
  label,
  error,
  password,
  ...props
}: TextInputProps & {
  label: string;
  error?: string;
  password?: boolean;
  ref?: Ref<AuthInput>;
}) {
  const labelId = useId();
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);

  return (
    <View className="auth-field">
      <Text nativeID={labelId} className="auth-label">
        {label}
      </Text>
      <View
        className={clsx(
          'auth-input-frame',
          focused && 'auth-input-focused',
          error && 'auth-input-error',
        )}
      >
        <TextInput
          {...props}
          className="auth-input"
          accessibilityLabel={label}
          accessibilityLabelledBy={labelId}
          placeholderTextColor={colors.mutedForeground}
          secureTextEntry={password && !visible}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        {password && (
          <Pressable
            className="auth-text-action"
            accessibilityRole="button"
            accessibilityLabel={visible ? 'Hide password' : 'Show password'}
            onPress={() => setVisible((current) => !current)}
            disabled={props.editable === false}
          >
            <Text className="auth-link">{visible ? 'Hide' : 'Show'}</Text>
          </Pressable>
        )}
      </View>
      <AuthError message={error} />
    </View>
  );
}

export function EmailField(props: Omit<Parameters<typeof AuthField>[0], 'label'>) {
  return (
    <AuthField
      label="Email"
      placeholder="you@example.com"
      autoCapitalize="none"
      autoComplete="email"
      autoCorrect={false}
      keyboardType="email-address"
      {...props}
    />
  );
}

export function CodeField({
  onChangeText,
  ...props
}: Omit<Parameters<typeof AuthField>[0], 'label'>) {
  return (
    <AuthField
      label="Verification code"
      placeholder="6-digit code"
      keyboardType="number-pad"
      autoComplete="one-time-code"
      onChangeText={(value) => onChangeText?.(value.replace(/\D/g, '').slice(0, 6))}
      {...props}
    />
  );
}

export function AuthError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <Text className="auth-error" accessibilityRole="alert" accessibilityLiveRegion="polite">
      {message}
    </Text>
  );
}

export function AuthButton({
  label,
  busy,
  onPress,
}: {
  label: string;
  busy: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      className={clsx('auth-button', busy && 'auth-button-disabled')}
      accessibilityRole="button"
      accessibilityState={{ disabled: busy, busy }}
      disabled={busy}
      onPress={onPress}
    >
      {busy && <ActivityIndicator color={colors.foreground} />}
      <Text className="auth-button-text">{label}</Text>
    </Pressable>
  );
}

export function AuthAction({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      className="auth-text-action"
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
    >
      <Text className={clsx('auth-link', disabled && 'opacity-60')}>{label}</Text>
    </Pressable>
  );
}

export function ResendCode({
  availableAt,
  busy,
  onPress,
  sent,
}: {
  availableAt: number;
  busy: boolean;
  onPress: () => void;
  sent: boolean;
}) {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    if (now >= availableAt) return;
    const timeout = setTimeout(() => setNow(Date.now()), Math.min(1_000, availableAt - now));
    return () => clearTimeout(timeout);
  }, [availableAt, now]);

  const remaining = Math.max(0, Math.ceil((availableAt - now) / 1_000));
  return (
    <AuthAction
      label={remaining ? `Resend code in ${remaining}s` : sent ? 'Resend code' : 'Send code'}
      disabled={busy || remaining > 0}
      onPress={onPress}
    />
  );
}
