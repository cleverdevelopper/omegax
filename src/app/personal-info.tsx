import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { FontFamily } from '@/constants/theme';
import { useUserProfile } from '@/context/user-profile-context';
import { ApiRequestError, atualizarPerfilPassageiro } from '@/lib/session';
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

const COUNTRY_OPTIONS = ['Moçambique', 'África do Sul', 'Portugal', 'Brasil'] as const;
const LANGUAGE_OPTIONS = ['Português', 'English'] as const;

function BackChevronIcon({ color = '#0F172A' }: { color?: string }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
      <Path
        d="M15 18L9 12L15 6"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function ChevronRightIcon({ color = '#64748B' }: { color?: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M9 18L15 12L9 6"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function CheckIcon({ color = '#2563EB' }: { color?: string }) {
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

interface InfoRowProps {
  label: string;
  value: string;
  onPress: () => void;
  showDivider?: boolean;
}

function InfoRow({ label, value, onPress, showDivider = true }: InfoRowProps) {
  return (
    <>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
        <Text style={styles.rowLabel}>{label}</Text>
        <View style={styles.rowRight}>
          <Text style={styles.rowValue}>{value}</Text>
          <ChevronRightIcon />
        </View>
      </Pressable>
      {showDivider ? <View style={styles.divider} /> : null}
    </>
  );
}

export default function PersonalInfoScreen() {
  const { profile, updateProfile } = useUserProfile();

  const [birthDate, setBirthDate] = useState('');
  const [birthDateDraft, setBirthDateDraft] = useState('');
  const [country, setCountry] = useState<string>('Moçambique');
  const [language, setLanguage] = useState<string>('Português');

  const [activeModal, setActiveModal] = useState<
    'birthDate' | 'gender' | 'country' | 'language' | null
  >(null);
  const [savingGender, setSavingGender] = useState(false);

  const handleSelectGender = async (option: GenderOption) => {
    setActiveModal(null);
    setSavingGender(true);
    try {
      await atualizarPerfilPassageiro({
        full_name: profile.fullName || 'Viajante',
        email: profile.email ? profile.email : null,
        gender: GENDER_TO_API[option],
      });
      updateProfile({ gender: option });
    } catch (err) {
      Alert.alert(
        'Erro ao atualizar',
        err instanceof ApiRequestError
          ? err.message
          : 'Não foi possível guardar o género. Verifique a sua ligação.',
      );
    } finally {
      setSavingGender(false);
    }
  };

  const handleSaveBirthDate = () => {
    setBirthDate(birthDateDraft.trim());
    setActiveModal(null);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}>
          <BackChevronIcon />
        </Pressable>
        <Text style={styles.headerTitle}>Informações pessoais</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <Text style={styles.pageSubtitle}>
          Edite suas informações pessoais básicas para melhorar as recomendações. Essas informações
          não aparecem no seu perfil público.
        </Text>

        <View style={styles.card}>
          <InfoRow
            label="Data de nascimento"
            value={birthDate || 'Adicionar'}
            onPress={() => {
              setBirthDateDraft(birthDate);
              setActiveModal('birthDate');
            }}
          />
          <InfoRow
            label="Gênero"
            value={savingGender ? 'A guardar...' : profile.gender || 'Selecionar'}
            onPress={() => setActiveModal('gender')}
          />
          <InfoRow
            label="País/região"
            value={country}
            onPress={() => setActiveModal('country')}
          />
          <InfoRow
            label="Idioma"
            value={language}
            onPress={() => setActiveModal('language')}
            showDivider={false}
          />
        </View>
      </ScrollView>

      {/* Modal: Data de nascimento */}
      <Modal
        visible={activeModal === 'birthDate'}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveModal(null)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setActiveModal(null)}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <Text style={styles.modalTitle}>Data de nascimento</Text>
            <TextInput
              value={birthDateDraft}
              onChangeText={setBirthDateDraft}
              placeholder="DD/MM/AAAA"
              placeholderTextColor="#94A3B8"
              keyboardType="numbers-and-punctuation"
              autoFocus
              style={styles.modalInput}
            />
            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setActiveModal(null)}
                style={({ pressed }) => [styles.modalCancelBtn, pressed && styles.pressed]}>
                <Text style={styles.modalCancelText}>Cancelar</Text>
              </Pressable>
              <Pressable
                onPress={handleSaveBirthDate}
                style={({ pressed }) => [styles.modalSaveBtn, pressed && styles.pressed]}>
                <Text style={styles.modalSaveText}>Guardar</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Modal: Gênero */}
      <Modal
        visible={activeModal === 'gender'}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveModal(null)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setActiveModal(null)}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Gênero</Text>
            {savingGender ? (
              <ActivityIndicator color="#2563EB" style={{ marginVertical: 16 }} />
            ) : (
              GENDER_OPTIONS.map((option) => {
                const selected = profile.gender === option;
                return (
                  <Pressable
                    key={option}
                    onPress={() => {
                      void handleSelectGender(option);
                    }}
                    style={({ pressed }) => [styles.optionRow, pressed && styles.pressed]}>
                    <Text style={[styles.optionText, selected && styles.optionTextSelected]}>
                      {option}
                    </Text>
                    {selected ? <CheckIcon /> : null}
                  </Pressable>
                );
              })
            )}
          </View>
        </Pressable>
      </Modal>

      {/* Modal: País/região */}
      <Modal
        visible={activeModal === 'country'}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveModal(null)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setActiveModal(null)}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>País/região</Text>
            {COUNTRY_OPTIONS.map((option) => {
              const selected = country === option;
              return (
                <Pressable
                  key={option}
                  onPress={() => {
                    setCountry(option);
                    setActiveModal(null);
                  }}
                  style={({ pressed }) => [styles.optionRow, pressed && styles.pressed]}>
                  <Text style={[styles.optionText, selected && styles.optionTextSelected]}>
                    {option}
                  </Text>
                  {selected ? <CheckIcon /> : null}
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Modal>

      {/* Modal: Idioma */}
      <Modal
        visible={activeModal === 'language'}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveModal(null)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setActiveModal(null)}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Idioma</Text>
            {LANGUAGE_OPTIONS.map((option) => {
              const selected = language === option;
              return (
                <Pressable
                  key={option}
                  onPress={() => {
                    setLanguage(option);
                    setActiveModal(null);
                  }}
                  style={({ pressed }) => [styles.optionRow, pressed && styles.pressed]}>
                  <Text style={[styles.optionText, selected && styles.optionTextSelected]}>
                    {option}
                  </Text>
                  {selected ? <CheckIcon /> : null}
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 17,
    color: '#0F172A',
  },
  headerSpacer: {
    width: 36,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 6,
    paddingBottom: 40,
  },
  pageSubtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    lineHeight: 21,
    color: '#64748B',
    marginBottom: 24,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 18,
    gap: 12,
  },
  rowLabel: {
    fontFamily: FontFamily.semibold,
    fontSize: 15,
    color: '#0F172A',
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rowValue: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: '#64748B',
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 18,
  },
  modalTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 17,
    color: '#0F172A',
    marginBottom: 12,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: FontFamily.medium,
    fontSize: 15,
    color: '#0F172A',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 16,
  },
  modalCancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
  },
  modalCancelText: {
    fontFamily: FontFamily.semibold,
    fontSize: 14,
    color: '#475569',
  },
  modalSaveBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#2563EB',
  },
  modalSaveText: {
    fontFamily: FontFamily.semibold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
  },
  optionText: {
    fontFamily: FontFamily.medium,
    fontSize: 15,
    color: '#1E293B',
  },
  optionTextSelected: {
    fontFamily: FontFamily.semibold,
    color: '#2563EB',
  },
  pressed: {
    opacity: 0.72,
  },
});
