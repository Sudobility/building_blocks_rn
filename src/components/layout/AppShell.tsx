/**
 * @fileoverview AppShell for React Native — the one screen shell (mirror of the
 * web building_blocks `AppShell`).
 *
 * Composes `AppScreenLayout` (SafeArea + header/footer slots + scroll) and owns
 * the `PageConfigContext`, so a screen deep in the tree can override the
 * shell-level layout (scroll / width / padding / background) via
 * `useSetPageConfig` without the shell knowing about it.
 *
 * The web shell takes `topBar`/`footer` configuration objects and picks the
 * component; here the header and footer are passed as elements (an
 * `AppHeader`, an `AppFooter`), since a native screen's chrome is as often the
 * navigator's. There are no breadcrumbs: a stack's back button is the trail.
 */
import React, { useMemo, useState } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { AppScreenLayout } from './AppScreenLayout';
import type { FooterConfig, TopBarConfig } from './shell-config';
import { PageConfigContext, type PageConfig } from './PageConfig';

export interface AppShellProps {
  children: React.ReactNode;
  /** The top bar, as the web configures it; wins over `header`. */
  topBar?: TopBarConfig;
  /** A ready-made header node (RN's earlier form). */
  header?: React.ReactNode;
  /** The footer: the web's config or a ready-made node. */
  footer?: FooterConfig | React.ReactNode;
  /** The web's breadcrumbs: a stack's back button is the trail; ignored. */
  breadcrumbs?: unknown;
  /** The web's breadcrumb link component; ignored. */
  breadcrumbLinkComponent?: unknown;
  /**
   * Screen-level page defaults. A screen overrides these at runtime via
   * `useSetPageConfig`; the override is merged in last.
   */
  pageDefaults?: PageConfig;
  /** @deprecated Use `pageDefaults` — the web's name for the same thing. */
  defaults?: PageConfig;
  /** Custom container style, forwarded to `AppScreenLayout`. */
  style?: StyleProp<ViewStyle>;
  /** Custom content style, forwarded to `AppScreenLayout`. */
  contentStyle?: StyleProp<ViewStyle>;
}

export function AppShell({
  children,
  topBar,
  header,
  footer,
  pageDefaults,
  defaults,
  style,
  contentStyle,
}: AppShellProps) {
  const [pageConfig, setPageConfig] = useState<PageConfig>({});
  const ctx = useMemo(() => ({ pageConfig, setPageConfig }), [pageConfig]);
  const merged = { ...defaults, ...pageDefaults, ...pageConfig };

  return (
    <PageConfigContext.Provider value={ctx}>
      <AppScreenLayout
        topBar={topBar}
        header={header}
        footer={footer}
        scrollable={merged.scrollable}
        maxWidth={merged.maxWidth}
        contentPadding={merged.contentPadding}
        background={merged.background}
        style={style}
        contentStyle={contentStyle}
      >
        {children}
      </AppScreenLayout>
    </PageConfigContext.Provider>
  );
}

export default AppShell;
