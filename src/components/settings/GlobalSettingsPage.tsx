/**
 * The settings page: a master list of sections with Appearance first, and the
 * selected section beside it (tablet, desktop) or drilled into (phone). The
 * counterpart of the web `GlobalSettingsPage` (plan `ui.md`, decision 11),
 * with its props, translation keys and analytics events.
 *
 * Differences that are the platform's: no built-in Appearance icon (this
 * package ships no icon set; the web draws a paint brush), and a section's
 * `icon` may also be an icon component taking `size`/`color` or an element,
 * as React Native icon sets are.
 */
/* global __DEV__ */
import React, { useCallback, useMemo, useState, type ReactNode } from 'react';
import { View } from 'react-native';
import {
  MasterDetailLayout,
  MasterListItem,
  renderIcon,
  useIconColor,
  type IconLike,
} from '@sudobility/components-rn';
import { AppearanceSettings } from './AppearanceSettings';
import type { AnalyticsTrackingParams, FontSize, Theme } from '../../types';

/** A section of the settings page. */
export interface GlobalSettingsSectionConfig {
  /** Unique identifier for the section */
  id: string;
  /** The section's icon: a component (web or React Native style) or an element. */
  icon?: IconLike | React.ComponentType<{ size?: number; color?: string }>;
  /** Display label */
  label: string;
  /** Short description shown below the label */
  description?: string;
  /** The content to render when this section is selected */
  content: ReactNode;
}

/** Translation keys used by GlobalSettingsPage (as on web). */
export interface GlobalSettingsPageTranslations {
  title: string;
  backButton: string;
  appearanceLabel: string;
  appearanceDescription: string;
}

const defaultTranslations: GlobalSettingsPageTranslations = {
  title: 'Settings',
  backButton: 'Back',
  appearanceLabel: 'Appearance',
  appearanceDescription: 'Theme and font size settings',
};

export interface GlobalSettingsPageProps {
  /** Current theme value */
  theme: Theme | string;
  /** Current font size value */
  fontSize: FontSize | string;
  /** Callback when theme changes */
  onThemeChange: (theme: Theme) => void;
  /** Callback when font size changes */
  onFontSizeChange: (fontSize: FontSize) => void;
  /** Additional settings sections to display after Appearance. */
  additionalSections?: GlobalSettingsSectionConfig[];
  /** Optional translation function; falls back to English. */
  t?: (key: string, fallback?: string) => string;
  /** Translation function for AppearanceSettings. */
  appearanceT?: (key: string, fallback?: string) => string;
  /** Max width for the detail panel (0: no cap). */
  detailMaxWidth?: number;
  /** Inset the detail panel. Default: false. */
  detailPadding?: boolean;
  /** Optional className for the container */
  className?: string;
  /** Whether to show the info box in appearance settings */
  showAppearanceInfoBox?: boolean;
  /** Optional analytics tracking callback */
  onTrack?: (params: AnalyticsTrackingParams) => void;
}

export function GlobalSettingsPage({
  theme,
  fontSize,
  onThemeChange,
  onFontSizeChange,
  additionalSections = [],
  t,
  appearanceT,
  showAppearanceInfoBox = true,
  detailMaxWidth,
  detailPadding = false,
  className,
  onTrack,
}: GlobalSettingsPageProps) {
  if (typeof __DEV__ !== 'undefined' && __DEV__) {
    const ids = additionalSections.map(s => s.id);
    const duplicateIds = ids.filter((id, i) => ids.indexOf(id) !== i);
    if (duplicateIds.length > 0) {
      console.warn(
        `[GlobalSettingsPage] Duplicate section IDs found: ${duplicateIds.join(', ')}. ` +
          'Each section must have a unique id.'
      );
    }
    if (ids.includes('appearance')) {
      console.warn(
        '[GlobalSettingsPage] additionalSections contains a section with id "appearance" which conflicts with the built-in Appearance section. ' +
          'Use a different id to avoid unexpected behavior.'
      );
    }
  }
  const [selectedSection, setSelectedSection] = useState('appearance');
  const [mobileView, setMobileView] = useState<'navigation' | 'content'>(
    'navigation'
  );
  const iconColor = useIconColor('mutedForeground');

  const track = useCallback(
    (label: string, params?: Record<string, unknown>) => {
      onTrack?.({
        eventType: 'settings_change',
        componentName: 'GlobalSettingsPage',
        label,
        params,
      });
    },
    [onTrack]
  );

  const handleThemeChange = useCallback(
    (newTheme: Theme) => {
      track('theme_changed', { theme: newTheme });
      onThemeChange(newTheme);
    },
    [track, onThemeChange]
  );

  const handleFontSizeChange = useCallback(
    (newFontSize: FontSize) => {
      track('font_size_changed', { font_size: newFontSize });
      onFontSizeChange(newFontSize);
    },
    [track, onFontSizeChange]
  );

  const getText = useCallback(
    (key: keyof GlobalSettingsPageTranslations): string => {
      const fallback = defaultTranslations[key];
      return t ? t(key, fallback) : fallback;
    },
    [t]
  );

  const allSections: GlobalSettingsSectionConfig[] = useMemo(
    () => [
      {
        id: 'appearance',
        label: getText('appearanceLabel'),
        description: getText('appearanceDescription'),
        content: (
          <AppearanceSettings
            theme={theme}
            fontSize={fontSize}
            onThemeChange={handleThemeChange}
            onFontSizeChange={handleFontSizeChange}
            t={appearanceT}
            showInfoBox={showAppearanceInfoBox}
          />
        ),
      },
      ...additionalSections,
    ],
    [
      additionalSections,
      getText,
      theme,
      fontSize,
      handleThemeChange,
      handleFontSizeChange,
      appearanceT,
      showAppearanceInfoBox,
    ]
  );

  const currentSection =
    allSections.find(s => s.id === selectedSection) || allSections[0];

  const handleSectionSelect = (sectionId: string) => {
    track('section_selected', { section_id: sectionId });
    setSelectedSection(sectionId);
    setMobileView('content');
  };

  const handleBackToNavigation = () => {
    track('back_to_navigation');
    setMobileView('navigation');
  };

  const navigationList = (
    <View>
      {allSections.map(section => (
        <MasterListItem
          key={section.id}
          isSelected={selectedSection === section.id}
          onPress={() => handleSectionSelect(section.id)}
          icon={
            section.icon
              ? renderIcon(section.icon as IconLike, {
                  className: 'h-5 w-5',
                  color: iconColor,
                  size: 20,
                })
              : undefined
          }
          label={section.label}
          description={section.description}
        />
      ))}
    </View>
  );

  return (
    <View className={className ? `flex-1 ${className}` : 'flex-1'}>
      <MasterDetailLayout
        masterTitle={getText('title')}
        backButtonText={getText('backButton')}
        masterContent={navigationList}
        detailContent={
          detailPadding ? (
            <View className='p-4'>{currentSection.content}</View>
          ) : (
            currentSection.content
          )
        }
        detailTitle={currentSection.label}
        mobileView={mobileView}
        onBackToNavigation={handleBackToNavigation}
        detailMaxWidth={detailMaxWidth}
      />
    </View>
  );
}

export default GlobalSettingsPage;
