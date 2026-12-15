import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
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
import { ApiRequestError, pedirCodigoOtp } from '@/lib/session';

const MOZ_PHONE_REGEX = /^(\+258)?8[2-7]\d{7}$/;

function formatPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 9);

  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 5) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 5)} ${digits.slice(5)}`;
}

function isAllowedPrefix(digits: string): boolean {
  if (digits.length < 2) return false;
  const prefix = Number(digits.slice(0, 2));
  return prefix >= 82 && prefix <= 87;
}

function formatRetryWait(retryAfter?: number): string {
  if (!retryAfter || retryAfter <= 0) return 'alguns instantes';
  if (retryAfter < 60) return `${Math.ceil(retryAfter)} segundos`;
  const mins = Math.ceil(retryAfter / 60);
  return `${mins} ${mins === 1 ? 'minuto' : 'minutos'}`;
}

export default function PhoneRegistrationScreen() {
  const { width: windowWidth } = useWindowDimensions();
  const containerWidth = Platform.OS === 'web' ? Math.min(windowWidth, 480) : windowWidth;

  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const digits = useMemo(() => phone.replace(/\D/g, ''), [phone]);
  const hasPrefix = digits.length >= 2;
  const prefixValid = isAllowedPrefix(digits);
  const showPrefixError = hasPrefix && !prefixValid;
  const phoneE164 = `+258${digits}`;
  const isValid = MOZ_PHONE_REGEX.test(phoneE164);

  const handleChangeText = (text: string) => {
    setApiError(null);
    setPhone(formatPhone(text));
  };

  const handleContinue = async () => {
    if (!isValid || submitting) return;
    setSubmitting(true);
    setApiError(null);

    try {
      const response = await pedirCodigoOtp(phoneE164);
      router.push({
        pathname: '/auth/verify-otp',
        params: {
          phone,
          phoneE164,
          challengeId: response.challenge_id,
          nextResendAt: response.next_resend_at,
          devCode: __DEV__ && response.dev_code ? response.dev_code : '',
        },
      });
    } catch (err) {
      if (err instanceof ApiRequestError) {
        if (err.code === 'OTP_RATE_LIMITED') {
          const retryAfter = err.details[0]?.retry_after;
          setApiError(
            `Muitas tentativas seguidas. Aguarde ${formatRetryWait(retryAfter)} antes de pedir novo código.`,
          );
        } else if (err.code === 'OTP_DELIVERY_UNAVAILABLE') {
          setApiError('O envio de SMS está temporariamente indisponível. Tente novamente em breve.');
        } else {
          setApiError(err.message);
        }
      } else {
        setApiError('Não foi possível enviar o código. Verifique a sua ligação.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.outerContainer}>
      <SafeAreaView style={[styles.safeArea, { width: containerWidth }]}>
        <AuthHeader currentStep={0} totalSteps={4} />

        <KeyboardAvoidingView
          style={styles.keyboardContainer}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={styles.content}>
            <Text style={styles.title}>Informe seu número de celular</Text>
            <Text style={styles.subtitle}>
              Vamos enviar um código pra confirmar que este é o seu telefone.
            </Text>

            <View style={styles.inputWrapper}>
              <TextInput
                value={phone}
                onChangeText={handleChangeText}
                placeholder="(00) 000 0000"
                placeholderTextColor="#94A3B8"
                keyboardType="phone-pad"
                textContentType="telephoneNumber"
                autoComplete="tel"
                autoFocus
                maxLength={13}
                returnKeyType="done"
                onSubmitEditing={handleContinue}
                style={[styles.phoneInput, (showPrefixError || apiError) && styles.phoneInputError]}
              />
              {showPrefixError && (
                <Text style={styles.errorText}>O número deve começar por 82 a 87.</Text>
              )}
              {!showPrefixError && apiError && (
                <Text style={styles.errorText}>{apiError}</Text>
              )}
            </View>

            <Pressable
              onPress={handleContinue}
              disabled={!isValid || submitting}
              accessibilityRole="button"
              accessibilityLabel="Continuar"
              accessibilityState={{ disabled: !isValid || submitting }}
              style={({ pressed }) => [
                styles.continueButton,
                isValid && !submitting ? styles.continueButtonActive : styles.continueButtonDisabled,
                pressed && isValid && !submitting && styles.buttonPressed,
              ]}>
              <View style={styles.buttonSpacer} />
              {submitting ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text
                  style={[
                    styles.continueText,
                    isValid ? styles.continueTextActive : styles.continueTextDisabled,
                  ]}>
                  Continuar
                </Text>
              )}
              <ArrowRightIcon color={isValid && !submitting ? '#FFFFFF' : '#94A3B8'} />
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
    marginBottom: 32,
  },
  inputWrapper: {
    marginBottom: 36,
  },
  phoneInput: {
    fontFamily: FontFamily.medium,
    fontSize: 24,
    color: '#1E293B',
    paddingVertical: 8,
    paddingHorizontal: 0,
  },
  phoneInputError: {
    color: '#DC2626',
  },
  errorText: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: '#DC2626',
    marginTop: 4,
  },
  continueButton: {
    height: 52,
    borderRadius: 26,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  continueButtonActive: {
    backgroundColor: '#4338CA',
    shadowColor: '#4338CA',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
    elevation: 4,
  },
  continueButtonDisabled: {
    backgroundColor: '#F1F5F9',
  },
  buttonSpacer: {
    width: 20,
  },
  continueText: {
    fontFamily: FontFamily.semibold,
    fontSize: 15,
  },
  continueTextActive: {
    color: '#FFFFFF',
  },
  continueTextDisabled: {
    color: '#94A3B8',
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
});
