/**
 * Mock of the parts of `@sudobility/components-rn` this package's components
 * use. The real package is shipped as React Native source (Flow, NativeWind),
 * which vitest cannot load under jsdom.
 *
 * `useIconColor` answers a stand-in naming the token it was asked for, so a
 * test can see an icon was given the slot's theme colour and not a literal.
 */
export function useIconColor(token: string): string | undefined {
  return `theme(${token})`;
}
