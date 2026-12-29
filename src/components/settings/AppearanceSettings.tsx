/**
 * @fileoverview Appearance settings for React Native — the counterpart of
 * `AppearanceSettings` in `@sudobility/building_blocks`.
 *
 * The web's sections in the web's order and wording: the heading and its
 * description, the theme setting and the font size setting (each a label, the
 * choices, and a line of help), and the "About Settings" information box. The
 * choices are a segmented control where the web has a dropdown; the
 * translation keys are the web's (`AppearanceSettingsTranslations`), so one set
 * of translations serves both.
 */
import React from 'react';
import { View, Text, Pressable } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { Theme, FontSize } from '../../types';

/**
 * Translation keys used by AppearanceSettings — the web's, key for key.
 * Provide a translation function to customize labels.
 */
export interface AppearanceSettingsTranslations {
  heading: string;
  description: string;
  themeLabel: string;
  /** Unused here: a segmented control has no placeholder. Kept for parity. */
  themeSelectPlaceholder: string;
  themeLight: string;
  themeDark: string;
  themeSystem: string;
  themeDescription: string;
  fontSizeLabel: string;
  /** Unused here: a segmented control has no placeholder. Kept for parity. */
  fontSizeSelectPlaceholder: string;
  fontSizeSmall: string;
  fontSizeMedium: string;
  fontSizeLarge: string;
  fontSizeDescription: string;
  infoHeading: string;
  infoDescription: string;
}

const defaultTranslations: AppearanceSettingsTranslations = {
  heading: 'Appearance',
  description: 'Customize the look and feel of the application.',
  themeLabel: 'Theme',
  themeSelectPlaceholder: 'Select theme',
  themeLight: 'Light',
  themeDark: 'Dark',
  themeSystem: 'System',
  themeDescription: 'Choose your preferred color theme.',
  fontSizeLabel: 'Font Size',
  fontSizeSelectPlaceholder: 'Select font size',
  fontSizeSmall: 'Small',
  fontSizeMedium: 'Medium',
  fontSizeLarge: 'Large',
  fontSizeDescription: 'Adjust the text size for better readability.',
  infoHeading: 'About Settings',
  infoDescription:
    'Your appearance preferences are saved locally and will be applied automatically on your next visit.',
};

export interface AppearanceSettingsProps {
  /** Current theme value */
  theme: Theme | string;
  /** Current font size value */
  fontSize: FontSize | string;
  /** Callback when theme changes */
  onThemeChange: (theme: Theme) => void;
  /** Callback when font size changes */
  onFontSizeChange: (fontSize: FontSize) => void;
  /**
   * Optional translation function. Called with a key from
   * `AppearanceSettingsTranslations` and its English fallback, as on the web.
   */
  t?: (key: string, fallback?: string) => string;
  /** Optional style for the container */
  style?: StyleProp<ViewStyle>;
  /** Whether to show the information box at the bottom (default: true) */
  showInfoBox?: boolean;
}

type TranslationKey = keyof AppearanceSettingsTranslations;

const THEME_OPTIONS: Array<{ value: Theme; labelKey: TranslationKey }> = [
  { value: Theme.LIGHT, labelKey: 'themeLight' },
  { value: Theme.DARK, labelKey: 'themeDark' },
  { value: Theme.SYSTEM, labelKey: 'themeSystem' },
];

const FONT_SIZE_OPTIONS: Array<{ value: FontSize; labelKey: TranslationKey }> =
  [
    { value: FontSize.SMALL, labelKey: 'fontSizeSmall' },
    { value: FontSize.MEDIUM, labelKey: 'fontSizeMedium' },
    { value: FontSize.LARGE, labelKey: 'fontSizeLarge' },
  ];

/**
 * AppearanceSettings - theme and font size settings.
 *
 * @example
 * ```tsx
 * <AppearanceSettings
 *   theme={theme}
 *   fontSize={fontSize}
 *   onThemeChange={setTheme}
 *   onFontSizeChange={setFontSize}
 *   t={(key, fallback) => t(`appearance.${key}`, fallback)}
 * />
 * ```
 */
export function AppearanceSettings({
  theme,
  fontSize,
  onThemeChange,
  onFontSizeChange,
  t,
  style,
  showInfoBox = true,
}: AppearanceSettingsProps) {
  // Helper to get translated string with fallback
  const getText = (key: TranslationKey): string => {
    const fallback = defaultTranslations[key];
    return t ? (t(key, fallback) ?? fallback) : fallback;
  };

  const segmented = <V extends string>(
    label: string,
    options: Array<{ value: V; labelKey: TranslationKey }>,
    selected: string,
    onChange: (value: V) => void
  ) => (
    <View
      className='flex-row bg-muted rounded-lg p-1'
      accessibilityRole='radiogroup'
      accessibilityLabel={label}
    >
      {options.map(option => {
        const isSelected = selected === option.value;
        const optionLabel = getText(option.labelKey);
        return (
          <Pressable
            key={option.value}
            className={`flex-1 py-2.5 rounded-md items-center justify-center min-h-[44px]${isSelected ? ' bg-card' : ''}`}
            style={isSelected ? SEGMENT_SHADOW : undefined}
            onPress={() => onChange(option.value)}
            accessibilityRole='radio'
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={optionLabel}
          >
            <Text
              className={
                isSelected
                  ? 'text-sm font-semibold text-foreground'
                  : 'text-sm font-medium text-muted-foreground'
              }
            >
              {optionLabel}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );

  return (
    <View className='p-4 gap-6' style={style}>
      <View>
        <Text
          className='text-xl font-semibold text-foreground mb-2'
          accessibilityRole='header'
        >
          {getText('heading')}
        </Text>
        <Text className='text-sm text-muted-foreground'>
          {getText('description')}
        </Text>
      </View>

      {/* Theme Setting */}
      <View className='gap-2'>
        <Text className='text-sm font-medium text-foreground'>
          {getText('themeLabel')}
        </Text>
        {segmented(getText('themeLabel'), THEME_OPTIONS, theme, onThemeChange)}
        <Text className='text-xs text-muted-foreground'>
          {getText('themeDescription')}
        </Text>
      </View>

      {/* Font Size Setting */}
      <View className='gap-2'>
        <Text className='text-sm font-medium text-foreground'>
          {getText('fontSizeLabel')}
        </Text>
        {segmented(
          getText('fontSizeLabel'),
          FONT_SIZE_OPTIONS,
          fontSize,
          onFontSizeChange
        )}
        <Text className='text-xs text-muted-foreground'>
          {getText('fontSizeDescription')}
        </Text>
      </View>

      {/* Information Box */}
      {showInfoBox && (
        <View className='p-4 rounded-lg border border-info/30 bg-info/10'>
          <Text className='text-sm font-medium text-info mb-2'>
            {getText('infoHeading')}
          </Text>
          <Text className='text-sm text-info'>
            {getText('infoDescription')}
          </Text>
        </View>
      )}
    </View>
  );
}

/**
 * The lift of the selected segment: a style, since a theme shadow class is a
 * CSS `box-shadow` variable React Native cannot draw, and Android needs
 * `elevation`.
 */
const SEGMENT_SHADOW = {
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.1,
  shadowRadius: 2,
  elevation: 2,
} as const;
