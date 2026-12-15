import { Href, router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { FontFamily } from '@/constants/theme';
import { MOCK_TRIPS } from '@/constants/trips';
import { useUserProfile } from '@/context/user-profile-context';

type IdentityType = 'BI' | 'Carta de Condução' | 'Passaporte' | 'DIRE';

const IDENTITY_TYPES: IdentityType[] = ['BI', 'Carta de Condução', 'Passaporte', 'DIRE'];

const IDENTITY_RULES: Record<
  IdentityType,
  {
    placeholder: string;
    maxLength: number;
    hint: string;
    pattern: RegExp;
    errorMsg: string;
  }
> = {
  BI: {
    placeholder: 'Ex: 010101234567A',
    maxLength: 13,
    hint: '13 caracteres: província (01–11) + 10 dígitos + letra maiúscula',
    pattern: /^(0[1-9]|1[01])\d{10}[A-Z]$/,
    errorMsg: 'BI inválido. Use 13 caracteres (ex.: 010101234567A, província 01 a 11).',
  },
  'Carta de Condução': {
    placeholder: 'Ex: 11039185 ou 11039185/1',
    maxLength: 11,
    hint: '8 dígitos numéricos, opcionalmente com /via no final',
    pattern: /^\d{8}(\/\d{1,2})?$/,
    errorMsg: 'Carta inválida. Use 8 dígitos ou /via (ex.: 11039185 ou 11039185/1).',
  },
  Passaporte: {
    placeholder: 'Ex: AB1234567',
    maxLength: 9,
    hint: 'Padrão ICAO: até 9 caracteres alfanuméricos',
    pattern: /^[A-Z0-9]{6,9}$/,
    errorMsg: 'Passaporte inválido. Use 6 a 9 caracteres alfanuméricos (padrão ICAO).',
  },
  DIRE: {
    placeholder: 'Ex: 12345678AB',
    maxLength: 20,
    hint: 'Número alfanumérico ou numérico conforme emissão do SENAMI',
    pattern: /^[A-Z0-9\-\/]{4,20}$/,
    errorMsg: 'DIRE inválido. Informe o número alfanumérico emitido pelo SENAMI.',
  },
};

function BackArrowIcon({ color = '#0F172A' }: { color?: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path
        d="M19 12H5M5 12L11 18M5 12L11 6"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default function PassengerDetailsScreen() {
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const containerWidth = Platform.OS === 'web' ? Math.min(windowWidth, 480) : windowWidth;

  const { profile } = useUserProfile();
  const params = useLocalSearchParams<{
    tripId?: string;
    origin?: string;
    destination?: string;
    passengers?: string;
    departureDate?: string;
    seat?: string;
    boardingPoint?: string;
    boardingMode?: string;
  }>();

  const trip = MOCK_TRIPS.find((t) => t.id === params.tripId) ?? MOCK_TRIPS[0];
  const originRaw = params.origin || 'Maputo, Moçambique';
  const destinationRaw = params.destination || 'Beira, Moçambique';
  const passengersCount = Math.max(1, Number(params.passengers) || 1);
  const departureDateLabel = params.departureDate || 'Hoje';
  const seatDisplay = params.seat?.trim() || trip.defaultSeat;

  const [passengerName, setPassengerName] = useState(profile.fullName || '');
  const [identityType, setIdentityType] = useState<IdentityType>('BI');
  const [identityNumber, setIdentityNumber] = useState('');
  const [passengerContact, setPassengerContact] = useState(
    profile.phone?.trim() ? profile.phone.trim() : '(+258) ',
  );
  const [emergencyName, setEmergencyName] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('(+258) ');
  const [formError, setFormError] = useState('');

  const activeIdRule = IDENTITY_RULES[identityType];

  const hasValidPhone = (phone: string): boolean => {
    const digits = phone.replace(/\D/g, '');
    return digits.length >= 9 && digits !== '258';
  };

  const handleConfirmBooking = () => {
    const normalizedDoc = identityNumber.trim().toUpperCase();

    if (!passengerName.trim()) {
      setFormError('Por favor, informe o nome completo do passageiro.');
      return;
    }
    if (!normalizedDoc || !activeIdRule.pattern.test(normalizedDoc)) {
      setFormError(activeIdRule.errorMsg);
      return;
    }
    if (!hasValidPhone(passengerContact)) {
      setFormError('Por favor, informe um contacto válido para o passageiro.');
      return;
    }
    if (!emergencyName.trim()) {
      setFormError('Por favor, informe o nome do contacto de emergência.');
      return;
    }
    if (!hasValidPhone(emergencyContact)) {
      setFormError('Por favor, informe um contacto de emergência válido.');
      return;
    }

    setFormError('');

    router.push({
      pathname: '/payment',
      params: {
        tripId: trip.id,
        origin: originRaw,
        destination: destinationRaw,
        passengers: String(passengersCount),
        departureDate: departureDateLabel,
        seat: seatDisplay,
        boardingPoint: params.boardingPoint || '',
        boardingMode: params.boardingMode || 'terminal',
        passengerName: passengerName.trim(),
        idType: identityType,
        idNumber: normalizedDoc,
        passengerPhone: passengerContact.trim(),
        emergencyName: emergencyName.trim(),
        emergencyPhone: emergencyContact.trim(),
      },
    } as unknown as Href);
  };

  return (
    <View style={styles.outerContainer}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={[styles.innerContainer, { width: containerWidth, paddingTop: insets.top + 8 }]}>
        {/* Top Header */}
        <View style={styles.headerRow}>
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/select-seat'))}
            accessibilityRole="button"
            accessibilityLabel="Voltar"
            style={({ pressed }) => [styles.headerCircleBtn, pressed && styles.pressed]}>
            <BackArrowIcon color="#0F172A" />
          </Pressable>

          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Dados do Passageiro</Text>
            <Text style={styles.headerSubtitle}>
              Assento {seatDisplay} • {trip.companyName}
            </Text>
          </View>

          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.formContent,
            { paddingBottom: Math.max(insets.bottom, 16) + 96 },
          ]}>
          {/* Section 1: Passenger Data */}
          <View style={styles.formSection}>
            <Text style={styles.formSectionTitle}>Dados do Passageiro</Text>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Nome completo do passageiro</Text>
              <TextInput
                value={passengerName}
                onChangeText={setPassengerName}
                placeholder="Ex: João Manuel Mucavel"
                placeholderTextColor="#94A3B8"
                style={styles.input}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Tipo de Identidade</Text>
              <View style={styles.idChipsRow}>
                {IDENTITY_TYPES.map((type) => {
                  const active = identityType === type;
                  return (
                    <Pressable
                      key={type}
                      onPress={() => {
                        setIdentityType(type);
                        setFormError('');
                      }}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      style={[styles.idChip, active && styles.idChipActive]}>
                      <Text style={[styles.idChipText, active && styles.idChipTextActive]}>
                        {type}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Número do {identityType}</Text>
              <TextInput
                value={identityNumber}
                onChangeText={(text) => setIdentityNumber(text.toUpperCase())}
                placeholder={activeIdRule.placeholder}
                placeholderTextColor="#94A3B8"
                autoCapitalize="characters"
                maxLength={activeIdRule.maxLength}
                style={styles.input}
              />
              <Text style={styles.fieldHint}>{activeIdRule.hint}</Text>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Contacto do passageiro</Text>
              <TextInput
                value={passengerContact}
                onChangeText={setPassengerContact}
                placeholder="(+258) 84 000 0000"
                placeholderTextColor="#94A3B8"
                keyboardType="phone-pad"
                style={styles.input}
              />
            </View>
          </View>

          {/* Section 2: Emergency Contact */}
          <View style={styles.formSection}>
            <Text style={styles.formSectionTitle}>Contacto de Emergência</Text>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Nome do contacto de emergência</Text>
              <TextInput
                value={emergencyName}
                onChangeText={setEmergencyName}
                placeholder="Ex: Maria Mucavel"
                placeholderTextColor="#94A3B8"
                style={styles.input}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Contacto de emergência</Text>
              <TextInput
                value={emergencyContact}
                onChangeText={setEmergencyContact}
                placeholder="(+258) 82 000 0000"
                placeholderTextColor="#94A3B8"
                keyboardType="phone-pad"
                style={styles.input}
              />
            </View>
          </View>

          {formError ? <Text style={styles.errorText}>{formError}</Text> : null}
        </ScrollView>

        {/* Sticky Bottom CTA */}
        <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <Pressable
            onPress={handleConfirmBooking}
            accessibilityRole="button"
            accessibilityLabel="Continuar para pagamento"
            style={({ pressed }) => [styles.submitButton, pressed && styles.buttonPressed]}>
            <Text style={styles.submitButtonText}>Continuar para Pagamento</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    flex: 1,
    backgroundColor: '#F4F6FB',
    alignItems: 'center',
  },
  innerContainer: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  headerCircleBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 17,
    color: '#0F172A',
  },
  headerSubtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  headerSpacer: {
    width: 42,
  },
  scrollView: {
    flex: 1,
  },
  formContent: {
    paddingHorizontal: 20,
    gap: 16,
  },
  formSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    gap: 14,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  formSectionTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 13,
    color: '#0F172A',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontFamily: FontFamily.semibold,
    fontSize: 12,
    color: '#334155',
  },
  fieldHint: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: '#64748B',
  },
  input: {
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 14,
    fontFamily: FontFamily.medium,
    fontSize: 14,
    color: '#0F172A',
  },
  idChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  idChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  idChipActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#2563EB',
  },
  idChipText: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: '#475569',
  },
  idChipTextActive: {
    fontFamily: FontFamily.semibold,
    color: '#2563EB',
  },
  errorText: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: '#DC2626',
    paddingHorizontal: 4,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: '#F4F6FB',
  },
  submitButton: {
    backgroundColor: '#0F172A',
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
    elevation: 4,
  },
  submitButtonText: {
    fontFamily: FontFamily.semibold,
    fontSize: 15,
    color: '#FFFFFF',
  },
  pressed: {
    opacity: 0.75,
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.985 }],
  },
});
