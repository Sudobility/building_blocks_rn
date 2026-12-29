/**
 * @fileoverview Screen layout wrapper component for React Native — the
 * counterpart of `AppPageLayout` in `@sudobility/building_blocks`.
 *
 * Provides a SafeAreaView (top, left, right edges) with optional header/footer
 * slots, scrollable (default) or fixed content mode, and the web's page
 * options: the content's max width, its padding, and the background variant.
 */
import {
  renderFooter,
  renderTopBar,
  type FooterConfig,
  type TopBarConfig,
} from './shell-config';
import type { PageConfig } from './PageConfig';
import React from 'react';
import { View, ScrollView } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { BackgroundVariant, ContentPadding, MaxWidth } from '../../types';

export interface AppScreenLayoutProps {
  children: React.ReactNode;
  /**
   * The top bar, as the web configures it (`{ variant: 'base' | 'firebase' |
   * 'wallet', ...props }`), drawn above the content. Wins over `header`.
   */
  topBar?: TopBarConfig;
  /** A ready-made header node, drawn above the content (RN's earlier form). */
  header?: React.ReactNode;
  /**
   * The footer: the web's config (`{ variant: 'compact' | 'full', ...props }`)
   * or a ready-made node, drawn below the content.
   */
  footer?: FooterConfig | React.ReactNode;
  /** The web's breadcrumbs: a stack's back button is the trail; ignored. */
  breadcrumbs?: unknown;
  /** Page settings (the web's `page`); the props below win over it. */
  page?: PageConfig;
  /** Whether to wrap content in a ScrollView (default: true) */
  scrollable?: boolean;
  /**
   * Max width for the content area (default: '5xl' — 1024). Narrower windows
   * are unaffected; on a tablet or desktop the content is capped at a readable
   * line length and centred. Pass 'full' to remove the cap.
   */
  maxWidth?: MaxWidth;
  /** Content padding (default: 'md') */
  contentPadding?: ContentPadding;
  /**
   * Background variant. 'gradient' is drawn as 'default': React Native has no
   * gradient without a native dependency this package does not take.
   */
  background?: BackgroundVariant;
  /** Custom container style */
  style?: StyleProp<ViewStyle>;
  /** Custom content style */
  contentStyle?: StyleProp<ViewStyle>;
}

/** The web's `max-w-*` classes. */
const maxWidthClasses: Record<MaxWidth, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
  '4xl': 'max-w-4xl',
  '5xl': 'max-w-5xl',
  '7xl': 'max-w-7xl',
  full: 'max-w-full',
};

/**
 * The web's content padding, without its `sm:px-6` (a window breakpoint, not
 * a phone's): 16 at the sides for every size but 'none', and 24 / 32 / 48
 * above and below.
 */
const paddingClasses: Record<ContentPadding, string> = {
  none: '',
  sm: 'px-4 py-6',
  md: 'px-4 py-8',
  lg: 'px-4 py-12',
};

export function AppScreenLayout({
  children,
  topBar,
  header,
  footer,
  page,
  scrollable = page?.scrollable ?? true,
  maxWidth = page?.maxWidth ?? '5xl',
  contentPadding = page?.contentPadding ?? 'md',
  background = page?.background ?? 'default',
  style,
  contentStyle,
}: AppScreenLayoutProps) {
  const headerNode = topBar ? renderTopBar(topBar) : header;
  const footerNode = renderFooter(footer);
  // 'default' is the screen background, 'white' the card surface.
  const backgroundClass = background === 'white' ? 'bg-card' : 'bg-background';

  // Centred (`self-center`, the web's `mx-auto`), so a capped width sits in
  // the middle of a wide window.
  const content = (
    <View
      className={[
        'w-full self-center',
        maxWidthClasses[maxWidth],
        paddingClasses[contentPadding],
        scrollable ? '' : 'flex-1',
      ]
        .filter(Boolean)
        .join(' ')}
      style={contentStyle}
    >
      {children}
    </View>
  );

  return (
    <SafeAreaView
      className={`flex-1 ${backgroundClass}`}
      style={style}
      edges={['top', 'left', 'right']}
    >
      {headerNode}
      {scrollable ? (
        <ScrollView
          className='flex-1'
          contentContainerClassName='grow'
          keyboardShouldPersistTaps='handled'
        >
          {content}
        </ScrollView>
      ) : (
        <View className='flex-1'>{content}</View>
      )}
      {footerNode}
    </SafeAreaView>
  );
}
