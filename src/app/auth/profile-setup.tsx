import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { ArrowRightIcon, AuthHeader } from '@/components/auth/auth-header';
import { FontFamily } from '@/constants/theme';
import { useUserProfile } from '@/context/user-profile-context';
import {
  ApiRequestError,
  atualizarPerfilPassageiro,
  getPermissoesTratadas,
  registarDispositivoAtual,
} from '@/lib/session';
import type { GenderApiValue } from '@/types/auth';

const GENDER_OPTIONS = [
  'Masculino',
  'Feminino',
  'Outro',
  'Prefiro não dizer',
] as const;

type GenderOption = (typeof GENDER_OPTIONS)[number];

const GENDER_TO_API: Record<GenderOption, GenderApiValue> = {
  Masculino: 'male',
  Feminino: 'female',
  Outro: 'other',
  'Prefiro não dizer': 'prefer_not_to_say',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function UserAvatarIcon({ color = '#4338CA' }: { color?: string }) {
  return (
    <Svg width={40} height={40} viewBox="0 0 24 24" fill="none">
      <Path
        d="M20 21V19C20 16.7909 18.2091 15 16 15H8C5.79086 15 4 16.7909 4 19V21"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle
        cx="12"
        cy="7"
        r="4"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function CameraIcon({ color = '#FFFFFF' }: { color?: string }) {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path
        d="M23 19C23 19.5304 22.7893 20.0391 22.4142 20.4142C22.0391 20.7893 21.5304 21 21 21H3C2.46957 21 1.96086 20.7893 1.58579 20.4142C1.21071 20.0391 1 19.5304 1 19V8C1 7.46957 1.21071 6.96086 1.58579 6.58579C1.96086 6.21071 2.46957 6 3 6H7L9 3H15L17 6H21C21.5304 6 22.0391 6.21071 22.4142 6.58579C22.7893 6.96086 23 7.46957 23 8V19Z"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx="12" cy="13" r="4" stroke={color} strokeWidth={2} />
    </Svg>
  );
}

function ChevronDownIcon({ color = '#64748B' }: { color?: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6 9L12 15L18 9"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function CheckIcon({ color = '#4338CA' }: { color?: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M20 6L9 17L4 12"
        stroke={color}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function GalleryIcon({ color = '#4338CA' }: { color?: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Rect x="3" y="3" width="18" height="18" rx="3" stroke={color} strokeWidth={1.8} />
      <Circle cx="8.5" cy="8.5" r="1.5" fill={color} />
      <Path
        d="M21 15L16 10L5 21"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default function ProfileSetupScreen() {
  const { width: windowWidth } = useWindowDimensions();
  const containerWidth = Platform.OS === 'web' ? Math.min(windowWidth, 480) : windowWidth;

  const { updateProfile } = useUserProfile();
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [gender, setGender] = useState<GenderOption | null>(null);

  const [focusedField, setFocusedField] = useState<'name' | 'email' | null>(null);
  const [photoModalVisible, setPhotoModalVisible] = useState(false);
  const [genderModalVisible, setGenderModalVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    full_name?: string;
    email?: string;
    gender?: string;
    general?: string;
  }>({});

  const trimmedEmail = email.trim();
  const isEmailValid = useMemo(() => EMAIL_REGEX.test(trimmedEmail), [trimmedEmail]);
  const showEmailError = trimmedEmail.length > 0 && focusedField !== 'email' && !isEmailValid;
  const isFormValid =
    fullName.trim().length >= 2 && (trimmedEmail.length === 0 || isEmailValid);

  const handleTakePhoto = async () => {
    setPhotoModalVisible(false);
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Permissão necessária',
        'Precisamos de acesso à câmera para tirar sua foto de perfil.',
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setAvatarUri(result.assets[0].uri);
    }
  };

  const handlePickFromGallery = async () => {
    setPhotoModalVisible(false);
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Permissão necessária',
        'Precisamos de acesso à galeria para escolher sua foto de perfil.',
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setAvatarUri(result.assets[0].uri);
    }
  };

  const handleComplete = async () => {
    if (!isFormValid || submitting) return;
    setSubmitting(true);
    setFieldErrors({});

    try {
      const saved = await atualizarPerfilPassageiro({
        full_name: fullName.trim(),
        ...(trimmedEmail.length > 0 ? { email: trimmedEmail } : { email: null }),
        ...(gender ? { gender: GENDER_TO_API[gender] } : { gender: null }),
      });

      updateProfile({
        fullName: saved.full_name ?? fullName.trim(),
        email: saved.email ?? trimmedEmail,
        gender: gender ?? '',
        phone: saved.phone,
        avatarUri,
      });

      const permissoesTratadas = await getPermissoesTratadas();
      if (permissoesTratadas) {
        void registarDispositivoAtual(false);
        router.replace('/home');
      } else {
        router.replace('/auth/permissions');
      }
    } catch (err) {
      if (err instanceof ApiRequestError && err.code === 'VALIDATION_ERROR') {
        const nextErrors: {
          full_name?: string;
          email?: string;
          gender?: string;
          general?: string;
        } = {};
        for (const detail of err.details) {
          const locStr = (detail.loc ?? []).map(String).join('.');
          if (locStr.includes('full_name')) {
            nextErrors.full_name = detail.msg ?? 'Nome inválido.';
          } else if (locStr.includes('email')) {
            nextErrors.email = detail.msg ?? 'E-mail inválido.';
          } else if (locStr.includes('gender')) {
            nextErrors.gender = detail.msg ?? 'Género inválido.';
          } else if (detail.msg) {
            nextErrors.general = detail.msg;
          }
        }
        if (Object.keys(nextErrors).length === 0) {
          nextErrors.general = err.message;
        }
        setFieldErrors(nextErrors);
      } else if (err instanceof ApiRequestError) {
        setFieldErrors({ general: err.message });
      } else {
        setFieldErrors({
          general: 'Não foi possível guardar o perfil. Verifique a sua ligação.',
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.outerContainer}>
      <SafeAreaView style={[styles.safeArea, { width: containerWidth }]}>
        <AuthHeader currentStep={2} totalSteps={4} />

        <KeyboardAvoidingView
          style={styles.keyboardContainer}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            <Text style={styles.title}>Dados Pessoais</Text>
            <Text style={styles.subtitle}>
              Queremos tornar a sua experiência ainda melhor. Comece por preencher os seus dados.
            </Text>

            {/* Avatar Picker */}
            <View style={styles.avatarSection}>
              <Pressable
                onPress={() => setPhotoModalVisible(true)}
                accessibilityRole="button"
                accessibilityLabel="Adicionar foto de perfil"
                style={({ pressed }) => [styles.avatarButton, pressed && styles.pressed]}>
                <View style={styles.avatarCircle}>
                  {avatarUri ? (
                    <Image source={{ uri: avatarUri }} style={styles.avatarImage} contentFit="cover" />
                  ) : (
                    <UserAvatarIcon />
                  )}
                </View>
                <View style={styles.cameraBadge}>
                  <CameraIcon />
                </View>
              </Pressable>
            </View>

            {/* Form Fields */}
            <View style={styles.form}>
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Nome completo</Text>
                <TextInput
                  value={fullName}
                  onChangeText={(text) => {
                    setFieldErrors((prev) => ({ ...prev, full_name: undefined, general: undefined }));
                    setFullName(text);
                  }}
                  onFocus={() => setFocusedField('name')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="Digite seu nome completo"
                  placeholderTextColor="#94A3B8"
                  autoCapitalize="words"
                  textContentType="name"
                  autoComplete="name"
                  returnKeyType="next"
                  style={[
                    styles.input,
                    focusedField === 'name' && styles.inputFocused,
                    fieldErrors.full_name && styles.inputError,
                  ]}
                />
                {fieldErrors.full_name && (
                  <Text style={styles.errorText}>{fieldErrors.full_name}</Text>
                )}
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>E-mail (opcional)</Text>
                <TextInput
                  value={email}
                  onChangeText={(text) => {
                    setFieldErrors((prev) => ({ ...prev, email: undefined, general: undefined }));
                    setEmail(text);
                  }}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="exemplo@email.com"
                  placeholderTextColor="#94A3B8"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  textContentType="emailAddress"
                  autoComplete="email"
                  returnKeyType="done"
                  style={[
                    styles.input,
                    focusedField === 'email' && styles.inputFocused,
                    (showEmailError || fieldErrors.email) && styles.inputError,
                  ]}
                />
                {(showEmailError || fieldErrors.email) && (
                  <Text style={styles.errorText}>
                    {fieldErrors.email ?? 'Informe um endereço de e-mail válido.'}
                  </Text>
                )}
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Gênero (opcional)</Text>
                <Pressable
                  onPress={() => setGenderModalVisible(true)}
                  accessibilityRole="button"
                  accessibilityLabel="Selecionar gênero"
                  style={({ pressed }) => [
                    styles.selectInput,
                    genderModalVisible && styles.inputFocused,
                    fieldErrors.gender && styles.inputError,
                    pressed && styles.pressed,
                  ]}>
                  <Text style={[styles.selectText, !gender && styles.selectPlaceholder]}>
                    {gender ?? 'Selecione o gênero'}
                  </Text>
                  <ChevronDownIcon color="#64748B" />
                </Pressable>
                {fieldErrors.gender && (
                  <Text style={styles.errorText}>{fieldErrors.gender}</Text>
                )}
              </View>
            </View>

            {fieldErrors.general && (
              <Text style={[styles.errorText, { marginBottom: 14 }]}>{fieldErrors.general}</Text>
            )}

            <Pressable
              onPress={handleComplete}
              disabled={!isFormValid || submitting}
              accessibilityRole="button"
              accessibilityLabel="Concluir"
              accessibilityState={{ disabled: !isFormValid || submitting }}
              style={({ pressed }) => [
                styles.submitButton,
                isFormValid && !submitting ? styles.submitButtonActive : styles.submitButtonDisabled,
                pressed && isFormValid && !submitting && styles.buttonPressed,
              ]}>
              <View style={styles.buttonSpacer} />
              {submitting ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text
                  style={[
                    styles.submitText,
                    isFormValid ? styles.submitTextActive : styles.submitTextDisabled,
                  ]}>
                  Concluir
                </Text>
              )}
              <ArrowRightIcon color={isFormValid && !submitting ? '#FFFFFF' : '#94A3B8'} />
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>

        {/* Photo Source Modal */}
        <Modal
          visible={photoModalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setPhotoModalVisible(false)}>
          <Pressable style={styles.modalOverlay} onPress={() => setPhotoModalVisible(false)}>
            <Pressable style={[styles.modalSheet, { width: containerWidth }]} onPress={() => {}}>
              <View style={styles.modalHandle} />
              <Text style={styles.modalTitle}>Foto de perfil</Text>

              <Pressable
                onPress={handleTakePhoto}
                style={({ pressed }) => [styles.modalOption, pressed && styles.modalOptionPressed]}>
                <View style={styles.modalOptionIcon}>
                  <CameraIcon color="#4338CA" />
                </View>
                <Text style={styles.modalOptionText}>Tirar foto</Text>
              </Pressable>

              <Pressable
                onPress={handlePickFromGallery}
                style={({ pressed }) => [styles.modalOption, pressed && styles.modalOptionPressed]}>
                <View style={styles.modalOptionIcon}>
                  <GalleryIcon color="#4338CA" />
                </View>
                <Text style={styles.modalOptionText}>Escolher da galeria</Text>
              </Pressable>

              <Pressable
                onPress={() => setPhotoModalVisible(false)}
                style={({ pressed }) => [styles.modalCancelButton, pressed && styles.pressed]}>
                <Text style={styles.modalCancelText}>Cancelar</Text>
              </Pressable>
            </Pressable>
          </Pressable>
        </Modal>

        {/* Gender Select Modal */}
        <Modal
          visible={genderModalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setGenderModalVisible(false)}>
          <Pressable style={styles.modalOverlay} onPress={() => setGenderModalVisible(false)}>
            <Pressable style={[styles.modalSheet, { width: containerWidth }]} onPress={() => {}}>
              <View style={styles.modalHandle} />
              <Text style={styles.modalTitle}>Selecione o gênero</Text>

              {GENDER_OPTIONS.map((option) => {
                const isSelected = gender === option;
                return (
                  <Pressable
                    key={option}
                    onPress={() => {
                      setGender(option);
                      setGenderModalVisible(false);
                    }}
                    style={({ pressed }) => [
                      styles.selectOption,
                      isSelected && styles.selectOptionSelected,
                      pressed && styles.modalOptionPressed,
                    ]}>
                    <Text
                      style={[
                        styles.selectOptionText,
                        isSelected && styles.selectOptionTextSelected,
                      ]}>
                      {option}
                    </Text>
                    {isSelected && <CheckIcon color="#4338CA" />}
                  </Pressable>
                );
              })}
            </Pressable>
          </Pressable>
        </Modal>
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
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 32,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 23,
    lineHeight: 30,
    color: '#1E293B',
    marginBottom: 8,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 15,
    lineHeight: 22,
    color: '#64748B',
    marginBottom: 24,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 28,
  },
  avatarButton: {
    position: 'relative',
  },
  avatarCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#EEF2FF',
    borderWidth: 2,
    borderColor: '#E0E7FF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  cameraBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#4338CA',
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  form: {
    gap: 18,
    marginBottom: 32,
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: '#475569',
  },
  input: {
    height: 52,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 16,
    fontFamily: FontFamily.medium,
    fontSize: 15,
    color: '#1E293B',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  inputFocused: {
    borderColor: '#4338CA',
    backgroundColor: '#EEF2FF',
  },
  inputError: {
    borderColor: '#DC2626',
  },
  errorText: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: '#DC2626',
    marginTop: 2,
  },
  selectInput: {
    height: 52,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  selectText: {
    fontFamily: FontFamily.medium,
    fontSize: 15,
    color: '#1E293B',
  },
  selectPlaceholder: {
    color: '#94A3B8',
    fontFamily: FontFamily.regular,
  },
  submitButton: {
    height: 52,
    borderRadius: 26,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  submitButtonActive: {
    backgroundColor: '#4338CA',
    shadowColor: '#4338CA',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
    elevation: 4,
  },
  submitButtonDisabled: {
    backgroundColor: '#F1F5F9',
  },
  buttonSpacer: {
    width: 20,
  },
  submitText: {
    fontFamily: FontFamily.semibold,
    fontSize: 15,
  },
  submitTextActive: {
    color: '#FFFFFF',
  },
  submitTextDisabled: {
    color: '#94A3B8',
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  pressed: {
    opacity: 0.75,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 28,
    gap: 10,
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 8,
  },
  modalTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
    color: '#1E293B',
    marginBottom: 6,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
  },
  modalOptionPressed: {
    opacity: 0.8,
  },
  modalOptionIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalOptionText: {
    fontFamily: FontFamily.medium,
    fontSize: 15,
    color: '#1E293B',
  },
  modalCancelButton: {
    marginTop: 4,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalCancelText: {
    fontFamily: FontFamily.semibold,
    fontSize: 15,
    color: '#64748B',
  },
  selectOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
  },
  selectOptionSelected: {
    backgroundColor: '#EEF2FF',
  },
  selectOptionText: {
    fontFamily: FontFamily.medium,
    fontSize: 15,
    color: '#1E293B',
  },
  selectOptionTextSelected: {
    fontFamily: FontFamily.semibold,
    color: '#4338CA',
  },
});
