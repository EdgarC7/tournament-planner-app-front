import { isClerkAPIResponseError } from '@clerk/expo';
import { useRef, useState } from 'react';
import { Keyboard } from 'react-native';

export type AuthFieldName = 'name' | 'email' | 'password' | 'code' | 'form';
type AuthErrors = Partial<Record<AuthFieldName, string>>;

export const MIN_PASSWORD_LENGTH = 15;
export const PASSWORD_LENGTH_MESSAGE = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
export const isEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
export const isEmailCode = (code: string) => /^\d{6}$/.test(code);

export function authErrorCode(error: unknown) {
  if (isClerkAPIResponseError(error)) return error.errors[0]?.code ?? '';
  if (typeof error !== 'object' || error === null || !('code' in error)) return '';
  return typeof error.code === 'string' ? error.code : '';
}

export function requireClerkSuccess(result: { error: unknown }) {
  if (result.error) throw result.error;
}

function errorMessage(code: string, fallback: string) {
  switch (code) {
    case 'form_identifier_not_found':
    case 'form_password_incorrect':
      return 'The email or password is incorrect.';
    case 'form_identifier_exists':
      return 'An account already uses this email. Try signing in instead.';
    case 'form_password_pwned':
      return 'This password appeared in a data breach. Choose a different one.';
    case 'form_password_compromised':
      return 'Reset your password to keep your account secure.';
    case 'form_password_length_too_short':
      return PASSWORD_LENGTH_MESSAGE;
    case 'form_password_length_too_long':
    case 'form_password_size_in_bytes_exceeded':
      return 'Choose a shorter password.';
    case 'form_password_validation_failed':
    case 'form_password_not_strong_enough':
      return 'Choose a longer, less common password.';
    case 'form_code_incorrect':
      return 'That code is incorrect. Check it and try again.';
    case 'verification_expired':
      return 'That code has expired. Request a new one.';
    case 'too_many_requests':
    case 'verification_attempts_exceeded':
      return 'Too many attempts. Wait a moment before trying again.';
    case 'network_error':
    case 'clerk_network_error':
      return 'Check your connection and try again.';
    default:
      return fallback;
  }
}

export function useAuthForm() {
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<AuthErrors>({});
  const inFlight = useRef(false);

  function clearError(field: AuthFieldName) {
    setErrors((current) => ({ ...current, [field]: undefined, form: undefined }));
  }

  async function run(action: () => Promise<void>, fallback: string) {
    if (inFlight.current) return;
    inFlight.current = true;
    setErrors({});
    setBusy(true);
    Keyboard.dismiss();
    try {
      await action();
    } catch (error) {
      const code = authErrorCode(error);
      let target: AuthFieldName = 'form';
      if (
        [
          'form_password_pwned',
          'form_password_length_too_short',
          'form_password_length_too_long',
          'form_password_size_in_bytes_exceeded',
          'form_password_validation_failed',
          'form_password_not_strong_enough',
        ].includes(code)
      )
        target = 'password';
      if (code === 'form_identifier_exists') target = 'email';
      if (code === 'form_code_incorrect' || code === 'verification_expired') target = 'code';
      setErrors({ [target]: errorMessage(code, fallback) });
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  return { busy, errors, setErrors, clearError, run };
}

export function useResendCooldown() {
  const [availableAt, setAvailableAt] = useState(0);
  return {
    availableAt,
    start: () => setAvailableAt(Date.now() + 30_000),
    reset: () => setAvailableAt(0),
  };
}
