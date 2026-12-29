/**
 * @fileoverview The web names (decision 1), the web-only blocks that render
 * nothing (decision 11), and the RN GlobalSettingsPage / MasterDetailPage.
 */
import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, firePress } from './test-utils';

vi.mock('@sudobility/components-rn', async importOriginal => ({
  ...(await importOriginal<object>()),
  DEFAULT_LOGIN_VIEW_TEXT: {},
  LoginView: () => null,
  useIconColor: (token: string) => `theme(${token})`,
  renderIcon: (icon: unknown) =>
    typeof icon === 'function'
      ? React.createElement(icon as React.ComponentType)
      : icon,
  MasterListItem: (p: {
    label: string;
    onPress: () => void;
    isSelected: boolean;
  }) =>
    React.createElement(
      'button',
      { onClick: p.onPress, 'aria-pressed': p.isSelected },
      p.label
    ),
  MasterDetailLayout: (p: {
    masterTitle?: string;
    masterContent?: React.ReactNode;
    detailContent?: React.ReactNode;
    detailTitle?: string;
    mobileView?: string;
    masterWidth?: number;
  }) =>
    React.createElement(
      'div',
      {
        'data-testid': 'layout',
        'data-view': p.mobileView,
        'data-master-width': p.masterWidth,
      },
      React.createElement('h1', null, p.masterTitle),
      p.masterContent,
      React.createElement('h2', null, p.detailTitle),
      p.detailContent
    ),
}));
vi.mock('../components/settings/AppearanceSettings', () => ({
  AppearanceSettings: () => React.createElement('p', null, 'appearance-panel'),
}));

import * as names from '../web-names';
import * as firebase from '../web-names-firebase';
import * as webOnly from '../components/web-only';
import { GlobalSettingsPage } from '../components/settings/GlobalSettingsPage';
import { MasterDetailPage } from '../components/layout/MasterDetailPage';
import {
  PageConfigProvider,
  usePageConfig,
} from '../components/layout/PageConfig';
import {
  BreadcrumbsContext,
  useBreadcrumbsItems,
  useSetBreadcrumbs,
} from '../components/web-only';

describe('web names', () => {
  it('are the RN components, with the RN names kept as aliases', () => {
    expect(names.AppTopBar).toBe(names.AppHeader);
    expect(names.AppTopBarWithFirebaseAuth).toBe(
      names.AppHeaderWithFirebaseAuth
    );
    expect(names.AppPageLayout).toBe(names.AppScreenLayout);
    expect(names.AppTextPage).toBe(names.AppTextScreen);
    expect(names.SudobilityApp).toBe(names.SudobilityAppRN);
    expect(firebase.SudobilityAppWithFirebaseAuth).toBe(
      firebase.SudobilityAppRNWithFirebaseAuth
    );
  });

  it('web-only blocks render nothing', async () => {
    const { container } = await render(
      <>
        <webOnly.AppBreadcrumbs items={[]} />
        <webOnly.AppSitemapPage />
        <webOnly.AppFooterForHomePage />
        <webOnly.AppTopBarWithWallet isConnected={false} />
      </>
    );
    expect(container.innerHTML).toBe('');
  });

  it('a page can declare its breadcrumbs, as on web', async () => {
    const setItems = vi.fn();
    function Page() {
      useSetBreadcrumbs([{ label: 'Home', href: '/' }]);
      return null;
    }
    await render(
      <BreadcrumbsContext.Provider value={{ items: [], setItems }}>
        <Page />
      </BreadcrumbsContext.Provider>
    );
    expect(setItems).toHaveBeenCalledWith([{ label: 'Home', href: '/' }]);

    let read: unknown;
    function Reader() {
      read = useBreadcrumbsItems();
      return null;
    }
    await render(<Reader />);
    expect(read).toEqual([]);
  });
});

describe('GlobalSettingsPage', () => {
  it('lists Appearance first, then the app sections, and tracks a selection', async () => {
    const onTrack = vi.fn();
    const { getByText, getByTestId } = await render(
      <GlobalSettingsPage
        theme='light'
        fontSize='medium'
        onThemeChange={() => {}}
        onFontSizeChange={() => {}}
        onTrack={onTrack}
        t={(key, fallback) =>
          key === 'title' ? 'Réglages' : (fallback ?? key)
        }
        additionalSections={[
          { id: 'account', label: 'Account', content: <p>account-panel</p> },
        ]}
      />
    );
    expect(getByText('Réglages')).toBeTruthy();
    const items = Array.from(getByTestId('layout').querySelectorAll('button'));
    expect(items.map(b => b.textContent)).toEqual(['Appearance', 'Account']);
    expect(getByText('appearance-panel')).toBeTruthy();
    expect(getByTestId('layout').getAttribute('data-view')).toBe('navigation');

    firePress(getByText('Account'));
    expect(getByText('account-panel')).toBeTruthy();
    expect(getByTestId('layout').getAttribute('data-view')).toBe('content');
    expect(onTrack).toHaveBeenCalledWith({
      eventType: 'settings_change',
      componentName: 'GlobalSettingsPage',
      label: 'section_selected',
      params: { section_id: 'account' },
    });
  });
});

describe('MasterDetailPage', () => {
  it('lets the panels scroll, not the page', async () => {
    let config: unknown;
    function Reader() {
      config = usePageConfig();
      return null;
    }
    const { getByTestId } = await render(
      <PageConfigProvider>
        <MasterDetailPage
          masterContent={<p>list</p>}
          detailContent={<p>d</p>}
        />
        <Reader />
      </PageConfigProvider>
    );
    expect(config).toMatchObject({
      maxWidth: 'full',
      contentPadding: 'none',
      scrollable: false,
    });
    expect(getByTestId('layout').getAttribute('data-master-width')).toBe('280');
  });
});
