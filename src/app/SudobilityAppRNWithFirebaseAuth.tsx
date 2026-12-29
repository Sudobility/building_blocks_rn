/**
 * @fileoverview Firebase auth-aware app wrapper for Sudobility React Native
 * apps — the counterpart of `SudobilityAppWithFirebaseAuth` in
 * `@sudobility/building_blocks`.
 *
 * Extends `SudobilityAppRN` with:
 * - the app's auth provider (`AuthProviderWrapper`), mounted around everything;
 * - an API provider inside it (`ApiProvider`);
 * - the app's own providers (`AppProviders`) **inside both**, so they can read
 *   the signed-in user and the API context — the web's order;
 * - a query cache reset when the signed-in user changes (pass `queryClient`);
 * - the app's `RouterWrapper`, if given, around the content (inside the app
 *   providers, as on the web). There is no default router: a React Native
 *   app's navigator is its own.
 *
 * The API provider: the app's (`ApiProvider`), none (`false`), or — when
 * `baseUrl` or `testMode` is given, as on the web — this package's
 * `ApiProvider` with them, which follows the Firebase user itself through
 * `@sudobility/auth_lib`. Given none of these, no API provider is mounted
 * (an app may compose its own outside).
 */
import React from 'react';
import type { ComponentType, ReactNode } from 'react';
import { SudobilityAppRN } from './SudobilityAppRN';
import type { SudobilityAppRNProps } from './SudobilityAppRN';
import { AuthQueryCacheReset } from './AuthQueryCacheReset';
import type { QueryCacheLike } from './AuthQueryCacheReset';
import { ApiProvider as DefaultApiProvider } from '../api/ApiContext';

export interface SudobilityAppRNWithFirebaseAuthProps extends SudobilityAppRNProps {
  /**
   * The app's auth provider component — typically the `AuthProvider` returned
   * by `createFirebaseAuthContext` (`@sudobility/auth_lib`). Mounted around the
   * whole app so `useAuth()` works everywhere. One of this or `AuthProvider`
   * is required.
   */
  AuthProviderWrapper?: ComponentType<{ children: ReactNode }>;
  /** @deprecated Use `AuthProviderWrapper` — the web's name for the same slot. */
  AuthProvider?: ComponentType<{ children: ReactNode }>;
  /**
   * API provider component (wraps the content with an auth-aware API context).
   * Pass `false` for none. Left out, the built-in `ApiProvider` is mounted
   * when `baseUrl` or `testMode` is given, and none otherwise.
   */
  ApiProvider?: ComponentType<{ children: ReactNode }> | false;
  /** @deprecated Use `ApiProvider` — the web's name for the same slot. */
  ApiProviderComponent?: ComponentType<{ children: ReactNode }>;
  /**
   * Additional providers to wrap around the content. These are rendered inside
   * the auth and API providers, so they can use both.
   */
  AppProviders?: ComponentType<{ children: ReactNode }>;
  /**
   * The app's query client. When given, its cache is dropped whenever the
   * signed-in user (the API provider's `userId`) signs out or changes, so one
   * user's data is never shown to the next.
   */
  queryClient?: QueryClientLike;
  /**
   * Base URL for API requests, as on the web: passed to the built-in
   * `ApiProvider` (mounted when no `ApiProvider` is given).
   */
  baseUrl?: string;
  /**
   * Whether running in test/sandbox mode, as on the web: passed to the
   * built-in `ApiProvider`. Defaults to false.
   */
  testMode?: boolean;
  /**
   * Wraps the content (inside the app providers), as on the web — e.g. a
   * navigation container. Left out, the content is not wrapped.
   */
  RouterWrapper?: ComponentType<{ children: ReactNode }>;
}

/**
 * A query client typed by shape, as the web types it. The cache reset needs
 * `clear()`, which a react-query `QueryClient` has.
 */
export type QueryClientShape = {
  getDefaultOptions: () => unknown;
  getQueryCache: () => unknown;
  getMutationCache: () => unknown;
};

/** What `queryClient` takes: a react-query `QueryClient`, or just its cache. */
export type QueryClientLike = QueryCacheLike | QueryClientShape;

const canClear = (client: unknown): client is QueryCacheLike =>
  typeof (client as { clear?: unknown } | null)?.clear === 'function';

export function SudobilityAppRNWithFirebaseAuth({
  children,
  AuthProviderWrapper,
  AuthProvider,
  ApiProvider: ApiProviderProp,
  ApiProviderComponent,
  AppProviders,
  queryClient,
  baseUrl,
  testMode,
  RouterWrapper,
  ...appProps
}: SudobilityAppRNWithFirebaseAuthProps) {
  const AuthProviderComponent = AuthProviderWrapper ?? AuthProvider;
  if (!AuthProviderComponent) {
    throw new Error(
      'SudobilityAppRNWithFirebaseAuth requires an AuthProviderWrapper'
    );
  }
  const ApiProviderResolved =
    ApiProviderProp === false
      ? null
      : (ApiProviderProp ?? ApiProviderComponent);
  const useDefaultApi =
    ApiProviderProp !== false &&
    !ApiProviderResolved &&
    (baseUrl !== undefined || testMode !== undefined);

  let content: ReactNode = (
    <>
      {canClear(queryClient) ? (
        <AuthQueryCacheReset queryClient={queryClient} />
      ) : null}
      {children}
    </>
  );

  // The app's router wrapper, inside the app providers (the web's order)
  if (RouterWrapper) {
    content = <RouterWrapper>{content}</RouterWrapper>;
  }

  // App providers (innermost: inside auth and API, so they can use both)
  if (AppProviders) {
    content = <AppProviders>{content}</AppProviders>;
  }

  // API provider (custom, built-in with baseUrl/testMode, or none)
  if (ApiProviderResolved) {
    content = <ApiProviderResolved>{content}</ApiProviderResolved>;
  } else if (useDefaultApi) {
    content = (
      <DefaultApiProvider baseUrl={baseUrl} testMode={testMode ?? false}>
        {content}
      </DefaultApiProvider>
    );
  }

  // Mount the app-provided auth provider around everything.
  content = <AuthProviderComponent>{content}</AuthProviderComponent>;

  return <SudobilityAppRN {...appProps}>{content}</SudobilityAppRN>;
}
