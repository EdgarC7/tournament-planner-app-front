import { useSignIn } from '@clerk/expo';
import { useRef, useState } from 'react';
import { View } from 'react-native';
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
  authErrorCode,
  isEmail,
  isEmailCode,
  MIN_PASSWORD_LENGTH,
  PASSWORD_LENGTH_MESSAGE,
  requireClerkSuccess,
  useAuthForm,
  useResendCooldown,
} from '../../../lib/auth';

const factors = {
  email_code: { label: 'Email', instructions: 'Enter the code from your email.' },
  phone_code: { label: 'Text message', instructions: 'Enter the code from your text message.' },
  totp: {
    label: 'Authenticator app',
    instructions: 'Enter the current code from your authenticator app.',
  },
  backup_code: { label: 'Backup code', instructions: 'Enter one of your unused backup codes.' },
} as const;
type Factor = keyof typeof factors;
type Step = 'credentials' | 'recovery' | 'reset-code' | 'new-password' | 'challenge' | 'finish';

export default function SignIn() {
  const { signIn, fetchStatus } = useSignIn();
  const form = useAuthForm();
  const cooldown = useResendCooldown();
  const busy = form.busy || fetchStatus === 'fetching';
  const [step, setStep] = useState<Step>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [factor, setFactor] = useState<Factor>('email_code');
  const [codeSent, setCodeSent] = useState(false);
  const [hasResetAttempt, setHasResetAttempt] = useState(false);
  const passwordInput = useRef<AuthInput>(null);

  const offeredFactors = Object.keys(factors).filter(
    (strategy): strategy is Factor =>
      !!signIn.supportedSecondFactors?.some((offered) => offered.strategy === strategy),
  );

  async function signInNextStep() {
    if (signIn.status === 'complete') {
      setStep('finish');
      requireClerkSuccess(await signIn.finalize());
      return;
    }
    if (signIn.status === 'needs_new_password') {
      setStep('new-password');
      return;
    }
    if (signIn.status === 'needs_client_trust' || signIn.status === 'needs_second_factor') {
      const nextFactor = Object.keys(factors).find(
        (strategy): strategy is Factor =>
          !!signIn.supportedSecondFactors?.some((offered) => offered.strategy === strategy),
      );
      if (nextFactor) {
        await selectFactor(nextFactor);
        return;
      }
    }
    form.setErrors({ form: 'Your account requires a sign-in method that’s unavailable here.' });
  }

  function submitCredentials() {
    if (busy) return;
    const emailAddress = email.trim();
    const errors = {
      email: !isEmail(emailAddress) ? 'Enter a valid email address.' : undefined,
      password: !password ? 'Enter your password.' : undefined,
    };
    if (Object.values(errors).some(Boolean)) {
      form.setErrors(errors);
      return;
    }

    void form.run(async () => {
      requireClerkSuccess(await signIn.password({ emailAddress, password }));
      setEmail(emailAddress);
      setPassword('');
      await signInNextStep();
    }, 'We couldn’t sign you in. Try again.');
  }

  async function sendFactorCode(method: Factor) {
    if (method === 'email_code') requireClerkSuccess(await signIn.mfa.sendEmailCode());
    if (method === 'phone_code') requireClerkSuccess(await signIn.mfa.sendPhoneCode());
    setCode('');
    setCodeSent(true);
    cooldown.start();
  }

  async function selectFactor(method: Factor) {
    setFactor(method);
    setCode('');
    setCodeSent(false);
    cooldown.reset();
    setStep('challenge');
    if (method === 'email_code' || method === 'phone_code') {
      await sendFactorCode(method);
    }
  }

  function startRecovery() {
    if (busy) return;
    const identifier = email.trim();
    if (!isEmail(identifier)) {
      form.setErrors({ email: 'Enter a valid email address.' });
      return;
    }

    void form.run(async () => {
      const result = await signIn.create({ identifier });
      const missingAccount = authErrorCode(result.error) === 'form_identifier_not_found';
      if (!missingAccount) {
        requireClerkSuccess(result);
        requireClerkSuccess(await signIn.resetPasswordEmailCode.sendCode());
      }
      setHasResetAttempt(!missingAccount);
      setEmail(identifier);
      setCode('');
      cooldown.start();
      setStep('reset-code');
    }, 'We couldn’t request a reset code. Try again.');
  }

  function resendRecoveryCode() {
    void form.run(async () => {
      if (hasResetAttempt) requireClerkSuccess(await signIn.resetPasswordEmailCode.sendCode());
      setCode('');
      cooldown.start();
    }, 'We couldn’t send a reset code. Try again.');
  }

  function verifyCode() {
    if (busy) return;
    const isReset = step === 'reset-code';
    const value = code.trim();
    const usesBackupCode = !isReset && factor === 'backup_code';
    if (usesBackupCode ? !value : !isEmailCode(value)) {
      form.setErrors({ code: usesBackupCode ? 'Enter a backup code.' : 'Enter the 6-digit code.' });
      return;
    }

    void form.run(async () => {
      if (isReset) {
        if (!hasResetAttempt) {
          form.setErrors({
            code: 'That code is invalid or expired. Check your email address and request a new code.',
          });
          return;
        }
        requireClerkSuccess(await signIn.resetPasswordEmailCode.verifyCode({ code: value }));
      } else {
        const verify = {
          email_code: () => signIn.mfa.verifyEmailCode({ code: value }),
          phone_code: () => signIn.mfa.verifyPhoneCode({ code: value }),
          totp: () => signIn.mfa.verifyTOTP({ code: value }),
          backup_code: () => signIn.mfa.verifyBackupCode({ code: value }),
        };
        requireClerkSuccess(await verify[factor]());
      }
      setCode('');
      await signInNextStep();
    }, 'We couldn’t verify the code. Try again.');
  }

  function updatePassword() {
    if (busy) return;
    if (password.length < MIN_PASSWORD_LENGTH) {
      form.setErrors({ password: PASSWORD_LENGTH_MESSAGE });
      return;
    }
    void form.run(async () => {
      requireClerkSuccess(
        await signIn.resetPasswordEmailCode.submitPassword({
          password,
          signOutOfOtherSessions: true,
        }),
      );
      setPassword('');
      await signInNextStep();
    }, 'We couldn’t update your password. Try again.');
  }

  function goTo(nextStep: 'credentials' | 'recovery') {
    if (busy) return;
    void form.run(async () => {
      requireClerkSuccess(await signIn.reset());
      setPassword('');
      setCode('');
      setCodeSent(false);
      setHasResetAttempt(false);
      cooldown.reset();
      setStep(nextStep);
    }, 'We couldn’t restart sign-in. Try again.');
  }

  const deliveredFactor = factor === 'email_code' || factor === 'phone_code';
  const challenge = step === 'challenge';
  const canVerify = !challenge || !deliveredFactor || codeSent;

  return (
    <AuthScreen>
      {step === 'credentials' && <AuthTabs active="sign-in" disabled={busy} />}
      {step === 'credentials' && (
        <AuthCard title="Welcome back" description="Sign in to pick up where you left off.">
          <EmailField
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
            placeholder="Enter your password"
            value={password}
            editable={!busy}
            autoComplete="current-password"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="go"
            onSubmitEditing={submitCredentials}
            onChangeText={(value) => {
              setPassword(value);
              form.clearError('password');
            }}
            error={form.errors.password}
          />
          <AuthError message={form.errors.form} />
          <AuthButton label="Sign in to Baseline" busy={busy} onPress={submitCredentials} />
          <View className="items-center">
            <AuthAction label="Forgot password?" disabled={busy} onPress={() => goTo('recovery')} />
          </View>
        </AuthCard>
      )}
      {step === 'recovery' && (
        <AuthCard
          title="Reset your password"
          description="Enter the email address for your Baseline account."
        >
          <EmailField
            value={email}
            editable={!busy}
            returnKeyType="go"
            onSubmitEditing={startRecovery}
            onChangeText={(value) => {
              setEmail(value);
              form.clearError('email');
            }}
            error={form.errors.email}
          />
          <AuthError message={form.errors.form} />
          <AuthButton label="Send reset code" busy={busy} onPress={startRecovery} />
          <AuthAction label="Back to sign in" disabled={busy} onPress={() => goTo('credentials')} />
        </AuthCard>
      )}
      {(step === 'reset-code' || challenge) && (
        <AuthCard
          title={challenge ? 'Verify your sign-in' : 'Check your email'}
          description={
            challenge
              ? canVerify
                ? factors[factor].instructions
                : `Request a code by ${factor === 'email_code' ? 'email' : 'text message'}.`
              : `If there’s an account for ${email}, it will receive a reset code.`
          }
        >
          {canVerify &&
            (challenge && factor === 'backup_code' ? (
              <AuthField
                label="Backup code"
                value={code}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!busy}
                returnKeyType="go"
                onSubmitEditing={verifyCode}
                onChangeText={(value) => {
                  setCode(value);
                  form.clearError('code');
                }}
                error={form.errors.code}
              />
            ) : (
              <CodeField
                value={code}
                editable={!busy}
                returnKeyType="done"
                onSubmitEditing={verifyCode}
                onChangeText={(value) => {
                  setCode(value);
                  form.clearError('code');
                }}
                error={form.errors.code}
              />
            ))}
          <AuthError message={form.errors.form} />
          {canVerify && <AuthButton label="Verify and continue" busy={busy} onPress={verifyCode} />}
          <View className="flex-row flex-wrap justify-between">
            {(!challenge || deliveredFactor) && (
              <ResendCode
                availableAt={cooldown.availableAt}
                busy={busy}
                sent={!challenge || codeSent}
                onPress={
                  challenge
                    ? () =>
                        void form.run(
                          () => sendFactorCode(factor),
                          'We couldn’t send a code. Try again.',
                        )
                    : resendRecoveryCode
                }
              />
            )}
            <AuthAction
              label={challenge ? 'Back to sign in' : 'Change email'}
              disabled={busy}
              onPress={() => goTo(challenge ? 'credentials' : 'recovery')}
            />
          </View>
          {challenge &&
            offeredFactors
              .filter((method) => method !== factor)
              .map((method) => (
                <AuthAction
                  key={method}
                  label={`Use ${factors[method].label.toLowerCase()}`}
                  disabled={busy}
                  onPress={() =>
                    void form.run(
                      () => selectFactor(method),
                      'We couldn’t start verification. Try again.',
                    )
                  }
                />
              ))}
        </AuthCard>
      )}
      {step === 'new-password' && (
        <AuthCard
          title="Choose a new password"
          description={`${PASSWORD_LENGTH_MESSAGE} Choose a password you use only for Baseline.`}
        >
          <AuthField
            label="New password"
            password
            value={password}
            editable={!busy}
            autoComplete="new-password"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="go"
            onSubmitEditing={updatePassword}
            onChangeText={(value) => {
              setPassword(value);
              form.clearError('password');
            }}
            error={form.errors.password}
          />
          <AuthError message={form.errors.form} />
          <AuthButton label="Update password" busy={busy} onPress={updatePassword} />
          <AuthAction label="Back to sign in" disabled={busy} onPress={() => goTo('credentials')} />
        </AuthCard>
      )}
      {step === 'finish' && (
        <AuthCard title="You’re verified" description="Continue to your Baseline tour.">
          <AuthError message={form.errors.form} />
          <AuthButton
            label="Continue to Baseline"
            busy={busy}
            onPress={() =>
              void form.run(signInNextStep, 'We couldn’t start your session. Try again.')
            }
          />
          <AuthAction label="Back to sign in" disabled={busy} onPress={() => goTo('credentials')} />
        </AuthCard>
      )}
    </AuthScreen>
  );
}
