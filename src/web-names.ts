/**
 * The web names of this package's components (plan `ui.md`, decision 1).
 *
 * `@sudobility/building_blocks` (web) and this package export the same
 * blocks; shared code — and `@sudobility/ui/building_blocks` — uses the web
 * names. The React Native names they replace (`AppHeader`, `AppScreenLayout`,
 * `AppTextScreen`, `SudobilityAppRN`, …) stay for one release as deprecated
 * aliases, re-exported from here so they carry the deprecation.
 */
import {
  AppHeader as Header,
  AppHeaderWithFirebaseAuth as HeaderWithFirebaseAuth,
  type AppHeaderProps as HeaderProps,
  type AppHeaderWithFirebaseAuthProps as HeaderWithFirebaseAuthProps,
} from './components/header';
import {
  AppScreenLayout as ScreenLayout,
  type AppScreenLayoutProps as ScreenLayoutProps,
} from './components/layout';
import {
  AppTextScreen as TextScreen,
  type AppTextScreenProps as TextScreenProps,
} from './components/pages';
import {
  SudobilityAppRN as App,
  type SudobilityAppRNProps as AppProps,
} from './app/SudobilityAppRN';

/** The app's top bar (on React Native, the screen's header). */
export const AppTopBar = Header;
export type AppTopBarProps = HeaderProps;
/** The top bar with Firebase sign-in state. */
export const AppTopBarWithFirebaseAuth = HeaderWithFirebaseAuth;
export type AppTopBarWithFirebaseAuthProps = HeaderWithFirebaseAuthProps;
/** A page's layout: title, content width and scrolling. */
export const AppPageLayout = ScreenLayout;
export type AppPageLayoutProps = ScreenLayoutProps;
/** A legal or text page (terms, privacy, about). */
export const AppTextPage = TextScreen;
export type AppTextPageProps = TextScreenProps;
/** The app's provider stack. */
export const SudobilityApp = App;
export type SudobilityAppProps = AppProps;

/** @deprecated Use `AppTopBar`. Removed in the next release. */
export const AppHeader = Header;
/** @deprecated Use `AppTopBarProps`. Removed in the next release. */
export type AppHeaderProps = HeaderProps;
/** @deprecated Use `AppTopBarWithFirebaseAuth`. Removed in the next release. */
export const AppHeaderWithFirebaseAuth = HeaderWithFirebaseAuth;
/** @deprecated Use `AppTopBarWithFirebaseAuthProps`. Removed in the next release. */
export type AppHeaderWithFirebaseAuthProps = HeaderWithFirebaseAuthProps;
/** @deprecated Use `AppPageLayout`. Removed in the next release. */
export const AppScreenLayout = ScreenLayout;
/** @deprecated Use `AppPageLayoutProps`. Removed in the next release. */
export type AppScreenLayoutProps = ScreenLayoutProps;
/** @deprecated Use `AppTextPage`. Removed in the next release. */
export const AppTextScreen = TextScreen;
/** @deprecated Use `AppTextPageProps`. Removed in the next release. */
export type AppTextScreenProps = TextScreenProps;
/** @deprecated Use `SudobilityApp`. Removed in the next release. */
export const SudobilityAppRN = App;
/** @deprecated Use `SudobilityAppProps`. Removed in the next release. */
export type SudobilityAppRNProps = AppProps;
