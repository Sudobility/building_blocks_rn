/**
 * The web blocks that have no React Native form (plan `ui.md`, decision 11),
 * so shared code can render them on every platform. Each takes the web
 * component's props and renders nothing:
 *
 * - `AppBreadcrumbs`: a URL trail with share buttons; a stack's back button
 *   is the trail here.
 * - `AppSitemapPage`: a page for search engines.
 * - `AppFooterForHomePage`: the landing-page footer.
 * - `AppTopBarWithWallet`: needs the web-only `@sudobility/web3-components`.
 *
 * Their props are typed loosely here: shared code is checked against the web
 * types through `@sudobility/ui/building_blocks`, and nothing is drawn.
 *
 * The breadcrumbs context is plain React, so it is the web's, entry for
 * entry: a page can declare its trail on every platform.
 */
import { createContext, useContext, useLayoutEffect } from 'react';

/**
 * Props accepted and ignored: the web component's. `any`, not `unknown`, so
 * a value of the web's props interface is assignable to it.
 */
export type WebOnlyProps = Readonly<Record<string, any>>;

/** Web only: renders nothing on React Native. */
export function AppBreadcrumbs(_props: WebOnlyProps): null {
  return null;
}
/** Web only: renders nothing on React Native. */
export function AppSitemapPage(_props: WebOnlyProps): null {
  return null;
}
/** Web only: renders nothing on React Native. */
export function AppFooterForHomePage(_props: WebOnlyProps): null {
  return null;
}
/** Web only: renders nothing on React Native. */
export function AppTopBarWithWallet(_props: WebOnlyProps): null {
  return null;
}

export type AppBreadcrumbsProps = WebOnlyProps;
export type AppSitemapPageProps = WebOnlyProps;
export type AppFooterForHomePageProps = WebOnlyProps;
export type AppTopBarWithWalletProps = WebOnlyProps;

/** A breadcrumb (as on web). */
export interface BreadcrumbItem {
  /** Display label */
  label: string;
  /** Optional href for navigation (no href = current page) */
  href?: string;
  /** Whether this is the current page */
  current?: boolean;
}

export interface BreadcrumbsContextValue {
  items: BreadcrumbItem[];
  setItems: (items: BreadcrumbItem[]) => void;
}

/** The trail a page declares (`useSetBreadcrumbs`), as on web. */
export const BreadcrumbsContext = createContext<BreadcrumbsContextValue>({
  items: [],
  setItems: () => {},
});

/**
 * Declare the breadcrumb trail for the active page. Runs in a layout effect
 * so it lands before paint; clears on unmount.
 */
export function useSetBreadcrumbs(items: BreadcrumbItem[]) {
  const { setItems } = useContext(BreadcrumbsContext);
  const key = JSON.stringify(items);
  useLayoutEffect(() => {
    setItems(JSON.parse(key) as BreadcrumbItem[]);
    return () => setItems([]);
  }, [key, setItems]);
}

/** The breadcrumb trail declared by the active page. */
export function useBreadcrumbsItems(): BreadcrumbItem[] {
  return useContext(BreadcrumbsContext).items;
}
