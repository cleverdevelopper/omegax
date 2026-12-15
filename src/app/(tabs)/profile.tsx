import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { FontFamily } from '@/constants/theme';
import { useUserProfile } from '@/context/user-profile-context';
import { registarDispositivoAtual, terminarSessao } from '@/lib/session';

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

function EditIcon({ color = '#2563EB' }: { color?: string }) {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 20H21"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M16.5 3.5A2.121 2.121 0 0 1 19.5 6.5L7 19L3 20L4 16L16.5 3.5Z"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function TicketIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 7C4 5.89543 4.89543 5 6 5H18C19.1046 5 20 5.89543 20 7V9.5C18.8954 9.5 18 10.3954 18 11.5C18 12.6046 18.8954 13.5 20 13.5V17C20 18.1046 19.1046 19 18 19H6C4.89543 19 4 18.1046 4 17V13.5C5.10457 13.5 6 12.6046 6 11.5C6 10.3954 5.10457 9.5 4 9.5V7Z"
        stroke="#0F172A"
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
      <Path d="M9 12H15" stroke="#0F172A" strokeWidth={1.7} strokeLinecap="round" />
    </Svg>
  );
}

function BellIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path
        d="M18 8A6 6 0 0 0 6 8C6 15 3 17 3 17H21C21 17 18 15 18 8Z"
        stroke="#0F172A"
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M13.73 21A2 2 0 0 1 10.27 21"
        stroke="#0F172A"
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function LocationIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path
        d="M21 10C21 17 12 23 12 23C12 23 3 17 3 10C3 5.02944 7.02944 1 12 1C16.9706 1 21 5.02944 21 10Z"
        stroke="#0F172A"
        strokeWidth={1.7}
      />
      <Circle cx="12" cy="10" r="3" stroke="#0F172A" strokeWidth={1.7} />
    </Svg>
  );
}

function GlobeIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9" stroke="#0F172A" strokeWidth={1.7} />
      <Path d="M3 12H21" stroke="#0F172A" strokeWidth={1.7} strokeLinecap="round" />
      <Path
        d="M12 3C14.5 5.5 15.8 8.7 15.8 12C15.8 15.3 14.5 18.5 12 21C9.5 18.5 8.2 15.3 8.2 12C8.2 8.7 9.5 5.5 12 3Z"
        stroke="#0F172A"
        strokeWidth={1.7}
      />
    </Svg>
  );
}

function InfoCircleIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9" stroke="#0F172A" strokeWidth={1.7} />
      <Path d="M12 8V12.5" stroke="#0F172A" strokeWidth={1.7} strokeLinecap="round" />
      <Rect x="11.1" y="15.2" width="1.8" height="1.8" rx="0.9" fill="#0F172A" />
    </Svg>
  );
}

function DiscountTagIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path
        d="M20.59 13.41L13.42 20.58C12.64 21.36 11.37 21.36 10.59 20.58L3 13V3H13L20.59 10.59C21.37 11.37 21.37 12.63 20.59 13.41Z"
        stroke="#0F172A"
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx="7.5" cy="7.5" r="1.4" fill="#0F172A" />
    </Svg>
  );
}

function MailAddIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Rect
        x="3"
        y="5"
        width="18"
        height="14"
        rx="2.5"
        stroke="#0F172A"
        strokeWidth={1.7}
      />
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

function TrashPauseIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9" stroke="#DC2626" strokeWidth={1.7} />
      <Path d="M9.5 9.5L14.5 14.5M14.5 9.5L9.5 14.5" stroke="#DC2626" strokeWidth={1.7} strokeLinecap="round" />
    </Svg>
  );
}

function QuickHistoryIcon() {
  return (
    <Svg width={26} height={26} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" fill="#1F1F1F" />
      <Path
        d="M12 7V12L15.5 14"
        stroke="#FFFFFF"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function QuickSupportIcon() {
  return (
    <Svg width={26} height={26} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 13V11C4 6.58172 7.58172 3 12 3C16.4183 3 20 6.58172 20 11V13"
        stroke="#1F1F1F"
        strokeWidth={2.2}
        strokeLinecap="round"
      />
      <Rect x="3" y="11" width="4.5" height="7" rx="2.2" fill="#1F1F1F" />
      <Rect x="16.5" y="11" width="4.5" height="7" rx="2.2" fill="#1F1F1F" />
      <Path
        d="M18.5 18C18.5 19.6569 16.5 21 13.5 21H12"
        stroke="#1F1F1F"
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function QuickSettingsIcon() {
  return (
    <Svg width={26} height={26} viewBox="0 0 24 24" fill="none">
      <Path
        d="M19.14 12.94C19.18 12.64 19.2 12.33 19.2 12C19.2 11.67 19.18 11.36 19.13 11.06L21.16 9.48C21.34 9.34 21.39 9.07 21.28 8.87L19.36 5.55C19.24 5.33 18.99 5.26 18.77 5.33L16.38 6.29C15.88 5.91 15.35 5.59 14.76 5.35L14.4 2.81C14.36 2.57 14.16 2.4 13.92 2.4H10.08C9.84 2.4 9.65 2.57 9.61 2.81L9.25 5.35C8.66 5.59 8.12 5.92 7.63 6.29L5.24 5.33C5.02 5.25 4.77 5.33 4.65 5.55L2.74 8.87C2.62 9.08 2.66 9.34 2.86 9.48L4.89 11.06C4.84 11.36 4.8 11.69 4.8 12C4.8 12.31 4.82 12.64 4.87 12.94L2.84 14.52C2.66 14.66 2.61 14.93 2.72 15.13L4.64 18.45C4.76 18.67 5.01 18.74 5.23 18.67L7.62 17.71C8.12 18.09 8.65 18.41 9.24 18.65L9.6 21.19C9.65 21.43 9.84 21.6 10.08 21.6H13.92C14.16 21.6 14.36 21.43 14.39 21.19L14.75 18.65C15.34 18.41 15.88 18.09 16.37 17.71L18.76 18.67C18.98 18.75 19.23 18.67 19.35 18.45L21.27 15.13C21.39 14.91 21.34 14.66 21.15 14.52L19.14 12.94ZM12 15.6C10.02 15.6 8.4 13.98 8.4 12C8.4 10.02 10.02 8.4 12 8.4C13.98 8.4 15.6 10.02 15.6 12C15.6 13.98 13.98 15.6 12 15.6Z"
        fill="#1F1F1F"
      />
    </Svg>
  );
}

interface SettingRowProps {
  icon: React.ReactNode;
  label: string;
  value?: string;
  onPress: () => void;
  showDivider?: boolean;
}

function SettingRow({ icon, label, value, onPress, showDivider = true }: SettingRowProps) {
  return (
    <>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={({ pressed }) => [styles.settingRow, pressed && styles.pressed]}>
        <View style={styles.rowIconWrap}>{icon}</View>
        <Text style={styles.rowLabel}>{label}</Text>
        <View style={styles.rowRight}>
          {value ? <Text style={styles.rowValue}>{value}</Text> : null}
          <ChevronRightIcon />
        </View>
      </Pressable>
      {showDivider ? <View style={styles.divider} /> : null}
    </>
  );
}

export default function ProfileScreen() {
  const { profile, updateProfile, resetProfile } = useUserProfile();
  const [locationGranted, setLocationGranted] = useState<boolean>(false);
  const [notificationsGranted, setNotificationsGranted] = useState<boolean>(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    async function loadPermissions() {
      if (Platform.OS === 'web') return;
      try {
        const [loc, notif] = await Promise.all([
          Location.getForegroundPermissionsAsync(),
          Notifications.getPermissionsAsync(),
        ]);
        setLocationGranted(loc.status === 'granted');
        setNotificationsGranted(notif.status === 'granted');
      } catch {
        // Ignora indisponibilidade na plataforma
      }
    }
    void loadPermissions();
  }, []);

  const handleEditAvatar = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Permissão necessária',
        'Precisamos de acesso à galeria para atualizar a sua foto de perfil.',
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
      updateProfile({ avatarUri: result.assets[0].uri });
    }
  };

  const handleToggleLocation = async () => {
    if (Platform.OS === 'web') return;
    const perm = await Location.requestForegroundPermissionsAsync();
    const granted = perm.status === 'granted';
    setLocationGranted(granted);
    if (!granted && !perm.canAskAgain) {
      await Linking.openSettings();
    }
  };

  const handleToggleNotifications = async () => {
    if (Platform.OS === 'web') return;
    const perm = await Notifications.requestPermissionsAsync();
    const granted = perm.status === 'granted';
    setNotificationsGranted(granted);
    if (granted) {
      await registarDispositivoAtual(true);
    } else if (!perm.canAskAgain) {
      await Linking.openSettings();
    }
  };

  const handleLogout = () => {
    if (loggingOut) return;
    Alert.alert('Terminar sessão', 'Tem a certeza que pretende sair da sua conta?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Terminar sessão',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            setLoggingOut(true);
            try {
              await terminarSessao();
              resetProfile();
              router.replace('/auth/phone-registration');
            } finally {
              setLoggingOut(false);
            }
          })();
        },
      },
    ]);
  };

  const displayName = profile.fullName || 'Viajante';
  const displaySubtitle = profile.phone || profile.email || 'Sem contacto cadastrado';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Perfil</Text>
          <Pressable
            onPress={handleLogout}
            disabled={loggingOut}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Terminar sessão"
            style={({ pressed }) => pressed && styles.pressed}>
            {loggingOut ? (
              <ActivityIndicator size="small" color="#DC2626" />
            ) : (
              <Text style={styles.logoutHeaderText}>Sair</Text>
            )}
          </Pressable>
        </View>

        {/* Avatar & Identity */}
        <View style={styles.profileHero}>
          <View style={styles.avatarWrapper}>
            {profile.avatarUri ? (
              <Image source={{ uri: profile.avatarUri }} style={styles.avatar} contentFit="cover" />
            ) : (
              <View style={styles.avatarFallback}>
                <Text style={styles.avatarInitial}>{displayName.charAt(0).toUpperCase()}</Text>
              </View>
            )}

            <Pressable
              onPress={handleEditAvatar}
              accessibilityRole="button"
              accessibilityLabel="Editar foto de perfil"
              style={({ pressed }) => [styles.editPill, pressed && styles.pressed]}>
              <EditIcon color="#2563EB" />
              <Text style={styles.editPillText}>Editar</Text>
            </Pressable>
          </View>

          <Text style={styles.name}>{displayName}</Text>
          <Text style={styles.subtitle}>{displaySubtitle}</Text>

          {/* Quick Actions (Histórico, Suporte, Moradas, Definições) */}
          <View style={styles.quickActionsRow}>
            <Pressable
              onPress={() => router.push('/tickets')}
              style={({ pressed }) => [styles.quickActionItem, pressed && styles.pressed]}>
              <View style={styles.quickActionCircle}>
                <QuickHistoryIcon />
              </View>
              <Text style={styles.quickActionLabel}>Histórico</Text>
            </Pressable>

            <Pressable
              onPress={() =>
                Alert.alert(
                  'Suporte',
                  'Precisa de ajuda com a sua viagem? Entre em contacto pelo apoio ao cliente.',
                )
              }
              style={({ pressed }) => [styles.quickActionItem, pressed && styles.pressed]}>
              <View style={styles.quickActionCircle}>
                <QuickSupportIcon />
              </View>
              <Text style={styles.quickActionLabel}>Suporte</Text>
            </Pressable>

            <Pressable
              onPress={() => router.push('/settings')}
              accessibilityRole="button"
              accessibilityLabel="Definições"
              style={({ pressed }) => [styles.quickActionItem, pressed && styles.pressed]}>
              <View style={styles.quickActionCircle}>
                <QuickSettingsIcon />
              </View>
              <Text style={styles.quickActionLabel}>Definições</Text>
            </Pressable>
          </View>
        </View>

        {/* Settings List */}
        <Text style={styles.sectionTitle}>Definições</Text>

        <View style={styles.settingsCard}>
          <SettingRow
            icon={<DiscountTagIcon />}
            label="Descontos"
            onPress={() =>
              Alert.alert(
                'Descontos',
                'Ainda não existem cupões de desconto disponíveis para a sua conta.',
              )
            }
          />
          <SettingRow
            icon={<TicketIcon />}
            label="Meus bilhetes"
            onPress={() => router.push('/tickets')}
          />
          <SettingRow
            icon={<BellIcon />}
            label="Notificações"
            value={notificationsGranted ? 'Ativas' : 'Desativadas'}
            onPress={handleToggleNotifications}
          />
          <SettingRow
            icon={<LocationIcon />}
            label="Localização"
            value={locationGranted ? 'Ativa' : 'Desativada'}
            onPress={handleToggleLocation}
          />
          <SettingRow
            icon={<GlobeIcon />}
            label="Idioma"
            value="Português"
            onPress={() =>
              Alert.alert('Idioma', 'A aplicação está atualmente configurada em Português.')
            }
          />
          <SettingRow
            icon={<InfoCircleIcon />}
            label="Termos e Condições"
            onPress={() =>
              Alert.alert(
                'Termos e Condições',
                'Ao utilizar a aplicação, concorda com as regras de embarque, transporte e privacidade das operadoras parceiras.',
              )
            }
            showDivider={false}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 110,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  headerTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 22,
    color: '#0F172A',
  },
  logoutHeaderText: {
    fontFamily: FontFamily.semibold,
    fontSize: 15,
    color: '#DC2626',
  },
  profileHero: {
    alignItems: 'center',
    marginBottom: 28,
  },
  avatarWrapper: {
    alignItems: 'center',
    marginBottom: 20,
  },
  avatar: {
    width: 108,
    height: 108,
    borderRadius: 54,
    backgroundColor: '#E2E8F0',
  },
  avatarFallback: {
    width: 108,
    height: 108,
    borderRadius: 54,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    fontFamily: FontFamily.bold,
    fontSize: 40,
    color: '#0F172A',
  },
  editPill: {
    position: 'absolute',
    bottom: -12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  editPillText: {
    fontFamily: FontFamily.semibold,
    fontSize: 13,
    color: '#2563EB',
  },
  name: {
    fontFamily: FontFamily.bold,
    fontSize: 22,
    color: '#0F172A',
    marginBottom: 4,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
  },
  quickActionsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 22,
    paddingHorizontal: 4,
  },
  quickActionItem: {
    alignItems: 'center',
    flex: 1,
    gap: 8,
  },
  quickActionCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F3F1EE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionLabel: {
    fontFamily: FontFamily.semibold,
    fontSize: 13,
    color: '#1F1F1F',
    textAlign: 'center',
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
  sectionTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 17,
    color: '#0F172A',
    marginBottom: 12,
  },
  subSectionTitle: {
    fontFamily: FontFamily.semibold,
    fontSize: 13,
    color: '#64748B',
    marginTop: 14,
    marginBottom: 8,
    marginLeft: 4,
  },
  emailAlertBanner: {
    backgroundColor: '#FFF7ED',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FED7AA',
    padding: 14,
    marginBottom: 6,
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
  rowTextWrap: {
    flex: 1,
  },
  rowSublabel: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: '#64748B',
    marginTop: 1,
  },
  dangerIconWrap: {
    backgroundColor: '#FEF2F2',
  },
  dangerLabel: {
    color: '#DC2626',
  },
  settingsCard: {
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
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 14,
  },
  rowIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: {
    flex: 1,
    fontFamily: FontFamily.semibold,
    fontSize: 15,
    color: '#0F172A',
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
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
  pressed: {
    opacity: 0.72,
  },
});
