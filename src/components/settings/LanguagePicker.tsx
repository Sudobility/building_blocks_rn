/**
 * @fileoverview Language selector for React Native — the counterpart of
 * `LanguageSelector` in `@sudobility/building_blocks`.
 *
 * Same props and rules as the web: the languages are listed alphabetically by
 * name, the current one falls back to the first when its code is unknown,
 * choosing the language already in use changes nothing, and there are two
 * variants — `compact` (flag, name and chevron, for a header) and `full` (a
 * labelled field with a line of help, for a settings screen). The list opens
 * in a modal where the web drops a menu down.
 *
 * `LanguagePicker` is this package's earlier name for the full variant; it is
 * kept, and shows a label or help only when given one.
 *
 * @platform ios - Uses `presentationStyle="pageSheet"` for the modal, which
 *   presents as a card that can be swiped to dismiss (iOS 13+).
 * @platform android - Uses the default modal presentation (full-screen overlay).
 *   The `presentationStyle` prop is ignored on Android.
 */
import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  Modal,
  FlatList,
  SafeAreaView,
} from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { useRTLTextStyle } from '../../hooks/useRTL';
import type { LanguageConfig } from '../../constants/languages';
import { DEFAULT_LANGUAGES } from '../../constants/languages';

export interface LanguageSelectorProps {
  /** Available languages (defaults to the built-in languages) */
  languages?: LanguageConfig[];
  /** Current language code */
  currentLanguage?: string;
  /** Language change handler */
  onLanguageChange?: (languageCode: string) => void;
  /** Variant: 'compact' for a header, 'full' for settings (default: 'compact') */
  variant?: 'compact' | 'full';
  /** Label text for full variant (default: 'Language') */
  label?: string;
  /** Helper text for full variant (default: 'Select your preferred language') */
  helperText?: string;
  /** Title of the list of languages (default: the label, or 'Select language') */
  modalTitle?: string;
  /** Label of the button that closes the list (default: 'Done') */
  doneLabel?: string;
  /** Custom style */
  style?: StyleProp<ViewStyle>;
}

/**
 * Props for `LanguagePicker` — `LanguageSelector`'s, without the variant.
 */
export type LanguagePickerProps = Omit<LanguageSelectorProps, 'variant'>;

function LanguageSelectorView({
  languages = DEFAULT_LANGUAGES,
  currentLanguage = 'en',
  onLanguageChange,
  variant,
  label,
  helperText,
  modalTitle,
  doneLabel = 'Done',
  style,
}: LanguageSelectorProps & { variant: 'compact' | 'full' }) {
  const rtlText = useRTLTextStyle();
  const [modalVisible, setModalVisible] = useState(false);

  // Sort languages alphabetically by name
  const sortedLanguages = useMemo(
    () => [...languages].sort((a, b) => a.name.localeCompare(b.name)),
    [languages]
  );

  const currentLang = useMemo(
    () => languages.find(lang => lang.code === currentLanguage) || languages[0],
    [languages, currentLanguage]
  );

  const handleSelect = (code: string) => {
    if (code !== currentLanguage) {
      onLanguageChange?.(code);
    }
    setModalVisible(false);
  };

  const compact = variant === 'compact';
  const title = modalTitle ?? label ?? 'Select language';

  return (
    <View style={style}>
      {!compact && label ? (
        <Text
          className='text-sm font-medium text-muted-foreground mb-2'
          style={rtlText}
        >
          {label}
        </Text>
      ) : null}

      <Pressable
        className={
          compact
            ? 'flex-row items-center self-start gap-2 px-3 py-2 rounded-lg min-h-[44px]'
            : 'flex-row items-center justify-between px-3 py-3 bg-card rounded-lg border border-border min-h-[44px]'
        }
        onPress={() => setModalVisible(true)}
        accessibilityRole='button'
        accessibilityLabel={`${label ?? 'Select language'}: ${currentLang?.name ?? currentLanguage}`}
      >
        <Text className='text-base text-foreground' style={rtlText}>
          {currentLang
            ? `${currentLang.flag} ${currentLang.name}`
            : currentLanguage}
        </Text>
        <Text className='text-xs text-muted-foreground'>{'\u25BC'}</Text>
      </Pressable>

      {!compact && helperText ? (
        <Text className='text-xs text-muted-foreground mt-2' style={rtlText}>
          {helperText}
        </Text>
      ) : null}

      <Modal
        visible={modalVisible}
        animationType='slide'
        presentationStyle='pageSheet'
        onRequestClose={() => setModalVisible(false)}
      >
        <View className='flex-1 bg-background'>
          {/* React Native's own SafeAreaView takes no className: the fill is
              on the View around it. */}
          <SafeAreaView style={FILL}>
            <View className='flex-row items-center justify-between px-4 py-3 border-b border-border'>
              <Text
                className='text-lg font-semibold text-foreground'
                style={rtlText}
                accessibilityRole='header'
              >
                {title}
              </Text>
              <Pressable
                onPress={() => setModalVisible(false)}
                accessibilityRole='button'
                accessibilityLabel={doneLabel}
              >
                <Text className='text-base font-semibold text-primary'>
                  {doneLabel}
                </Text>
              </Pressable>
            </View>

            <FlatList
              data={sortedLanguages}
              keyExtractor={item => item.code}
              accessibilityLabel='Languages'
              renderItem={({ item }) => (
                <Pressable
                  className={`flex-row items-center px-4 py-3.5 min-h-12${item.code === currentLanguage ? ' bg-muted' : ''}`}
                  onPress={() => handleSelect(item.code)}
                  accessibilityRole='radio'
                  accessibilityState={{
                    selected: item.code === currentLanguage,
                  }}
                  accessibilityLabel={item.name}
                >
                  <Text className='text-xl me-3'>{item.flag}</Text>
                  <Text
                    className='flex-1 text-base text-foreground'
                    style={rtlText}
                  >
                    {item.name}
                  </Text>
                  {item.code === currentLanguage && (
                    <Text className='text-lg font-semibold text-primary'>
                      {'\u2713'}
                    </Text>
                  )}
                </Pressable>
              )}
              ItemSeparatorComponent={() => (
                <View className='h-px bg-border ms-12' />
              )}
            />
          </SafeAreaView>
        </View>
      </Modal>
    </View>
  );
}

/**
 * LanguageSelector - switch languages from a list.
 *
 * @example
 * ```tsx
 * // Compact variant for a header
 * <LanguageSelector
 *   currentLanguage="en"
 *   onLanguageChange={code => i18n.changeLanguage(code)}
 * />
 *
 * // Full variant for settings screens
 * <LanguageSelector
 *   currentLanguage="en"
 *   onLanguageChange={code => i18n.changeLanguage(code)}
 *   variant="full"
 *   label="Language"
 *   helperText="Select your preferred language"
 * />
 * ```
 */
export function LanguageSelector({
  variant = 'compact',
  label = 'Language',
  helperText = 'Select your preferred language',
  ...props
}: LanguageSelectorProps) {
  return (
    <LanguageSelectorView
      {...props}
      variant={variant}
      label={label}
      helperText={helperText}
    />
  );
}

/**
 * The full variant under this package's earlier name. Unlike
 * `LanguageSelector` it has no default label or help: it shows them only when
 * given, as it always has.
 */
export function LanguagePicker(props: LanguagePickerProps) {
  return <LanguageSelectorView {...props} variant='full' />;
}

const FILL = { flex: 1 } as const;
