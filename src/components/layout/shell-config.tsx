/**
 * The web's `topBar` / `footer` configuration for `AppShell` and
 * `AppPageLayout` (`TopBarConfig`, `FooterConfig` in
 * `@sudobility/building_blocks`): which bar or footer, with its props. Shared
 * code passes the same object on every platform; here it is drawn with this
 * package's blocks. The wallet top bar and the home-page footer are web-only,
 * so they draw nothing.
 */
import React, { type ReactNode } from 'react';
import {
  AppHeader,
  AppHeaderWithFirebaseAuth,
  type AppHeaderProps,
  type AppHeaderWithFirebaseAuthProps,
} from '../header/AppHeader';
import { AppFooter, type AppFooterProps } from '../footer/AppFooter';
import type {
  AppFooterForHomePageProps,
  AppTopBarWithWalletProps,
} from '../web-only';

/** The web's top bar layout variant; React Native has one look. */
type TopBarVariant = 'default' | 'app';

export type TopBarConfig =
  | ({ variant: 'base'; topBarVariant?: TopBarVariant } & AppHeaderProps)
  | ({
      variant: 'firebase';
      topBarVariant?: TopBarVariant;
    } & AppHeaderWithFirebaseAuthProps)
  | ({
      variant: 'wallet';
      topBarVariant?: TopBarVariant;
    } & AppTopBarWithWalletProps);

export type FooterConfig =
  | ({ variant: 'compact' } & AppFooterProps)
  | ({ variant: 'full' } & AppFooterForHomePageProps);

/** A config object (the web's form), not a node drawn by the app. */
const isConfig = (value: unknown): value is { variant: string } =>
  typeof value === 'object' &&
  value !== null &&
  !React.isValidElement(value) &&
  typeof (value as { variant?: unknown }).variant === 'string';

export function renderTopBar(config: TopBarConfig): ReactNode {
  if (config.variant === 'base') {
    const { variant: _v, topBarVariant: _t, ...props } = config;
    return <AppHeader {...props} />;
  }
  if (config.variant === 'firebase') {
    const { variant: _v, topBarVariant: _t, ...props } = config;
    return <AppHeaderWithFirebaseAuth {...props} />;
  }
  return null;
}

export function renderFooter(config: FooterConfig | ReactNode): ReactNode {
  if (!isConfig(config)) return config as ReactNode;
  const footer = config as FooterConfig;
  if (footer.variant === 'compact') {
    const { variant: _v, ...props } = footer;
    return <AppFooter {...props} />;
  }
  return null;
}
