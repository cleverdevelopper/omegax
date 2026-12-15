/// <reference types="jest" />
import * as SecureStore from 'expo-secure-store';

import {
  apiFetch,
  arrancarSessao,
  renovarSessao,
  resetSessionInternalsForTest,
  terminarSessao,
} from '@/lib/session';

const mockStore = new Map<string, string>();
const storeEvents: string[] = [];

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(async (key: string) => mockStore.get(key) ?? null),
  setItemAsync: jest.fn(async (key: string, value: string) => {
    storeEvents.push(`set:${key}:${value}`);
    mockStore.set(key, value);
  }),
  deleteItemAsync: jest.fn(async (key: string) => {
    storeEvents.push(`del:${key}`);
    mockStore.delete(key);
  }),
}));

jest.mock('expo-constants', () => ({
  __esModule: true,
  default: { expoConfig: { extra: { eas: { projectId: 'test-project-id' } } } },
}));

jest.mock('expo-device', () => ({
  deviceName: 'Test Phone',
  modelName: 'Test Model',
}));

jest.mock('expo-notifications', () => ({
  getPermissionsAsync: jest.fn(async () => ({ status: 'denied' })),
  getExpoPushTokenAsync: jest.fn(async () => ({ data: 'ExponentPushToken[test]' })),
}));

jest.mock('react-native', () => ({
  Platform: { OS: 'android' },
}));

function makeJsonResponse(status: number, body: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => (body === undefined ? '' : JSON.stringify(body)),
  } as unknown as Response;
}

describe('session module', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    mockStore.clear();
    storeEvents.length = 0;
    resetSessionInternalsForTest();
    jest.clearAllMocks();
    process.env.EXPO_PUBLIC_API_URL = 'http://192.168.1.50:8000';
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  test('1) arranque sem refresh vai para onboarding', async () => {
    const fetchMock = jest.fn();
    global.fetch = fetchMock as unknown as typeof fetch;

    const result = await arrancarSessao();

    expect(result.destino).toBe('onboarding');
    expect(result.offline).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test('2) refresh 401 apaga a sessão e vai para onboarding', async () => {
    mockStore.set('mufambi_access_token', 'old-access');
    mockStore.set('mufambi_refresh_token', 'expired-refresh');
    mockStore.set(
      'mufambi_profile_cache',
      JSON.stringify({ full_name: 'Ana', profile_complete: true }),
    );
    mockStore.set('mufambi_permissoes_tratadas', '1');

    const fetchMock = jest.fn(async () =>
      makeJsonResponse(401, {
        error: { code: 'UNAUTHORIZED', message: 'Refresh expirado' },
      }),
    );
    global.fetch = fetchMock as unknown as typeof fetch;

    const result = await arrancarSessao();

    expect(result.destino).toBe('onboarding');
    expect(mockStore.has('mufambi_access_token')).toBe(false);
    expect(mockStore.has('mufambi_refresh_token')).toBe(false);
    expect(mockStore.has('mufambi_profile_cache')).toBe(false);
    expect(mockStore.has('mufambi_permissoes_tratadas')).toBe(false);
  });

  test('3) falha de rede NÃO apaga a sessão e entra em modo offline com cache', async () => {
    mockStore.set('mufambi_access_token', 'access-1');
    mockStore.set('mufambi_refresh_token', 'refresh-1');
    mockStore.set(
      'mufambi_profile_cache',
      JSON.stringify({ full_name: 'Ana Silva', profile_complete: true }),
    );
    mockStore.set('mufambi_permissoes_tratadas', '1');

    const fetchMock = jest.fn(async () => {
      throw new Error('Network request failed');
    });
    global.fetch = fetchMock as unknown as typeof fetch;

    const result = await arrancarSessao();

    expect(result.destino).toBe('home');
    expect(result.offline).toBe(true);
    expect(result.cache?.full_name).toBe('Ana Silva');
    expect(mockStore.get('mufambi_refresh_token')).toBe('refresh-1');
    expect(mockStore.get('mufambi_access_token')).toBe('access-1');
  });

  test('4) duas chamadas simultâneas disparam uma única renovação (single-flight)', async () => {
    mockStore.set('mufambi_refresh_token', 'refresh-initial');

    let refreshCallCount = 0;
    const fetchMock = jest.fn(async (url: string) => {
      if (url.endsWith('/auth/refresh')) {
        refreshCallCount += 1;
        await new Promise((r) => setTimeout(r, 20));
        return makeJsonResponse(200, {
          access: 'access-new',
          refresh: 'refresh-new',
          scope: 'passenger',
        });
      }
      return makeJsonResponse(404, {});
    });
    global.fetch = fetchMock as unknown as typeof fetch;

    const [res1, res2] = await Promise.all([renovarSessao(), renovarSessao()]);

    expect(refreshCallCount).toBe(1);
    expect(res1.ok).toBe(true);
    expect(res2.ok).toBe(true);
    expect(mockStore.get('mufambi_refresh_token')).toBe('refresh-new');
  });

  test('5) o novo refresh é gravado antes de a resposta ser usada', async () => {
    mockStore.set('mufambi_refresh_token', 'refresh-old');

    const fetchMock = jest.fn(async () =>
      makeJsonResponse(200, {
        access: 'access-fresh',
        refresh: 'refresh-fresh',
        scope: 'passenger',
      }),
    );
    global.fetch = fetchMock as unknown as typeof fetch;

    const outcome = await renovarSessao();
    storeEvents.push('caller-received-response');

    expect(outcome.ok).toBe(true);
    const setRefreshIdx = storeEvents.indexOf('set:mufambi_refresh_token:refresh-fresh');
    const callerIdx = storeEvents.indexOf('caller-received-response');
    expect(setRefreshIdx).toBeGreaterThanOrEqual(0);
    expect(setRefreshIdx).toBeLessThan(callerIdx);
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
      'mufambi_refresh_token',
      'refresh-fresh',
    );
  });

  test('6) um 401 numa chamada autenticada renova e repete uma só vez', async () => {
    mockStore.set('mufambi_access_token', 'access-expired');
    mockStore.set('mufambi_refresh_token', 'refresh-valid');

    let meCalls = 0;
    let refreshCalls = 0;

    const fetchMock = jest.fn(async (url: string, init?: RequestInit) => {
      if (url.endsWith('/auth/me')) {
        meCalls += 1;
        const authHeader = (init?.headers as Record<string, string>)?.Authorization;
        if (authHeader === 'Bearer access-expired') {
          return makeJsonResponse(401, {
            error: { code: 'UNAUTHORIZED', message: 'Token expirado' },
          });
        }
        return makeJsonResponse(200, {
          id: 'user-1',
          phone: '+258841234567',
          full_name: 'Ana Silva',
          profile_complete: true,
        });
      }
      if (url.endsWith('/auth/refresh')) {
        refreshCalls += 1;
        return makeJsonResponse(200, {
          access: 'access-renewed',
          refresh: 'refresh-renewed',
          scope: 'passenger',
        });
      }
      return makeJsonResponse(404, {});
    });
    global.fetch = fetchMock as unknown as typeof fetch;

    const me = await apiFetch<{ id: string; full_name: string }>('/auth/me', { method: 'GET' });

    expect(me.id).toBe('user-1');
    expect(meCalls).toBe(2);
    expect(refreshCalls).toBe(1);
    expect(mockStore.get('mufambi_refresh_token')).toBe('refresh-renewed');
  });

  test('7) logout apaga tudo mesmo que o servidor falhe', async () => {
    mockStore.set('mufambi_installation_id', 'inst-12345678');
    mockStore.set('mufambi_access_token', 'access-1');
    mockStore.set('mufambi_refresh_token', 'refresh-1');
    mockStore.set(
      'mufambi_profile_cache',
      JSON.stringify({ full_name: 'Ana', profile_complete: true }),
    );
    mockStore.set('mufambi_permissoes_tratadas', '1');

    const fetchMock = jest.fn(async () => {
      throw new Error('Server unreachable');
    });
    global.fetch = fetchMock as unknown as typeof fetch;

    await terminarSessao();

    expect(mockStore.has('mufambi_access_token')).toBe(false);
    expect(mockStore.has('mufambi_refresh_token')).toBe(false);
    expect(mockStore.has('mufambi_profile_cache')).toBe(false);
    expect(mockStore.has('mufambi_permissoes_tratadas')).toBe(false);
    expect(mockStore.get('mufambi_installation_id')).toBe('inst-12345678');
  });
});
