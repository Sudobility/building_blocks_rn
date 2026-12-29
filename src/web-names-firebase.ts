/**
 * The web names of the `./firebase` entry (plan `ui.md`, decision 1); see
 * `web-names.ts`.
 */
import {
  SudobilityAppRNWithFirebaseAuth as App,
  type SudobilityAppRNWithFirebaseAuthProps as AppProps,
} from './app/SudobilityAppRNWithFirebaseAuth';

/** The app's provider stack with Firebase auth and the API client. */
export const SudobilityAppWithFirebaseAuth = App;
export type SudobilityAppWithFirebaseAuthProps = AppProps;

/** @deprecated Use `SudobilityAppWithFirebaseAuth`. Removed in the next release. */
export const SudobilityAppRNWithFirebaseAuth = App;
/** @deprecated Use `SudobilityAppWithFirebaseAuthProps`. Removed in the next release. */
export type SudobilityAppRNWithFirebaseAuthProps = AppProps;
