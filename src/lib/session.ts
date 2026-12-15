import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import type {
  ApiErrorBody,
  ApiErrorDetail,
  ApiErrorPayload,
  AuthMeResponse,
  AuthTokens,
  DeviceRegistrationInput,
  DeviceRegistrationResponse,
  OtpRequestResponse,
  OtpVerifyResponse,
  PassengerProfileResponse,
  PassengerProfileUpdateInput,
} from '@/types/auth';

/**
 * Configuração da API Mufambi:
 * - Defina EXPO_PUBLIC_API_URL no .env ou ambiente (ex.: http://192.168.1.50:8000).
 * - Em telemóvel físico, "localhost" não funciona: use o IP do PC na rede local.
 * - O backend deve arrancar com: `uvicorn app.main:app --host 0.0.0.0 --reload`
 * - Nota: o firewall do Windows pode bloquear a porta 8000 para ligações externas.
 */
const API_PREFIX = '/api/v1';
const REQUEST_TIMEOUT_MS = 15_000;

const STORAGE_KEYS = {
  access: 'mufambi_access_token',
  refresh: 'mufambi_refresh_token',
  installationId: 'mufambi_installation_id',
  permissionsHandled: 'mufambi_permissoes_tratadas',
  profileCache: 'mufambi_profile_cache',
} as const;

export interface ProfileCache {
  full_name: string | null;
  profile_complete: boolean;
  phone?: string;
}

export type StartupDestination = 'onboarding' | 'profile' | 'permissions' | 'home';

export interface StartupResult {
  destino: StartupDestination;
  offline: boolean;
  user?: AuthMeResponse;
  cache?: ProfileCache | null;
}

export class ApiRequestError extends Error {
  readonly status: number;
  readonly code: string;
  readonly correlationId?: string;
  readonly details: ApiErrorDetail[];
  readonly isNetworkError: boolean;

  constructor(params: {
    status: number;
    code: string;
    message: string;
    correlationId?: string;
    details?: ApiErrorDetail[];
    isNetworkError?: boolean;
  }) {
    super(params.message);
    this.name = 'ApiRequestError';
    this.status = params.status;
    this.code = params.code;
    this.correlationId = params.correlationId;
    this.details = params.details ?? [];
    this.isNetworkError = params.isNetworkError ?? false;
  }
}

type RefreshOutcome =
  | { ok: true; tokens: AuthTokens }
  | { ok: false; reason: 'unauthorized' | 'network_or_server'; error?: ApiRequestError };

type SessionExpiredListener = () => void;

let refreshInFlight: Promise<RefreshOutcome> | null = null;
let deviceRegisteredThisLaunch = false;
let sessionExpiredListener: SessionExpiredListener | null = null;

export function setOnSessionExpired(listener: SessionExpiredListener | null): void {
  sessionExpiredListener = listener;
}

export function getApiBaseUrl(): string {
  const raw = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000';
  return raw.replace(/\/+$/, '');
}

function buildUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${getApiBaseUrl()}${API_PREFIX}${normalized}`;
}

function generateUuidV4(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const rand = Math.floor(Math.random() * 16);
    const value = char === 'x' ? rand : (rand & 0x3) | 0x8;
    return value.toString(16);
  });
}

export async function getOrCreateInstallationId(): Promise<string> {
  const existing = await SecureStore.getItemAsync(STORAGE_KEYS.installationId);
  if (existing && /^[A-Za-z0-9._-]{8,64}$/.test(existing)) {
    return existing;
  }
  const generated = generateUuidV4();
  await SecureStore.setItemAsync(STORAGE_KEYS.installationId, generated);
  return generated;
}

export async function getAccessToken(): Promise<string | null> {
  return SecureStore.getItemAsync(STORAGE_KEYS.access);
}

export async function getRefreshToken(): Promise<string | null> {
  return SecureStore.getItemAsync(STORAGE_KEYS.refresh);
}

export async function saveTokens(tokens: AuthTokens): Promise<void> {
  await SecureStore.setItemAsync(STORAGE_KEYS.access, tokens.access);
  await SecureStore.setItemAsync(STORAGE_KEYS.refresh, tokens.refresh);
}

export async function clearSessionStorage(): Promise<void> {
  await Promise.all([
    SecureStore.deleteItemAsync(STORAGE_KEYS.access),
    SecureStore.deleteItemAsync(STORAGE_KEYS.refresh),
    SecureStore.deleteItemAsync(STORAGE_KEYS.profileCache),
    SecureStore.deleteItemAsync(STORAGE_KEYS.permissionsHandled),
  ]);
}

export async function setPermissoesTratadas(tratadas: boolean): Promise<void> {
  if (tratadas) {
    await SecureStore.setItemAsync(STORAGE_KEYS.permissionsHandled, '1');
  } else {
    await SecureStore.deleteItemAsync(STORAGE_KEYS.permissionsHandled);
  }
}

export async function getPermissoesTratadas(): Promise<boolean> {
  const val = await SecureStore.getItemAsync(STORAGE_KEYS.permissionsHandled);
  return val === '1';
}

export async function saveProfileCache(cache: ProfileCache): Promise<void> {
  await SecureStore.setItemAsync(STORAGE_KEYS.profileCache, JSON.stringify(cache));
}

export async function getProfileCache(): Promise<ProfileCache | null> {
  const raw = await SecureStore.getItemAsync(STORAGE_KEYS.profileCache);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<ProfileCache>;
    return {
      full_name: typeof parsed.full_name === 'string' ? parsed.full_name : null,
      profile_complete: Boolean(parsed.profile_complete),
      phone: typeof parsed.phone === 'string' ? parsed.phone : undefined,
    };
  } catch {
    return null;
  }
}

function parseApiError(status: number, body: unknown): ApiRequestError {
  if (body && typeof body === 'object' && 'error' in body) {
    const payload = body as Partial<ApiErrorPayload>;
    const err: Partial<ApiErrorBody> | undefined = payload.error;
    if (err && typeof err.code === 'string' && typeof err.message === 'string') {
      return new ApiRequestError({
        status,
        code: err.code,
        message: err.message,
        correlationId: err.correlation_id,
        details: Array.isArray(err.details) ? err.details : [],
      });
    }
  }
  return new ApiRequestError({
    status,
    code: status === 401 ? 'UNAUTHORIZED' : 'HTTP_ERROR',
    message:
      status >= 500
        ? 'O servidor está temporariamente indisponível.'
        : 'Não foi possível concluir o pedido.',
  });
}

async function rawFetchJson<T>(
  path: string,
  init: RequestInit = {},
): Promise<{ status: number; data: T }> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(buildUrl(path), {
      ...init,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(init.headers ?? {}),
      },
    });

    const text = await response.text();
    let parsed: unknown = null;
    if (text.length > 0) {
      try {
        parsed = JSON.parse(text) as unknown;
      } catch {
        parsed = null;
      }
    }

    if (!response.ok) {
      throw parseApiError(response.status, parsed);
    }

    return { status: response.status, data: parsed as T };
  } catch (err) {
    if (err instanceof ApiRequestError) {
      throw err;
    }
    throw new ApiRequestError({
      status: 0,
      code: 'NETWORK_ERROR',
      message: 'Sem ligação ao servidor. Verifique a sua internet.',
      isNetworkError: true,
    });
  } finally {
    clearTimeout(timeoutId);
  }
}

async function executeRefresh(): Promise<RefreshOutcome> {
  const refresh = await getRefreshToken();
  if (!refresh) {
    return { ok: false, reason: 'unauthorized' };
  }

  try {
    const { data } = await rawFetchJson<AuthTokens>('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refresh }),
    });

    // Grava o novo par no SecureStore ANTES de devolver ao resto do app
    await saveTokens(data);
    return { ok: true, tokens: data };
  } catch (err) {
    if (err instanceof ApiRequestError && err.status === 401) {
      await clearSessionStorage();
      return { ok: false, reason: 'unauthorized', error: err };
    }
    return {
      ok: false,
      reason: 'network_or_server',
      error:
        err instanceof ApiRequestError
          ? err
          : new ApiRequestError({
              status: 0,
              code: 'NETWORK_ERROR',
              message: 'Sem ligação ao servidor.',
              isNetworkError: true,
            }),
    };
  }
}

/**
 * Renovação single-flight: múltiplas chamadas concorrentes partilham a mesma Promise.
 */
export async function renovarSessao(): Promise<RefreshOutcome> {
  if (!refreshInFlight) {
    refreshInFlight = executeRefresh().finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
}

/**
 * Cliente HTTP autenticado:
 * - Anexa `Authorization: Bearer <access>`.
 * - Em 401, renova uma vez (single-flight) e repete o pedido UMA vez.
 * - Se a renovação devolver 401, limpa a sessão local e notifica o app.
 * - Se a renovação falhar por rede/5xx, propaga o erro sem terminar sessão.
 */
export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  let access = await getAccessToken();

  if (!access) {
    const refreshed = await renovarSessao();
    if (!refreshed.ok) {
      if (refreshed.reason === 'unauthorized') {
        sessionExpiredListener?.();
      }
      throw (
        refreshed.error ??
        new ApiRequestError({
          status: 401,
          code: 'UNAUTHORIZED',
          message: 'Sessão expirada.',
        })
      );
    }
    access = refreshed.tokens.access;
  }

  try {
    const { data } = await rawFetchJson<T>(path, {
      ...init,
      headers: {
        ...(init.headers ?? {}),
        Authorization: `Bearer ${access}`,
      },
    });
    return data;
  } catch (err) {
    if (!(err instanceof ApiRequestError) || err.status !== 401) {
      throw err;
    }

    const refreshed = await renovarSessao();
    if (!refreshed.ok) {
      if (refreshed.reason === 'unauthorized') {
        sessionExpiredListener?.();
      }
      throw refreshed.error ?? err;
    }

    const { data } = await rawFetchJson<T>(path, {
      ...init,
      headers: {
        ...(init.headers ?? {}),
        Authorization: `Bearer ${refreshed.tokens.access}`,
      },
    });
    return data;
  }
}

export function decodeJwtExp(token: string): number | null {
  try {
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const base64Url = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const pad = base64Url.length % 4;
    const base64 = pad === 0 ? base64Url : `${base64Url}${'='.repeat(4 - pad)}`;
    const decoded =
      typeof atob === 'function'
        ? atob(base64)
        : Buffer.from(base64, 'base64').toString('utf8');
    const payload = JSON.parse(decoded) as { exp?: unknown };
    return typeof payload.exp === 'number' ? payload.exp : null;
  } catch {
    return null;
  }
}

export async function verificarERenovarEmPrimeiroPlano(): Promise<void> {
  const refresh = await getRefreshToken();
  if (!refresh) return;

  const access = await getAccessToken();
  if (!access) {
    await renovarSessao();
    return;
  }

  const exp = decodeJwtExp(access);
  if (exp === null || exp * 1000 - Date.now() < 60_000) {
    const outcome = await renovarSessao();
    if (!outcome.ok && outcome.reason === 'unauthorized') {
      sessionExpiredListener?.();
    }
  }
}

export function getDeviceDisplayName(): string | null {
  return Device.deviceName ?? Device.modelName ?? null;
}

export async function obterExpoPushTokenSeguro(): Promise<string | null> {
  try {
    const projectId = Constants.expoConfig?.extra?.eas?.projectId as string | undefined;
    const tokenResponse = projectId
      ? await Notifications.getExpoPushTokenAsync({ projectId })
      : await Notifications.getExpoPushTokenAsync();
    return tokenResponse.data ?? null;
  } catch {
    return null;
  }
}

export async function registarDispositivoAtual(
  forcar = false,
): Promise<DeviceRegistrationResponse | null> {
  if (!forcar && deviceRegisteredThisLaunch) {
    return null;
  }

  try {
    const installationId = await getOrCreateInstallationId();
    const platform: 'ios' | 'android' = Platform.OS === 'ios' ? 'ios' : 'android';

    let notificationsEnabled = false;
    let pushToken: string | null = null;

    if (Platform.OS !== 'web') {
      const perms = await Notifications.getPermissionsAsync();
      notificationsEnabled = perms.status === 'granted';
      if (notificationsEnabled) {
        pushToken = await obterExpoPushTokenSeguro();
      }
    }

    const body: DeviceRegistrationInput = {
      platform,
      push_token: pushToken,
      notifications_enabled: pushToken ? notificationsEnabled : false,
      device_name: getDeviceDisplayName(),
    };

    const result = await apiFetch<DeviceRegistrationResponse>(
      `/passenger/devices/${encodeURIComponent(installationId)}`,
      {
        method: 'PUT',
        body: JSON.stringify(body),
      },
    );
    deviceRegisteredThisLaunch = true;
    return result;
  } catch {
    return null;
  }
}

export async function arrancarSessao(): Promise<StartupResult> {
  const refresh = await getRefreshToken();
  if (!refresh) {
    return { destino: 'onboarding', offline: false };
  }

  const refreshed = await renovarSessao();
  if (!refreshed.ok) {
    if (refreshed.reason === 'unauthorized') {
      return { destino: 'onboarding', offline: false };
    }

    const cache = await getProfileCache();
    const permissoesTratadas = await getPermissoesTratadas();
    const profileComplete = cache?.profile_complete ?? false;
    const destino: StartupDestination = !profileComplete
      ? 'profile'
      : permissoesTratadas
        ? 'home'
        : 'permissions';

    return { destino, offline: true, cache };
  }

  try {
    const me = await apiFetch<AuthMeResponse>('/auth/me', { method: 'GET' });
    await saveProfileCache({
      full_name: me.full_name,
      profile_complete: me.profile_complete,
      phone: me.phone,
    });

    const permissoesTratadas = await getPermissoesTratadas();
    const destino: StartupDestination = !me.profile_complete
      ? 'profile'
      : permissoesTratadas
        ? 'home'
        : 'permissions';

    // Regista o dispositivo no máximo uma vez por arranque, sem bloquear o fluxo
    void registarDispositivoAtual(false);

    return { destino, offline: false, user: me };
  } catch (err) {
    if (err instanceof ApiRequestError && err.status === 401) {
      return { destino: 'onboarding', offline: false };
    }

    const cache = await getProfileCache();
    const permissoesTratadas = await getPermissoesTratadas();
    const profileComplete = cache?.profile_complete ?? false;
    const destino: StartupDestination = !profileComplete
      ? 'profile'
      : permissoesTratadas
        ? 'home'
        : 'permissions';

    return { destino, offline: true, cache };
  }
}

// Endpoints de autenticação e perfil
export async function pedirCodigoOtp(phoneE164: string): Promise<OtpRequestResponse> {
  const { data } = await rawFetchJson<OtpRequestResponse>('/auth/otp/request', {
    method: 'POST',
    body: JSON.stringify({ phone: phoneE164 }),
  });
  return data;
}

export async function reenviarCodigoOtp(challengeId: string): Promise<OtpRequestResponse> {
  const { data } = await rawFetchJson<OtpRequestResponse>('/auth/otp/resend', {
    method: 'POST',
    body: JSON.stringify({ challenge_id: challengeId }),
  });
  return data;
}

export async function verificarCodigoOtp(
  challengeId: string,
  code: string,
): Promise<OtpVerifyResponse> {
  const deviceName = getDeviceDisplayName();
  const { data } = await rawFetchJson<OtpVerifyResponse>('/auth/otp/verify', {
    method: 'POST',
    body: JSON.stringify({
      challenge_id: challengeId,
      code,
      ...(deviceName ? { device_name: deviceName } : {}),
    }),
  });

  await saveTokens(data.tokens);
  await saveProfileCache({
    full_name: null,
    profile_complete: data.profile_complete,
  });

  return data;
}

export async function obterPerfilPassageiro(): Promise<PassengerProfileResponse> {
  const profile = await apiFetch<PassengerProfileResponse>('/passenger/profile', {
    method: 'GET',
  });
  await saveProfileCache({
    full_name: profile.full_name,
    profile_complete: profile.profile_complete,
    phone: profile.phone,
  });
  return profile;
}

export async function atualizarPerfilPassageiro(
  input: PassengerProfileUpdateInput,
): Promise<PassengerProfileResponse> {
  const profile = await apiFetch<PassengerProfileResponse>('/passenger/profile', {
    method: 'PUT',
    body: JSON.stringify(input),
  });
  await saveProfileCache({
    full_name: profile.full_name,
    profile_complete: profile.profile_complete,
    phone: profile.phone,
  });
  return profile;
}

export async function terminarSessao(): Promise<void> {
  try {
    const installationId = await SecureStore.getItemAsync(STORAGE_KEYS.installationId);
    const refresh = await getRefreshToken();

    if (installationId) {
      try {
        await apiFetch<void>(`/passenger/devices/${encodeURIComponent(installationId)}`, {
          method: 'DELETE',
        });
      } catch {
        // Ignora falha de rede/servidor ao remover o dispositivo
      }
    }

    if (refresh) {
      try {
        await rawFetchJson<void>('/auth/logout', {
          method: 'POST',
          body: JSON.stringify({ refresh }),
        });
      } catch {
        // Ignora falha de rede/servidor ao encerrar sessão
      }
    }
  } finally {
    deviceRegisteredThisLaunch = false;
    await clearSessionStorage();
  }
}

export function resetSessionInternalsForTest(): void {
  refreshInFlight = null;
  deviceRegisteredThisLaunch = false;
  sessionExpiredListener = null;
}
