/**
 * @fileoverview Reusable error boundary component for React Native.
 *
 * Catches JavaScript errors in its child component tree, logs them,
 * and displays a user-friendly fallback screen with an error message
 * and a retry button. Must be a class component since React does not
 * support error boundary hooks.
 *
 * @example
 * ```tsx
 * <ErrorBoundary fallbackMessage="Something went wrong.">
 *   <MyComponent />
 * </ErrorBoundary>
 * ```
 */
import React from 'react';
import { View, Text, Pressable } from 'react-native';

export interface ErrorBoundaryProps {
  children: React.ReactNode;
  /** Custom fallback component. Receives error and reset function. */
  FallbackComponent?: React.ComponentType<{
    error: Error;
    resetError: () => void;
  }>;
  /** Fallback message displayed in the default fallback UI. */
  fallbackMessage?: string;
  /** Called when an error is caught. Useful for logging. */
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    this.props.onError?.(error, errorInfo);
  }

  resetError = (): void => {
    this.setState({ hasError: false, error: null });
  };

  render(): React.ReactNode {
    if (this.state.hasError && this.state.error) {
      if (this.props.FallbackComponent) {
        return (
          <this.props.FallbackComponent
            error={this.state.error}
            resetError={this.resetError}
          />
        );
      }

      return (
        <View
          className='flex-1 justify-center items-center p-6 bg-background'
          accessibilityRole='summary'
          accessibilityLabel='An error has occurred'
        >
          <Text className='text-2xl font-bold text-foreground mb-2'>Oops!</Text>
          <Text className='text-base text-muted-foreground text-center mb-3'>
            {this.props.fallbackMessage ??
              'Something went wrong. Please try again.'}
          </Text>
          <Text className='text-sm text-muted-foreground text-center mb-6 px-4'>
            {this.state.error.message}
          </Text>
          <Pressable
            className='bg-primary rounded-lg py-3 px-6 min-h-[44px] justify-center items-center'
            onPress={this.resetError}
            accessibilityRole='button'
            accessibilityLabel='Try again'
          >
            <Text className='text-base font-semibold text-primary-foreground'>
              Try Again
            </Text>
          </Pressable>
        </View>
      );
    }

    return this.props.children;
  }
}
