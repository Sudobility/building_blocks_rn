/**
 * @fileoverview Following the host's theme: the scheme it resolved, the design
 * theme it configured, and no provider at all.
 *
 * The blocks themselves have no colours of their own: like the web's, they
 * draw with the theme's semantic NativeWind classes (`bg-background`,
 * `text-foreground`, …), which resolve against the variables the host applied
 * — its palette and its dark mode. So a block draws the same classes whatever
 * the scheme, and only semantic ones.
 */
import React from 'react';
import { Text } from 'react-native';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { configureTheme } from '@sudobility/design';
import { defaultTheme } from '@sudobility/design/themes';
import { renderHook, renderHookSync, render } from './test-utils';
import {
  ThemeProvider,
  useResolvedColorScheme,
  useTheme,
  useThemeColors,
} from '../theme/ThemeContext';
import { darkColors, getThemeColors, lightColors } from '../theme/colors';
import { EmptyState } from '../components/empty-state/EmptyState';
import { AppFooter } from '../components/footer/AppFooter';
import { AppearanceSettings } from '../components/settings/AppearanceSettings';
import { SettingsListScreen } from '../components/settings/SettingsListScreen';
import { LanguagePicker } from '../components/settings/LanguagePicker';
import { AuthActionView } from '../components/header/AuthAction';
import { AppHeader } from '../components/header/AppHeader';
import { RequireSignIn } from '../components/auth/RequireSignIn';
import { AppTextScreen } from '../components/pages/AppTextScreen';
import { AppScreenLayout } from '../components/layout/AppScreenLayout';
import { ErrorBoundary } from '../components/error/ErrorBoundary';
import { Theme } from '../types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { __setColorScheme } from 'react-native';

const wrapperWith =
  (props: Partial<React.ComponentProps<typeof ThemeProvider>>) =>
  ({ children }: { children: React.ReactNode }) => (
    <ThemeProvider {...props}>{children}</ThemeProvider>
  );

describe('ThemeProvider colorScheme (the scheme the host resolved)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    AsyncStorage.getItem.mockResolvedValue(null);
    __setColorScheme('light');
  });

  it('wins over the device', async () => {
    __setColorScheme('light');
    const { result } = await renderHook(() => useTheme(), {
      wrapper: wrapperWith({ colorScheme: 'dark' }),
    });
    expect(result.current.resolvedTheme).toBe('dark');
    expect(result.current.isDark).toBe(true);
    expect(result.current.colors).toBe(darkColors);
  });

  it("wins over this provider's own stored preference", async () => {
    AsyncStorage.getItem.mockResolvedValue(Theme.DARK);
    const { result } = await renderHook(() => useTheme(), {
      wrapper: wrapperWith({ colorScheme: 'light' }),
    });
    // The preference is still loaded and reported; it just does not decide.
    expect(result.current.theme).toBe(Theme.DARK);
    expect(result.current.resolvedTheme).toBe('light');
    expect(result.current.colors).toBe(lightColors);
  });

  it('follows the host when it changes its mind', async () => {
    const seen: string[] = [];
    const Probe = () => {
      seen.push(useTheme().resolvedTheme);
      return null;
    };
    const view = await render(
      <ThemeProvider colorScheme='light'>
        <Probe />
      </ThemeProvider>
    );
    await view.rerender(
      <ThemeProvider colorScheme='dark'>
        <Probe />
      </ThemeProvider>
    );
    expect(seen[0]).toBe('light');
    expect(seen[seen.length - 1]).toBe('dark');
  });

  it('does not hold the first render back for a preference that cannot matter', async () => {
    // A stored preference that never arrives.
    AsyncStorage.getItem.mockReturnValue(new Promise(() => {}));

    const waiting = await render(
      <ThemeProvider>
        <Text>app</Text>
      </ThemeProvider>
    );
    expect(waiting.queryByText('app')).toBeNull();

    const given = await render(
      <ThemeProvider colorScheme='dark'>
        <Text>app</Text>
      </ThemeProvider>
    );
    expect(given.getByText('app')).toBeTruthy();
  });
});

describe('with no ThemeProvider', () => {
  beforeEach(() => {
    __setColorScheme('light');
  });

  it("draws in the device's scheme instead of throwing", () => {
    const light = renderHookSync(() => ({
      colors: useThemeColors(),
      scheme: useResolvedColorScheme(),
    }));
    expect(light.result.current.colors).toBe(lightColors);
    expect(light.result.current.scheme).toBe('light');

    __setColorScheme('dark');
    const dark = renderHookSync(() => ({
      colors: useThemeColors(),
      scheme: useResolvedColorScheme(),
    }));
    expect(dark.result.current.colors).toBe(darkColors);
    expect(dark.result.current.scheme).toBe('dark');
  });
});

/** Every block, drawn with enough props that its coloured parts show. */
const blocks: Array<[string, () => React.ReactElement]> = [
  [
    'EmptyState',
    () => <EmptyState message='Nothing' buttonLabel='Add' onPress={() => {}} />,
  ],
  [
    'AppFooter',
    () => (
      <AppFooter
        version='1.0.0'
        companyName='Co'
        companyUrl='https://example.com'
        links={[{ label: 'Privacy', url: 'https://example.com/privacy' }]}
      />
    ),
  ],
  [
    'AppearanceSettings',
    () => (
      <AppearanceSettings
        theme={Theme.DARK}
        fontSize='medium'
        onThemeChange={() => {}}
        onFontSizeChange={() => {}}
      />
    ),
  ],
  [
    'SettingsListScreen',
    () => (
      <SettingsListScreen
        sections={[
          { id: 'a', label: 'A', description: 'about a' },
          { id: 'b', label: 'B' },
        ]}
        onSectionPress={() => {}}
      />
    ),
  ],
  [
    'LanguagePicker',
    () => <LanguagePicker label='Language' helperText='Pick one' />,
  ],
  [
    'AuthActionView (signed out)',
    () => <AuthActionView user={null} onSignOut={() => {}} />,
  ],
  [
    'AuthActionView (signed in)',
    () => <AuthActionView user={{ displayName: 'Ann' }} onSignOut={() => {}} />,
  ],
  [
    'AppHeader',
    () => (
      <AppHeader
        logo={{ appName: 'App' }}
        menuItems={[{ id: 'm', label: 'Menu', onPress: () => {} }]}
        onLanguageChange={() => {}}
      />
    ),
  ],
  [
    'RequireSignIn (notice)',
    () => (
      <RequireSignIn
        user={null}
        loading={false}
        openSignIn={() => {}}
        notice={{ title: 'Sign in', body: 'Needed', button: 'Go' }}
      >
        <Text>never</Text>
      </RequireSignIn>
    ),
  ],
  [
    'AppTextScreen',
    () => (
      <AppTextScreen
        lastUpdatedDate='today'
        text={
          {
            title: 'Privacy',
            lastUpdated: 'Updated {{date}}',
            sections: [
              {
                title: 'One',
                content: 'A <a href="https://x.y">link</a>',
                isHtml: true,
              },
              { title: 'Two', items: ['first', 'second'] },
            ],
            contact: {
              title: 'Contact',
              description: 'Write to us',
              info: {
                emailLabel: 'Email',
                email: 'a@b.c',
                websiteLabel: 'Web',
                websiteUrl: 'https://b.c',
              },
              gdprNotice: { title: 'GDPR', content: 'Rights' },
            },
          } as React.ComponentProps<typeof AppTextScreen>['text']
        }
      />
    ),
  ],
  [
    'AppScreenLayout',
    () => (
      <AppScreenLayout background='white'>
        <Text>content</Text>
      </AppScreenLayout>
    ),
  ],
];

/** The class list of every element a render drew, in document order. */
function classesOf(container: HTMLElement): string[] {
  return [...container.querySelectorAll('[class]')].map(
    element => element.getAttribute('class') ?? ''
  );
}

/** The theme's colour names: what a semantic colour class may name. */
const SEMANTIC =
  /^(?:background|foreground|border|input|ring|(?:primary|secondary|destructive|muted|accent|popover|card|well|success|warning|info)(?:-foreground)?)(?:\/\d+)?$/;

/** A colour class (`text-foreground`, `bg-info/10`), not a size or a weight. */
const COLOR_CLASS = /^(?:[a-z]+:)*(?:text|bg|border(?:-[trblxyse])?)-(.+)$/;
const NOT_A_COLOR =
  /^(?:xs|sm|base|lg|xl|\d?xl|\[\d+px\]|center|left|right|\d+|0\.5|px|t|b|l|r|x|y|s|e)$/;

describe('the blocks follow the host theme through NativeWind', () => {
  afterEach(() => {
    __setColorScheme('light');
  });

  it.each(blocks)(
    "%s draws only the theme's semantic colour classes",
    async (_name, draw) => {
      const { container, unmount } = await render(draw());
      const colourClasses = classesOf(container)
        .flatMap(list => list.split(/\s+/))
        .map(token => COLOR_CLASS.exec(token)?.[1])
        .filter(
          (name): name is string =>
            name !== undefined && !NOT_A_COLOR.test(name)
        );
      expect(colourClasses.length).toBeGreaterThan(0);
      expect(colourClasses.filter(name => !SEMANTIC.test(name))).toEqual([]);
      unmount();
    }
  );

  it.each(blocks)(
    '%s draws the same in light and dark, with no ThemeProvider or under one',
    async (_name, draw) => {
      __setColorScheme('light');
      const light = await render(draw());
      const lightClasses = classesOf(light.container);
      light.unmount();

      __setColorScheme('dark');
      const dark = await render(draw());
      const darkClasses = classesOf(dark.container);
      dark.unmount();

      const provided = await render(
        <ThemeProvider colorScheme='dark'>{draw()}</ThemeProvider>
      );
      const providedClasses = classesOf(provided.container);
      provided.unmount();

      // Dark mode is the host's variables, not a second set of classes.
      expect(lightClasses.length).toBeGreaterThan(0);
      expect(darkClasses).toEqual(lightClasses);
      expect(providedClasses).toEqual(lightClasses);
      expect(lightClasses.join(' ')).not.toMatch(/\bdark:/);
    }
  );

  it('ErrorBoundary draws its fallback with the theme too', async () => {
    const Throw = () => {
      throw new Error('boom');
    };
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { container, unmount } = await render(
      <ErrorBoundary>
        <Throw />
      </ErrorBoundary>
    );
    spy.mockRestore();
    const classes = classesOf(container).join(' ');
    expect(classes).toContain('bg-background');
    expect(classes).toContain('bg-primary');
    expect(classes).toContain('text-primary-foreground');
    unmount();
  });
});

describe("getThemeColors (the host's active design theme)", () => {
  afterEach(() => {
    configureTheme(defaultTheme);
  });

  it('is the default theme when that is what is active', () => {
    configureTheme(defaultTheme);
    expect(getThemeColors('light')).toBe(lightColors);
    expect(getThemeColors('dark')).toBe(darkColors);
  });

  it("draws the host's primary, not the default theme's", () => {
    const hostTheme = {
      ...defaultTheme,
      name: 'host',
      light: {
        ...defaultTheme.light,
        primary: '0 100% 50%',
        primaryForeground: '0 0% 100%',
      },
      dark: { ...defaultTheme.dark, primary: '120 100% 25%' },
    };
    configureTheme(hostTheme);

    const light = getThemeColors('light');
    expect(light.primary).toBe('#ff0000');
    expect(light.primaryForeground).toBe('#ffffff');
    expect(getThemeColors('dark').primary).toBe('#008000');
    // What the host did not change is unchanged.
    expect(light.background).toBe(lightColors.background);
    // The same object each time, so it can be a memo dependency.
    expect(getThemeColors('light')).toBe(light);
  });

  it('reaches components through the provider and through no provider', async () => {
    configureTheme({
      ...defaultTheme,
      name: 'host',
      light: { ...defaultTheme.light, primary: '0 100% 50%' },
    });
    __setColorScheme('light');

    expect(renderHookSync(() => useThemeColors()).result.current.primary).toBe(
      '#ff0000'
    );

    AsyncStorage.getItem.mockResolvedValue(null);
    const { result } = await renderHook(() => useTheme(), {
      wrapper: wrapperWith({}),
    });
    expect(result.current.colors.primary).toBe('#ff0000');
  });
});
