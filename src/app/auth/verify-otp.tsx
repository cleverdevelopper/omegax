import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ArrowRightIcon, AuthHeader } from '@/components/auth/auth-header';
import { FontFamily } from '@/constants/theme';
import { useUserProfile } from '@/context/user-profile-context';
import {
  ApiRequestError,
  getPermissoesTratadas,
  pedirCodigoOtp,
  reenviarCodigoOtp,
  registarDispositivoAtual,
  verificarCodigoOtp,
} from '@/lib/session';

const OTP_LENGTH = 6;
const DEFAULT_RESEND_SECONDS = 30;

function calcSecondsUntil(isoDate?: string): number {
  if (!isoDate) return DEFAULT_RESEND_SECONDS;
  const ms = Date.parse(isoDate) - Date.now();
  if (Number.isNaN(ms)) return DEFAULT_RESEND_SECONDS;
  return Math.max(0, Math.ceil(ms / 1000));
}

function formatWaitFromSeconds(seconds?: number): string {
  if (!seconds || seconds <= 0) return 'alguns instantes';
  if (seconds < 60) return `${Math.ceil(seconds)} segundos`;
  const mins = Math.ceil(seconds / 60);
  return `${mins} ${mins === 1 ? 'minuto' : 'minutos'}`;
}

export default function VerifyOtpScreen() {
  const {
    phone,
    phoneE164,
    challengeId: initialChallengeId,
    nextResendAt: initialNextResendAt,
    devCode: initialDevCode,
  } = useLocalSearchParams<{
    phone?: string;
    phoneE164?: string;
    challengeId?: string;
    nextResendAt?: string;
    devCode?: string;
  }>();
  const { width: windowWidth } = useWindowDimensions();
  const containerWidth = Platform.OS === 'web' ? Math.min(windowWidth, 480) : windowWidth;
  const { updateProfile } = useUserProfile();

  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [challengeId, setChallengeId] = useState(initialChallengeId ?? '');
  const [code, setCode] = useState(
    __DEV__ && initialDevCode ? initialDevCode.replace(/\D/g, '').slice(0, OTP_LENGTH) : '',
  );
  const [secondsLeft, setSecondsLeft] = useState(() => calcSecondsUntil(initialNextResendAt));
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const displayPhone = phone && phone.trim().length > 0 ? phone : phoneE164 ?? '(00) 000 0000';
  const isComplete = code.length === OTP_LENGTH;

  useEffect(() => {
    if (secondsLeft <= 0) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [secondsLeft]);

  const handleCodeChange = (text: string) => {
    const cleaned = text.replace(/\D/g, '').slice(0, OTP_LENGTH);
    setErrorMessage(null);
    setCode(cleaned);
  };

  const handleRequestNewCode = async () => {
    if (resending || !phoneE164) return;
    setResending(true);
    setErrorMessage(null);

    try {
      const response = await pedirCodigoOtp(phoneE164);
      setChallengeId(response.challenge_id);
      setIsLocked(false);
      setSecondsLeft(calcSecondsUntil(response.next_resend_at));
      setCode(
        __DEV__ && response.dev_code
          ? response.dev_code.replace(/\D/g, '').slice(0, OTP_LENGTH)
          : '',
      );
      inputRef.current?.focus();
    } catch (err) {
      if (err instanceof ApiRequestError) {
        if (err.code === 'OTP_RATE_LIMITED') {
          setErrorMessage(
            `Aguarde ${formatWaitFromSeconds(err.details[0]?.retry_after)} antes de pedir um novo código.`,
          );
        } else if (err.code === 'OTP_DELIVERY_UNAVAILABLE') {
          setErrorMessage('O envio de SMS está temporariamente indisponível.');
        } else {
          setErrorMessage(err.message);
        }
      } else {
        setErrorMessage('Sem ligação ao servidor. Tente novamente.');
      }
    } finally {
      setResending(false);
    }
  };

  const handleResend = async () => {
    if (secondsLeft > 0 || resending) return;
    if (isLocked || !challengeId) {
      await handleRequestNewCode();
      return;
    }

    setResending(true);
    setErrorMessage(null);

    try {
      const response = await reenviarCodigoOtp(challengeId);
      setChallengeId(response.challenge_id);
      setSecondsLeft(calcSecondsUntil(response.next_resend_at));
      setCode(
        __DEV__ && response.dev_code
          ? response.dev_code.replace(/\D/g, '').slice(0, OTP_LENGTH)
          : '',
      );
      inputRef.current?.focus();
    } catch (err) {
      if (err instanceof ApiRequestError) {
        if (err.status === 400 && err.details[0]?.retry_after) {
          setSecondsLeft(Math.ceil(err.details[0].retry_after));
          setErrorMessage(
            `Ainda é cedo para reenviar. Aguarde ${formatWaitFromSeconds(err.details[0].retry_after)}.`,
          );
        } else if (err.code === 'OTP_RATE_LIMITED') {
          setErrorMessage(
            `Muitas tentativas. Aguarde ${formatWaitFromSeconds(err.details[0]?.retry_after)}.`,
          );
        } else if (err.code === 'OTP_DELIVERY_UNAVAILABLE') {
          setErrorMessage('O envio de SMS está temporariamente indisponível.');
        } else {
          setErrorMessage(err.message);
        }
      } else {
        setErrorMessage('Não foi possível reenviar o código. Verifique a sua ligação.');
      }
    } finally {
      setResending(false);
    }
  };

  const handleVerify = async () => {
    if (!isComplete || submitting || isLocked || !challengeId) return;
    setSubmitting(true);
    setErrorMessage(null);

    try {
      const response = await verificarCodigoOtp(challengeId, code);
      if (phoneE164) {
        updateProfile({ phone: phoneE164 });
      }

      if (!response.profile_complete) {
        router.replace('/auth/profile-setup');
        return;
      }

      const permissoesTratadas = await getPermissoesTratadas();
      if (permissoesTratadas) {
        void registarDispositivoAtual(false);
        router.replace('/home');
      } else {
        router.replace('/auth/permissions');
      }
    } catch (err) {
      if (err instanceof ApiRequestError) {
        if (err.code === 'OTP_INVALID') {
          setErrorMessage('Código incorreto ou expirado. Verifique e tente novamente.');
        } else if (err.code === 'OTP_LOCKED') {
          setIsLocked(true);
          setErrorMessage('Demasiadas tentativas incorretas. Peça um novo código.');
        } else if (err.code === 'OTP_RATE_LIMITED') {
          setErrorMessage(
            `Demasiadas tentativas. Aguarde ${formatWaitFromSeconds(err.details[0]?.retry_after)}.`,
          );
        } else if (err.code === 'OTP_DELIVERY_UNAVAILABLE') {
          setErrorMessage('Serviço de SMS indisponível no momento.');
        } else {
          setErrorMessage(err.message);
        }
      } else {
        setErrorMessage('Não foi possível verificar o código. Verifique a sua ligação.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.outerContainer}>
      <SafeAreaView style={[styles.safeArea, { width: containerWidth }]}>
        <AuthHeader currentStep={1} totalSteps={4} />

        <KeyboardAvoidingView
          style={styles.keyboardContainer}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={styles.content}>
            <Text style={styles.title}>Digite o código que você recebeu por SMS</Text>

            <Text style={styles.subtitle}>
              Enviamos um código para <Text style={styles.phoneHighlight}>{displayPhone}</Text>
            </Text>

            <Pressable
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel="Editar número"
              style={({ pressed }) => [styles.editPhoneButton, pressed && styles.pressed]}>
              <Text style={styles.editPhoneText}>Editar número</Text>
            </Pressable>

            <Pressable
              onPress={() => inputRef.current?.focus()}
              style={styles.otpContainer}
              accessibilityLabel="Campo de código de 6 dígitos">
              {Array.from({ length: OTP_LENGTH }).map((_, index) => {
                const char = code[index] ?? '';
                const isFocused =
                  index === code.length || (code.length === OTP_LENGTH && index === OTP_LENGTH - 1);

                return (
                  <View
                    key={index}
                    style={[
                      styles.otpBox,
                      isFocused && styles.otpBoxFocused,
                      char !== '' && styles.otpBoxFilled,
                    ]}>
                    <Text style={styles.otpDigit}>{char}</Text>
                  </View>
                );
              })}

              <TextInput
                ref={inputRef}
                value={code}
                onChangeText={handleCodeChange}
                keyboardType="number-pad"
                textContentType="oneTimeCode"
                autoComplete="sms-otp"
                maxLength={OTP_LENGTH}
                autoFocus
                caretHidden
                onSubmitEditing={handleVerify}
                style={styles.hiddenInput}
              />
            </Pressable>

            {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}

            <View style={styles.resendRow}>
              {isLocked ? (
                <Pressable
                  onPress={handleRequestNewCode}
                  disabled={resending}
                  accessibilityRole="button"
                  accessibilityLabel="Pedir novo código"
                  style={({ pressed }) => pressed && styles.pressed}>
                  <Text style={styles.resendLink}>
                    {resending ? 'A enviar novo código...' : 'Pedir novo código'}
                  </Text>
                </Pressable>
              ) : secondsLeft > 0 ? (
                <Text style={styles.timerText}>
                  Pode reenviar o código em{' '}
                  <Text style={styles.timerBold}>{secondsLeft}s</Text>
                </Text>
              ) : (
                <Pressable
                  onPress={handleResend}
                  disabled={resending}
                  accessibilityRole="button"
                  accessibilityLabel="Reenviar código"
                  style={({ pressed }) => pressed && styles.pressed}>
                  <Text style={styles.resendLink}>
                    {resending ? 'A reenviar...' : 'Reenviar código'}
                  </Text>
                </Pressable>
              )}
            </View>

            <Pressable
              onPress={handleVerify}
              disabled={!isComplete || submitting || isLocked}
              accessibilityRole="button"
              accessibilityLabel="Validar código"
              accessibilityState={{ disabled: !isComplete || submitting || isLocked }}
              style={({ pressed }) => [
                styles.verifyButton,
                isComplete && !submitting && !isLocked
                  ? styles.verifyButtonActive
                  : styles.verifyButtonDisabled,
                pressed && isComplete && !submitting && !isLocked && styles.buttonPressed,
              ]}>
              <View style={styles.buttonSpacer} />
              {submitting ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text
                  style={[
                    styles.verifyText,
                    isComplete && !isLocked ? styles.verifyTextActive : styles.verifyTextDisabled,
                  ]}>
                  Validar código
                </Text>
              )}
              <ArrowRightIcon
                color={isComplete && !submitting && !isLocked ? '#FFFFFF' : '#94A3B8'}
              />
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  keyboardContainer: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 23,
    lineHeight: 30,
    color: '#1E293B',
    marginBottom: 10,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 15,
    lineHeight: 22,
    color: '#64748B',
    marginBottom: 18,
  },
  phoneHighlight: {
    fontFamily: FontFamily.bold,
    color: '#475569',
  },
  editPhoneButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#EEF2FF',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 20,
    marginBottom: 36,
  },
  editPhoneText: {
    fontFamily: FontFamily.semibold,
    fontSize: 14,
    color: '#4338CA',
  },
  otpContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
    position: 'relative',
  },
  errorText: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: '#DC2626',
    marginBottom: 12,
  },
  otpBox: {
    flex: 1,
    height: 58,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  otpBoxFocused: {
    borderColor: '#4338CA',
    backgroundColor: '#EEF2FF',
  },
  otpBoxFilled: {
    backgroundColor: '#EEF2FF',
  },
  otpDigit: {
    fontFamily: FontFamily.bold,
    fontSize: 22,
    color: '#1E293B',
  },
  hiddenInput: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    opacity: 0,
  },
  resendRow: {
    marginBottom: 28,
    minHeight: 22,
    justifyContent: 'center',
  },
  timerText: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: '#475569',
  },
  timerBold: {
    fontFamily: FontFamily.bold,
    color: '#1E293B',
  },
  resendLink: {
    fontFamily: FontFamily.semibold,
    fontSize: 14,
    color: '#4338CA',
  },
  verifyButton: {
    height: 52,
    borderRadius: 26,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  verifyButtonActive: {
    backgroundColor: '#4338CA',
    shadowColor: '#4338CA',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
    elevation: 4,
  },
  verifyButtonDisabled: {
    backgroundColor: '#F1F5F9',
  },
  buttonSpacer: {
    width: 20,
  },
  verifyText: {
    fontFamily: FontFamily.semibold,
    fontSize: 15,
  },
  verifyTextActive: {
    color: '#FFFFFF',
  },
  verifyTextDisabled: {
    color: '#94A3B8',
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  pressed: {
    opacity: 0.7,
  },
});
