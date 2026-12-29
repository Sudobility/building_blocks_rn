/**
 * @fileoverview Empty state component for React Native — the counterpart of
 * `EmptyState` in `@sudobility/building_blocks`.
 *
 * A centered, muted message above a primary action button. Use it when a list
 * or screen has no content to display. Unlike the web's, the button is
 * optional: omit `buttonLabel`/`onPress` for a message-only placeholder.
 */
import React from 'react';
import { View, Text, Pressable } from 'react-native';

export interface EmptyStateProps {
  /** Descriptive message shown above the action button */
  message: string;
  /** Label for the primary action button. Omit to render no button. */
  buttonLabel?: string;
  /** Callback fired when the action button is pressed. Omit to render no button. */
  onPress?: () => void;
}

export function EmptyState({ message, buttonLabel, onPress }: EmptyStateProps) {
  const showButton = buttonLabel != null && onPress != null;

  // The web's classes; `grow` where the web has `flex-1`, so it also fills a
  // scroll view's content container.
  return (
    <View className='grow items-center justify-center px-8'>
      <Text
        className={`text-muted-foreground text-center text-[15px] leading-relaxed${showButton ? ' mb-5' : ''}`}
      >
        {message}
      </Text>
      {showButton && (
        <Pressable
          className='bg-primary rounded-md px-6 py-2 min-h-[44px] items-center justify-center'
          onPress={onPress}
          accessibilityRole='button'
          accessibilityLabel={buttonLabel}
        >
          <Text className='text-primary-foreground text-sm font-medium'>
            {buttonLabel}
          </Text>
        </Pressable>
      )}
    </View>
  );
}
