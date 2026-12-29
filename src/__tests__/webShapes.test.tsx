/**
 * @fileoverview The web's shapes, accepted on React Native: `topBar` /
 * `footer` configs on the layouts, and `ApiProvider` with only the web's
 * props.
 */
import React from 'react';
import { Text } from 'react-native';
import { describe, it, expect, vi } from 'vitest';
import { render } from './test-utils';
import { AppScreenLayout } from '../components/layout/AppScreenLayout';
import { AppShell } from '../components/layout/AppShell';
import { ApiProvider, useApi } from '../api/ApiContext';

describe('topBar / footer configs', () => {
  it('draws a base top bar and a compact footer from their configs', async () => {
    const { container } = await render(
      <AppScreenLayout
        topBar={{ variant: 'base', logo: { appName: 'My App' }, menuItems: [] }}
        footer={{ variant: 'compact', version: '1.2.3', companyName: 'Acme' }}
      >
        <Text>body</Text>
      </AppScreenLayout>
    );
    const text = container.textContent ?? '';
    expect(text).toContain('My App');
    expect(text).toContain('body');
    expect(text).toContain('v1.2.3');
  });

  it('draws nothing for the web-only wallet bar and home-page footer', async () => {
    const { container } = await render(
      <AppShell
        topBar={{ variant: 'wallet' } as never}
        footer={{ variant: 'full' } as never}
      >
        <Text>body</Text>
      </AppShell>
    );
    expect(container.textContent).toBe('body');
  });

  it('still takes a ready-made header and footer node', async () => {
    const { container } = await render(
      <AppScreenLayout header={<Text>head</Text>} footer={<Text>foot</Text>}>
        <Text>body</Text>
      </AppScreenLayout>
    );
    expect(container.textContent).toBe('headbodyfoot');
  });
});

function ShowApi() {
  const api = useApi();
  return (
    <Text>
      {JSON.stringify({
        token: api.token,
        userId: api.userId,
        isReady: api.isReady,
        isLoading: api.isLoading,
        baseUrl: api.baseUrl,
      })}
    </Text>
  );
}

describe('ApiProvider', () => {
  it('with the web props only, and no Firebase, is ready and signed out', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { container } = await render(
      <ApiProvider baseUrl='https://api'>
        <ShowApi />
      </ApiProvider>
    );
    expect(JSON.parse(container.textContent ?? '')).toEqual({
      token: null,
      userId: null,
      isReady: true,
      isLoading: false,
      baseUrl: 'https://api',
    });
    warn.mockRestore();
  });

  it('given a token, uses it, and refreshToken falls back to it', async () => {
    let refresh: (() => Promise<string | null>) | undefined;
    function Grab() {
      refresh = useApi().refreshToken;
      return null;
    }
    const { container } = await render(
      <ApiProvider baseUrl='' token='t1' userId='u1'>
        <ShowApi />
        <Grab />
      </ApiProvider>
    );
    expect(JSON.parse(container.textContent ?? '')).toMatchObject({
      token: 't1',
      userId: 'u1',
      isReady: true,
      isLoading: false,
    });
    await expect(refresh!()).resolves.toBe('t1');
  });
});
