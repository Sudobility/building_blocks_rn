import type { ComponentType } from 'react';

/** A nav-bar icon on React Native: the same `{ size, color }` contract as `MenuItemConfig.icon`. */
/** A nav-bar icon: web (`className`) or React Native (`size`, `color`). */
export type NavIconComponent = ComponentType<{
  className?: string;
  size?: number;
  color?: string;
}>;

/** name → icon component, used to resolve a `NavAction`/back `iconName` from the model. */
export type NavIconMap = Record<string, NavIconComponent>;
