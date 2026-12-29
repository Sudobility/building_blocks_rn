/**
 * @fileoverview API context and provider for React Native (Firebase entry only).
 *
 * Provides a network client context with typed HTTP methods (get, post, put, delete),
 * authentication state (token, userId, isReady, isLoading), and optional token
 * refresh. Uses a default fetch-based client with JSON content type, with support
 * for custom network client overrides.
 *
 * The context value and props are the web `ApiProvider`'s. Given only
 * `baseUrl` / `testMode` (as on the web), it follows the signed-in Firebase
 * user itself: the auth instance and the token-refreshing network client come
 * from `@sudobility/auth_lib` (an optional peer, loaded only then). An app
 * that manages auth itself passes `token`, `userId`, `isReady` and
 * `isLoading` (and its own `networkClient`) instead, as before.
 *
 * Exports dual hooks: `useApi()` (throws if no provider) and `useApiSafe()` (returns null).
 */
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
// Use the shared platform NetworkClient so this context is interchangeable with
// the web building_blocks ApiProvider and accepted by @sudobility/entity_client's
// EntityClient. The default fetch client below is cast to it (same approach as
// the web ApiProvider): a real, injected networkClient is what entity/API
// features use at runtime.
import type { NetworkClient } from '@sudobility/types';

export type { NetworkClient };

export interface ApiContextValue {
  /** Network client for making API requests */
  networkClient: NetworkClient;
  /** Base URL for API calls */
  baseUrl: string;
  /** Authentication token (null if not logged in) */
  token: string | null;
  /** User ID (null if not logged in) */
  userId: string | null;
  /** Whether the context is ready */
  isReady: boolean;
  /** Whether authentication is loading */
  isLoading: boolean;
  /** Refresh the auth token (forced); null when signed out or it fails */
  refreshToken: () => Promise<string | null>;
  /** Whether running in test/sandbox mode */
  testMode: boolean;
}

const ApiContext = createContext<ApiContextValue | null>(null);

export interface ApiProviderProps {
  children: React.ReactNode;
  /** Base URL for API calls (default '') */
  baseUrl?: string;
  /**
   * The token, when the app manages auth itself. Omitted (the web's form),
   * the provider follows the Firebase user (`@sudobility/auth_lib`).
   */
  token?: string | null;
  /** User ID (with `token`) */
  userId?: string | null;
  /** Whether auth state is determined (with `token`; default true) */
  isReady?: boolean;
  /** Whether auth is loading (with `token`; default false) */
  isLoading?: boolean;
  /** Optional custom network client */
  networkClient?: NetworkClient;
  /** Optional token refresh function */
  refreshToken?: () => Promise<string | null>;
  /** Whether running in test/sandbox mode (optional). Defaults to false. */
  testMode?: boolean;
}

function createDefaultNetworkClient(): NetworkClient {
  async function makeRequest<T>(
    url: string,
    options?: RequestInit
  ): Promise<T> {
    const response = await fetch(url, {
      headers: { 'Content-Type': 'application/json', ...options?.headers },
      ...options,
    });
    const json = await response.json();
    return json as T;
  }

  // The default fetch client uses RequestInit/raw-JSON semantics, which differ
  // from @sudobility/types' NetworkRequestOptions/NetworkResponse. It is cast to
  // the shared interface (same as the web ApiProvider) and is a best-effort
  // fallback; apps that use entity/API features inject a real NetworkClient.
  const client = {
    request: makeRequest,
    get: <T,>(url: string, options?: Omit<RequestInit, 'method' | 'body'>) =>
      makeRequest<T>(url, { ...options, method: 'GET' }),
    post: <T,>(
      url: string,
      body?: unknown,
      options?: Omit<RequestInit, 'method'>
    ) =>
      makeRequest<T>(url, {
        ...options,
        method: 'POST',
        body: body ? JSON.stringify(body) : undefined,
      }),
    put: <T,>(
      url: string,
      body?: unknown,
      options?: Omit<RequestInit, 'method'>
    ) =>
      makeRequest<T>(url, {
        ...options,
        method: 'PUT',
        body: body ? JSON.stringify(body) : undefined,
      }),
    delete: <T,>(url: string, options?: Omit<RequestInit, 'method' | 'body'>) =>
      makeRequest<T>(url, { ...options, method: 'DELETE' }),
  };

  return client as unknown as NetworkClient;
}

/** What this needs of `@sudobility/auth_lib` (React Native entry). */
interface AuthLibLike {
  getFirebaseAuth: () => FirebaseAuthLike | null;
  FirebaseAuthNetworkService?: new (options?: {
    onTokenRefreshFailed?: (error: unknown) => void;
  }) => unknown;
}
interface FirebaseUserLike {
  uid: string;
  getIdToken: (forceRefresh?: boolean) => Promise<string>;
}
interface FirebaseAuthLike {
  currentUser: FirebaseUserLike | null;
  onIdTokenChanged: (cb: (user: FirebaseUserLike | null) => void) => () => void;
}

let authLib: AuthLibLike | null | undefined;
/** `@sudobility/auth_lib`, or null when the app does not have it. */
function loadAuthLib(): AuthLibLike | null {
  if (authLib === undefined) {
    try {
      // A require in try/catch is optional to Metro: an app without
      // auth_lib still bundles.
      authLib = require('@sudobility/auth_lib') as AuthLibLike;
    } catch {
      authLib = null;
    }
  }
  return authLib;
}

/** The Firebase user's token, as the web provider keeps it. */
function useFirebaseToken(enabled: boolean) {
  const [auth] = useState(() =>
    enabled ? (loadAuthLib()?.getFirebaseAuth() ?? null) : null
  );
  const [token, setToken] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(enabled);

  useEffect(() => {
    if (!enabled) return;
    if (!auth) {
      if (typeof __DEV__ !== 'undefined' && __DEV__) {
        console.warn(
          '[ApiProvider] No token given and no Firebase auth (@sudobility/auth_lib): requests are unauthenticated.'
        );
      }
      setIsLoading(false);
      return;
    }
    return auth.onIdTokenChanged(async user => {
      setUserId(user?.uid ?? null);
      if (!user) {
        setToken(null);
        setIsLoading(false);
        return;
      }
      try {
        setToken(await user.getIdToken());
      } catch {
        console.error('[ApiProvider] Failed to get ID token');
        setToken(null);
      } finally {
        setIsLoading(false);
      }
    });
  }, [enabled, auth]);

  const refreshToken = useCallback(async () => {
    const user = auth?.currentUser;
    if (!user) return null;
    try {
      const fresh = await user.getIdToken(true);
      setToken(fresh);
      return fresh;
    } catch {
      console.error('[ApiProvider] Failed to refresh ID token');
      setToken(null);
      return null;
    }
  }, [auth]);

  return { token, userId, isLoading, refreshToken };
}

/* global __DEV__ */
export function ApiProvider({
  children,
  baseUrl: baseUrlProp,
  token: tokenProp,
  userId: userIdProp,
  isReady: isReadyProp,
  isLoading: isLoadingProp,
  networkClient,
  refreshToken: refreshTokenProp,
  testMode = false,
}: ApiProviderProps) {
  // Decided once: a provider does not switch between the two forms.
  const [hosted] = useState(() => tokenProp !== undefined);
  const firebase = useFirebaseToken(!hosted);
  const defaultClient = useMemo<NetworkClient>(() => {
    const Service = !hosted ? loadAuthLib()?.FirebaseAuthNetworkService : null;
    if (Service) {
      // Attaches the ID token and refreshes it on a 401 (the web's client).
      return new Service({
        onTokenRefreshFailed: error =>
          console.error('[ApiProvider] Token refresh failed:', error),
      }) as NetworkClient;
    }
    return createDefaultNetworkClient();
  }, [hosted]);

  const baseUrl = baseUrlProp ?? '';
  const token = hosted ? (tokenProp ?? null) : firebase.token;
  const userId = hosted ? (userIdProp ?? null) : firebase.userId;
  const isLoading = hosted ? (isLoadingProp ?? false) : firebase.isLoading;
  const isReady = hosted ? (isReadyProp ?? !isLoading) : !firebase.isLoading;
  const hostRefresh = useCallback(
    async () => (refreshTokenProp ? refreshTokenProp() : (tokenProp ?? null)),
    [refreshTokenProp, tokenProp]
  );
  const refreshToken = hosted ? hostRefresh : firebase.refreshToken;

  const value = useMemo<ApiContextValue>(
    () => ({
      networkClient: networkClient ?? defaultClient,
      baseUrl,
      token,
      userId,
      isReady,
      isLoading,
      refreshToken,
      testMode,
    }),
    [
      networkClient,
      defaultClient,
      baseUrl,
      token,
      userId,
      isReady,
      isLoading,
      refreshToken,
      testMode,
    ]
  );

  return <ApiContext.Provider value={value}>{children}</ApiContext.Provider>;
}

/**
 * Hook to access API context. Throws if not within an ApiProvider.
 */
export function useApi(): ApiContextValue {
  const context = useContext(ApiContext);
  if (!context) {
    throw new Error('useApi must be used within an ApiProvider');
  }
  return context;
}

/**
 * Safely access API context. Returns null if not within an ApiProvider.
 */
export function useApiSafe(): ApiContextValue | null {
  return useContext(ApiContext);
}

export { ApiContext };
