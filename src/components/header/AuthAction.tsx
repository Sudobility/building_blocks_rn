/**
 * @fileoverview Auth-action header adapter for React Native — the RN counterpart
 * of the web building_blocks topbar `AuthActionView`/`createAuthAction`.
 *
 * Designed for `AppHeader`'s account slot: a "Log in" button when signed out,
 * else an avatar that opens a small menu (the passed `menuItems` plus a
 * sign-out entry). Provider-agnostic — bind it to an app's `useAuth` with
 * {@link createAuthAction}, or render {@link AuthActionView} directly.
 *
 * The props are the web's (`signOutLabel`, `accountLabel`, `loginButtonText`,
 * `avatarSize`, `menuItems`), with `onPress` where the web has `onClick`. The
 * `labels` object is this package's earlier way of passing the same three
 * strings and still works.
 */
import React, { useState, type ComponentType, type ReactNode } from 'react';
import { View, Text, Pressable, Modal } from 'react-native';

/**
 * The minimal user shape `AuthActionView` reads. Every app's `useAuth()` exposes
 * at least these, so a consolidated component can stay decoupled from any single
 * app's auth provider.
 */
export interface AuthActionUser {
  displayName?: string | null;
  email?: string | null;
}

/** An entry of the signed-in menu — the web's `AuthMenuItem`. */
export interface AuthMenuItem {
  /** Unique identifier */
  id: string;
  /** Display label */
  label: string;
  /** Icon element shown before the label */
  icon?: ReactNode;
  /** Press handler */
  onPress?: () => void;
  /** Show divider after this item */
  dividerAfter?: boolean;
}

/** This package's earlier name for {@link AuthMenuItem}. */
export type AuthActionMenuItem = AuthMenuItem;

/**
 * The three strings as one object — this package's earlier shape.
 *
 * @deprecated Pass `loginButtonText`, `signOutLabel` and `accountLabel`, as on
 * the web.
 */
export interface AuthActionLabels {
  /** Login button label. */
  login: string;
  /** Sign-out menu entry label. */
  signOut: string;
  /** Fallback display name. */
  account?: string;
}

/** What the header hands the auth action — the web's `AuthActionProps`. */
export interface AuthActionProps {
  /** Avatar size in pixels (default: 32) */
  avatarSize?: number;
  /** Login button press handler */
  onLoginPress?: () => void;
  /** Menu items for the signed-in menu, shown above sign-out */
  menuItems?: AuthMenuItem[];
  /** Custom login button text (default: 'Log in') */
  loginButtonText?: string;
}

export interface AuthActionViewProps extends AuthActionProps {
  /** The signed-in user, or null when signed out. */
  user: AuthActionUser | null;
  /** Called when the user picks "sign out". */
  onSignOut: () => void;
  /** Label for the appended sign-out menu entry (default: 'Sign out'). */
  signOutLabel?: string;
  /** Fallback display name when the user has neither displayName nor email. */
  accountLabel?: string;
  /** Override how the avatar is rendered (e.g. an uploaded photo). */
  renderAvatar?: (user: AuthActionUser) => ReactNode;
  /**
   * @deprecated Pass `loginButtonText`, `signOutLabel` and `accountLabel`.
   * When both are given, those win.
   */
  labels?: AuthActionLabels;
}

function initials(name: string): string {
  return name.slice(0, 2).toUpperCase();
}

export function AuthActionView({
  user,
  onSignOut,
  onLoginPress,
  menuItems = [],
  avatarSize = 32,
  loginButtonText,
  signOutLabel,
  accountLabel,
  labels,
  renderAvatar,
}: AuthActionViewProps) {
  const [open, setOpen] = useState(false);

  const loginText = loginButtonText ?? labels?.login ?? 'Log in';
  const signOutText = signOutLabel ?? labels?.signOut ?? 'Sign out';
  const accountText = accountLabel ?? labels?.account ?? 'Account';

  if (!user) {
    return (
      <Pressable
        onPress={() => onLoginPress?.()}
        className='min-h-[44px] justify-center px-4 py-2 rounded-lg bg-primary'
        accessibilityRole='button'
        accessibilityLabel={loginText}
        testID='log-in-button'
      >
        <Text className='text-sm font-semibold text-primary-foreground'>
          {loginText}
        </Text>
      </Pressable>
    );
  }

  const name = user.displayName ?? user.email ?? accountText;
  const close = () => setOpen(false);
  // A divider before sign-out, unless the last item already draws one.
  const lastItem = menuItems[menuItems.length - 1];
  const dividerBeforeSignOut = !!lastItem && !lastItem.dividerAfter;

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole='button'
        accessibilityLabel={name}
        testID='account-menu'
      >
        {renderAvatar ? (
          renderAvatar(user)
        ) : (
          <View
            className='bg-muted items-center justify-center'
            style={{
              width: avatarSize,
              height: avatarSize,
              borderRadius: avatarSize / 2,
            }}
          >
            <Text className='text-sm font-semibold text-foreground'>
              {initials(name)}
            </Text>
          </View>
        )}
      </Pressable>
      <Modal
        visible={open}
        transparent
        animationType='fade'
        onRequestClose={close}
      >
        <Pressable className='flex-1 items-end pt-14 px-3' onPress={close}>
          <View
            className='min-w-48 rounded-xl bg-card border border-border py-1'
            accessibilityRole='menu'
          >
            {menuItems.map(m => (
              <React.Fragment key={m.id}>
                <Pressable
                  className='flex-row items-center gap-2 min-h-[44px] px-4 py-3'
                  accessibilityRole='menuitem'
                  onPress={() => {
                    close();
                    m.onPress?.();
                  }}
                >
                  {m.icon}
                  <Text className='text-[15px] text-foreground'>{m.label}</Text>
                </Pressable>
                {m.dividerAfter && <View className='h-px bg-border my-1' />}
              </React.Fragment>
            ))}
            {dividerBeforeSignOut && <View className='h-px bg-border my-1' />}
            <Pressable
              className='flex-row items-center gap-2 min-h-[44px] px-4 py-3'
              accessibilityRole='menuitem'
              onPress={() => {
                close();
                onSignOut();
              }}
            >
              <Text className='text-[15px] text-foreground'>{signOutText}</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

export interface CreateAuthActionConfig {
  /** The app's auth hook — must return the signed-in user and a sign-out action. */
  useAuth: () => {
    user: AuthActionUser | null;
    signOut: () => void | Promise<void>;
  };
  /**
   * Optional hook returning the (reactive, e.g. i18n) labels. Called inside the
   * component so translations update with the language. `login` is this
   * package's addition: on the web the login text comes only from the header's
   * `loginButtonText`, which still wins here.
   */
  useLabels?: () => { signOut: string; account?: string; login?: string };
  /** Override how the avatar is rendered. */
  renderAvatar?: (user: AuthActionUser) => ReactNode;
}

/**
 * Bind {@link AuthActionView} to an app's `useAuth` (and optional label hook),
 * returning the `ComponentType<AuthActionProps>` a header expects as its
 * `AuthActionComponent` (see `AppHeaderWithFirebaseAuth`), or renders in
 * `AppHeader`'s account slot.
 *
 * @example
 * ```tsx
 * const AuthActionComponent = createAuthAction({
 *   useAuth,
 *   useLabels: () => { const { t } = useTranslation('common');
 *     return { signOut: t('nav.signOut'), account: t('nav.account') }; },
 * });
 * ```
 */
export function createAuthAction(
  config: CreateAuthActionConfig
): ComponentType<AuthActionProps> {
  const { useAuth, useLabels, renderAvatar } = config;
  return function AuthAction(props: AuthActionProps) {
    const { user, signOut } = useAuth();
    const labels = useLabels?.() ?? { signOut: 'Sign out', account: 'Account' };
    return (
      <AuthActionView
        {...props}
        loginButtonText={props.loginButtonText ?? labels.login}
        user={user}
        onSignOut={() => void signOut()}
        signOutLabel={labels.signOut}
        accountLabel={labels.account}
        renderAvatar={renderAvatar}
      />
    );
  };
}
