import { useSignUp } from '@clerk/expo';
import { useRef, useState } from 'react';
import { Platform, Text, View } from 'react-native';
import {
  AuthAction,
  AuthButton,
  AuthCard,
  AuthError,
  AuthField,
  AuthScreen,
  AuthTabs,
  CodeField,
  EmailField,
  ResendCode,
  type AuthInput,
} from '../../../components/AuthForm';
import {
  isEmail,
  isEmailCode,
  MIN_PASSWORD_LENGTH,
  PASSWORD_LENGTH_MESSAGE,
  requireClerkSuccess,
  useAuthForm,
  useResendCooldown,
} from '../../../lib/auth';

export default function SignUp() {
  const { signUp, fetchStatus } = useSignUp();
  const form = useAuthForm();
  const cooldown = useResendCooldown();
  const busy = form.busy || fetchStatus === 'fetching';
  const [step, setStep] = useState<'details' | 'verify' | 'finish'>('details');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const emailInput = useRef<AuthInput>(null);
  const passwordInput = useRef<AuthInput>(null);

  async function sendCode() {
    requireClerkSuccess(await signUp.verifications.sendEmailCode());
    setCode('');
    setCodeSent(true);
    cooldown.start();
  }

  async function finish() {
    setStep('finish');
    requireClerkSuccess(await signUp.finalize());
  }

  function createAccount() {
    if (busy) return;
    const fullName = name.trim();
    const emailAddress = email.trim();
    const errors = {
      name: !fullName ? 'Enter your name.' : undefined,
      email: !isEmail(emailAddress) ? 'Enter a valid email address.' : undefined,
      password: password.length < MIN_PASSWORD_LENGTH ? PASSWORD_LENGTH_MESSAGE : undefined,
    };
    if (Object.values(errors).some(Boolean)) {
      form.setErrors(errors);
      return;
    }

    void form.run(async () => {
      const [firstName, ...surname] = fullName.split(/\s+/);
      requireClerkSuccess(
        await signUp.password({
          emailAddress,
          password,
          firstName,
          lastName: surname.join(' ') || undefined,
        }),
      );
      setPassword('');
      setEmail(emailAddress);

      if (signUp.status === 'complete') {
        await finish();
        return;
      }

      if (signUp.unverifiedFields.includes('email_address') && signUp.missingFields.length === 0) {
        setStep('verify');
        try {
          await sendCode();
        } catch {
          form.setErrors({ form: 'We couldn’t send a code. Tap Send code to try again.' });
        }
        return;
      }

      form.setErrors({
        form: 'This account requires additional information before it can be created.',
      });
    }, 'We couldn’t finish signing you up. Try again.');
  }

  function verify() {
    if (busy) return;
    if (!isEmailCode(code)) {
      form.setErrors({ code: 'Enter the 6-digit code from your email.' });
      return;
    }

    void form.run(async () => {
      if (signUp.status !== 'complete') {
        requireClerkSuccess(await signUp.verifications.verifyEmailCode({ code }));
      }
      if (signUp.status === 'complete') {
        setCode('');
        await finish();
      } else {
        form.setErrors({
          form: 'This account requires additional verification before it can be activated.',
        });
      }
    }, 'We couldn’t verify that code. Try again.');
  }

  function editEmail() {
    void form.run(async () => {
      requireClerkSuccess(await signUp.reset());
      setCode('');
      setCodeSent(false);
      cooldown.reset();
      setStep('details');
    }, 'We couldn’t restart sign-up. Try again.');
  }

  return (
    <AuthScreen>
      {step === 'details' && <AuthTabs active="sign-up" disabled={busy} />}
      {step === 'details' && (
        <AuthCard
          title="Join Baseline"
          description="Create a player account and start building your tour."
        >
          <AuthField
            label="Full name"
            placeholder="Jamie Miller"
            value={name}
            editable={!busy}
            autoComplete="name"
            autoCapitalize="words"
            autoCorrect={false}
            returnKeyType="next"
            onSubmitEditing={() => emailInput.current?.focus()}
            onChangeText={(value) => {
              setName(value);
              form.clearError('name');
            }}
            error={form.errors.name}
          />
          <EmailField
            ref={emailInput}
            value={email}
            editable={!busy}
            returnKeyType="next"
            onSubmitEditing={() => passwordInput.current?.focus()}
            onChangeText={(value) => {
              setEmail(value);
              form.clearError('email');
            }}
            error={form.errors.email}
          />
          <AuthField
            ref={passwordInput}
            label="Password"
            password
            placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
            value={password}
            editable={!busy}
            autoComplete="new-password"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="go"
            onSubmitEditing={createAccount}
            onChangeText={(value) => {
              setPassword(value);
              form.clearError('password');
            }}
            error={form.errors.password}
          />
          <AuthError message={form.errors.form} />
          <AuthButton label="Create player account" busy={busy} onPress={createAccount} />
        </AuthCard>
      )}
      {step === 'verify' && (
        <AuthCard
          title="Verify your email"
          description={
            codeSent
              ? `Enter the verification code sent to ${email}.`
              : `Request a verification code for ${email}.`
          }
        >
          {codeSent && (
            <CodeField
              value={code}
              editable={!busy}
              returnKeyType="done"
              onSubmitEditing={verify}
              onChangeText={(value) => {
                setCode(value);
                form.clearError('code');
              }}
              error={form.errors.code}
            />
          )}
          <AuthError message={form.errors.form} />
          {codeSent && <AuthButton label="Verify and continue" busy={busy} onPress={verify} />}
          <View className="flex-row flex-wrap justify-between">
            <ResendCode
              availableAt={cooldown.availableAt}
              busy={busy}
              sent={codeSent}
              onPress={() => void form.run(sendCode, 'We couldn’t send a code. Try again.')}
            />
            <AuthAction label="Change email" disabled={busy} onPress={editEmail} />
          </View>
        </AuthCard>
      )}
      {step === 'finish' && (
        <AuthCard title="Your account is ready" description="Continue to your Baseline tour.">
          <AuthError message={form.errors.form} />
          <AuthButton
            label="Continue to Baseline"
            busy={busy}
            onPress={() => void form.run(finish, 'We couldn’t start your session. Try again.')}
          />
          <AuthAction label="Back to sign up" disabled={busy} onPress={editEmail} />
        </AuthCard>
      )}
      {Platform.OS === 'web' && <View nativeID="clerk-captcha" />}
      {step === 'details' && (
        <Text className="auth-helper px-2 text-center">
          You’ll verify your email before you can sign in.
        </Text>
      )}
    </AuthScreen>
  );
}
