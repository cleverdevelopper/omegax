import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { FontFamily } from '@/constants/theme';
import { useUserProfile } from '@/context/user-profile-context';
import { ApiRequestError, atualizarPerfilPassageiro, terminarSessao } from '@/lib/session';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

function UserAccountIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="8" r="4" stroke="#0F172A" strokeWidth={1.7} />
      <Path
        d="M4 20C4 16.6863 7.58172 14 12 14C16.4183 14 20 16.6863 20 20"
        stroke="#0F172A"
        strokeWidth={1.7}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function MailIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Rect x="3" y="5" width="18" height="14" rx="2.5" stroke="#0F172A" strokeWidth={1.7} />
      <Path
        d="M3.5 7L12 13L20.5 7"
        stroke="#0F172A"
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function SoundIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path
        d="M11 5L6 9H3V15H6L11 19V5Z"
        stroke="#0F172A"
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M15.5 8.5C16.8 9.8 16.8 14.2 15.5 15.5"
        stroke="#0F172A"
        strokeWidth={1.7}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function AlertTriangleIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 3L21 20H3L12 3Z"
        fill="#EA580C"
        stroke="#EA580C"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <Path d="M12 9V14" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" />
      <Circle cx="12" cy="17.2" r="1" fill="#FFFFFF" />
    </Svg>
  );
}

function DeactivateIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9" stroke="#DC2626" strokeWidth={1.7} />
      <Path
        d="M9.5 9.5L14.5 14.5M14.5 9.5L9.5 14.5"
        stroke="#DC2626"
        strokeWidth={1.7}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export default function SettingsScreen() {
  const { profile, updateProfile, resetProfile } = useUserProfile();
  const [appSoundsEnabled, setAppSoundsEnabled] = useState(true);
  const [emailModalVisible, setEmailModalVisible] = useState(false);
  const [emailDraft, setEmailDraft] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [savingEmail, setSavingEmail] = useState(false);
  const [deactivating, setDeactivating] = useState(false);

  const hasEmail = Boolean(profile.email && profile.email.trim().length > 0);
  const displayName = profile.fullName || 'Viajante';

  const handleSaveEmail = async () => {
    const trimmed = emailDraft.trim();
    if (!EMAIL_REGEX.test(trimmed)) {
      setEmailError('Informe um endereço de e-mail válido.');
      return;
    }

    setSavingEmail(true);
    setEmailError(null);
    try {
      const saved = await atualizarPerfilPassageiro({
        full_name: displayName,
        email: trimmed,
      });
      updateProfile({
        email: saved.email ?? trimmed,
        fullName: saved.full_name ?? profile.fullName,
        phone: saved.phone || profile.phone,
      });
      setEmailModalVisible(false);
      setEmailDraft('');
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setEmailError(err.message);
      } else {
        setEmailError('Não foi possível guardar o e-mail. Verifique a sua ligação.');
      }
    } finally {
      setSavingEmail(false);
    }
  };

  const handleDeactivateAccount = () => {
    if (deactivating) return;
    Alert.alert(
      'Desativar conta',
      'Deseja desativar temporariamente o acesso nesta sessão? Poderá entrar novamente com o seu número de telefone.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Desativar conta',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              setDeactivating(true);
              try {
                await terminarSessao();
                resetProfile();
                router.replace('/auth/phone-registration');
              } finally {
                setDeactivating(false);
              }
            })();
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}>
          <BackChevronIcon />
        </Pressable>
        <Text style={styles.headerTitle}>Gerenciamento de conta</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <Text style={styles.pageSubtitle}>
          Faça alterações nas suas informações pessoais e preferências da aplicação.
        </Text>

        {!hasEmail && (
          <View style={styles.emailAlertBanner}>
            <View style={styles.emailAlertRow}>
              <AlertTriangleIcon />
              <Text style={styles.emailAlertText}>
                Confirme com qual e-mail devemos entrar em contacto caso precise de ajuda com a sua
                conta.
              </Text>
            </View>
            <Pressable
              onPress={() => {
                setEmailError(null);
                setEmailDraft('');
                setEmailModalVisible(true);
              }}
              style={({ pressed }) => [styles.emailAlertButton, pressed && styles.pressed]}>
              <Text style={styles.emailAlertButtonText}>Confirmar email</Text>
            </Pressable>
          </View>
        )}

        <Text style={styles.sectionLabel}>Sua conta</Text>

        <View style={styles.card}>
          <Pressable
            onPress={() => router.push('/personal-info')}
            accessibilityRole="button"
            accessibilityLabel="Informações pessoais"
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
            <View style={styles.iconWrap}>
              <UserAccountIcon />
            </View>
            <Text style={styles.rowLabel}>Informações pessoais</Text>
            <ChevronRightIcon />
          </Pressable>

          <View style={styles.divider} />

          <Pressable
            onPress={() => {
              setEmailError(null);
              setEmailDraft(profile.email || '');
              setEmailModalVisible(true);
            }}
            accessibilityRole="button"
            accessibilityLabel="Email"
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
            <View style={styles.iconWrap}>
              <MailIcon />
            </View>
            <Text style={styles.rowLabel}>Email</Text>
            <View style={styles.rowRight}>
              <Text style={styles.rowValue} numberOfLines={1}>
                {hasEmail ? profile.email : 'Adicionar'}
              </Text>
              <ChevronRightIcon />
            </View>
          </Pressable>

          <View style={styles.divider} />

          <View style={styles.row}>
            <View style={styles.iconWrap}>
              <SoundIcon />
            </View>
            <View style={styles.rowTextWrap}>
              <Text style={styles.rowLabel}>Sons do aplicativo</Text>
              <Text style={styles.rowSublabel}>Ative os sons e alertas da aplicação</Text>
            </View>
            <Switch
              value={appSoundsEnabled}
              onValueChange={setAppSoundsEnabled}
              trackColor={{ false: '#CBD5E1', true: '#6366F1' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        <Text style={styles.sectionLabel}>Desativação e exclusão</Text>

        <View style={styles.card}>
          <Pressable
            onPress={handleDeactivateAccount}
            disabled={deactivating}
            accessibilityRole="button"
            accessibilityLabel="Desativar conta"
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
            <View style={[styles.iconWrap, styles.dangerIconWrap]}>
              <DeactivateIcon />
            </View>
            <View style={styles.rowTextWrap}>
              <Text style={[styles.rowLabel, styles.dangerLabel]}>Desativar conta</Text>
              <Text style={styles.rowSublabel}>Oculte o seu perfil e termine a sessão</Text>
            </View>
            {deactivating ? (
              <ActivityIndicator size="small" color="#DC2626" />
            ) : (
              <ChevronRightIcon color="#DC2626" />
            )}
          </Pressable>
        </View>
      </ScrollView>

      <Modal
        visible={emailModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setEmailModalVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{hasEmail ? 'Atualizar e-mail' : 'Adicionar e-mail'}</Text>
            <Text style={styles.modalSubtitle}>
              Informe o seu endereço de e-mail para receber bilhetes e atualizações de viagem.
            </Text>
            <TextInput
              value={emailDraft}
              onChangeText={(text) => {
                setEmailError(null);
                setEmailDraft(text);
              }}
              placeholder="exemplo@email.com"
              placeholderTextColor="#94A3B8"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoFocus
              style={[styles.modalInput, emailError && styles.modalInputError]}
            />
            {emailError ? <Text style={styles.modalError}>{emailError}</Text> : null}
            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setEmailModalVisible(false)}
                disabled={savingEmail}
                style={({ pressed }) => [styles.modalCancelBtn, pressed && styles.pressed]}>
                <Text style={styles.modalCancelText}>Cancelar</Text>
              </Pressable>
              <Pressable
                onPress={handleSaveEmail}
                disabled={savingEmail}
                style={({ pressed }) => [styles.modalSaveBtn, pressed && styles.pressed]}>
                {savingEmail ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.modalSaveText}>Guardar</Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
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
    backgroundColor: '#F8FAFC',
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
    paddingTop: 4,
    paddingBottom: 40,
  },
  pageSubtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
    color: '#64748B',
    marginBottom: 18,
  },
  emailAlertBanner: {
    backgroundColor: '#FFF7ED',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FED7AA',
    padding: 14,
    marginBottom: 10,
    gap: 12,
  },
  emailAlertRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  emailAlertText: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: 13,
    lineHeight: 19,
    color: '#7C2D12',
  },
  emailAlertButton: {
    alignSelf: 'flex-end',
    backgroundColor: '#DC2626',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
  },
  emailAlertButtonText: {
    fontFamily: FontFamily.semibold,
    fontSize: 13,
    color: '#FFFFFF',
  },
  sectionLabel: {
    fontFamily: FontFamily.semibold,
    fontSize: 13,
    color: '#64748B',
    marginTop: 14,
    marginBottom: 8,
    marginLeft: 4,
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
    paddingVertical: 14,
    gap: 14,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dangerIconWrap: {
    backgroundColor: '#FEF2F2',
  },
  rowTextWrap: {
    flex: 1,
  },
  rowLabel: {
    flex: 1,
    fontFamily: FontFamily.semibold,
    fontSize: 15,
    color: '#0F172A',
  },
  rowSublabel: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: '#64748B',
    marginTop: 1,
  },
  dangerLabel: {
    color: '#DC2626',
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    maxWidth: 160,
  },
  rowValue: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: '#64748B',
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginLeft: 54,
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
    padding: 20,
  },
  modalTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
    color: '#0F172A',
    marginBottom: 6,
  },
  modalSubtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: '#64748B',
    marginBottom: 14,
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
  modalInputError: {
    borderColor: '#DC2626',
  },
  modalError: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: '#DC2626',
    marginTop: 6,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 18,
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
    minWidth: 90,
    alignItems: 'center',
  },
  modalSaveText: {
    fontFamily: FontFamily.semibold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  pressed: {
    opacity: 0.72,
  },
});
