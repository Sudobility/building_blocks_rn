/**
 * The right-side action row for a native-stack header: a flex row of icon (or text) buttons built
 * from the model's `NavAction[]`. Icons are resolved by name through the `icons` map (same
 * `{ size, color }` contract as `AppHeader`'s menu items); an action with no resolvable icon shows
 * its label. Used by `useNavBar` as `headerRight`.
 */
import { View, Text, Pressable } from 'react-native';
import { useIconColor } from '@sudobility/components-rn';
import type { NavAction } from '@sudobility/navigation';
import type { NavIconMap } from './types';

export function NavBarActions({
  actions,
  icons,
}: {
  actions: NavAction[];
  icons?: NavIconMap;
}) {
  const iconColor = useIconColor('mutedForeground');
  const visible = actions.filter(a => a.show !== false);
  return (
    <View className='flex-row items-center gap-1 me-2'>
      {visible.map(a => {
        const Icon = a.iconName ? icons?.[a.iconName] : undefined;
        return (
          <Pressable
            key={a.id}
            onPress={a.onPress}
            disabled={a.disabled}
            accessibilityRole='button'
            accessibilityLabel={a.label}
            className={a.disabled ? 'p-1.5 opacity-40' : 'p-1.5'}
          >
            {Icon ? (
              <Icon size={22} color={iconColor} />
            ) : (
              <Text className='text-sm text-foreground'>{a.label}</Text>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}
