/**
 * @fileoverview Settings menu list screen for React Native.
 *
 * Renders a scrollable settings menu with rows containing an icon,
 * label, optional description, and a chevron indicator. Accepts an
 * array of `SettingsSectionConfig` sections with an `onSectionPress(sectionId)`
 * callback. Analytics tracking is supported via the `onTrack` prop.
 */
import React from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import type {
  SettingsSectionConfig,
  AnalyticsTrackingParams,
} from '../../types';
import { useIconColor } from '@sudobility/components-rn';
import { useRTLTextStyle } from '../../hooks/useRTL';

export interface SettingsListScreenProps {
  /** Settings sections to display */
  sections: SettingsSectionConfig[];
  /** Called when a section is pressed */
  onSectionPress: (sectionId: string) => void;
  /** Title displayed at the top */
  title?: string;
  /** Custom style */
  style?: StyleProp<ViewStyle>;
  /** Analytics tracking */
  onTrack?: (params: AnalyticsTrackingParams) => void;
}

export function SettingsListScreen({
  sections,
  onSectionPress,
  title = 'Settings',
  style,
  onTrack,
}: SettingsListScreenProps) {
  const iconColor = useIconColor('primary');
  const rtlText = useRTLTextStyle();

  const handlePress = (section: SettingsSectionConfig) => {
    onTrack?.({
      eventType: 'navigation',
      componentName: 'SettingsListScreen',
      label: 'settings_section_tapped',
      params: { section_id: section.id },
    });
    onSectionPress(section.id);
  };

  return (
    <ScrollView
      className='flex-1 bg-background'
      style={style}
      contentContainerClassName='p-4'
    >
      <Text
        className='text-3xl font-bold text-foreground mb-5'
        style={rtlText}
        accessibilityRole='header'
      >
        {title}
      </Text>

      <View
        className='bg-card rounded-xl overflow-hidden'
        accessibilityRole='list'
      >
        {sections.map((section, index) => {
          const IconComponent = section.icon;
          return (
            <Pressable
              key={section.id}
              className={`flex-row items-center p-4 min-h-14${index < sections.length - 1 ? ' border-b border-border' : ''}`}
              onPress={() => handlePress(section)}
              accessibilityRole='button'
              accessibilityLabel={`${section.label}${section.description ? `, ${section.description}` : ''}`}
              accessibilityHint={`Opens ${section.label} settings`}
            >
              {IconComponent && (
                <View className='w-8 h-8 rounded-lg bg-muted items-center justify-center me-3'>
                  <IconComponent size={20} color={iconColor} />
                </View>
              )}
              <View className='flex-1 items-start'>
                <Text
                  className='text-base font-medium text-foreground'
                  style={rtlText}
                >
                  {section.label}
                </Text>
                {section.description && (
                  <Text
                    className='text-sm text-muted-foreground mt-0.5'
                    style={rtlText}
                  >
                    {section.description}
                  </Text>
                )}
              </View>
              <Text className='text-2xl text-muted-foreground ms-2'>
                {'\u203A'}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}
