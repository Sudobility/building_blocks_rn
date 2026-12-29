/**
 * A custom back control for a native-stack `headerLeft`. Needed only when a screen's back must run
 * a custom handler (`NavBack.onPress`) instead of the native pop — `useNavBar` then hides the
 * built-in back and renders this. Shows the `back` icon from the icon map when provided, else a
 * chevron glyph.
 */
import { Text, Pressable } from 'react-native';
import { useIconColor } from '@sudobility/components-rn';
import type { NavIconComponent } from './types';

export function HeaderBackButton({
  label,
  icon: Icon,
  onPress,
}: {
  label?: string;
  icon?: NavIconComponent;
  onPress: () => void;
}) {
  const iconColor = useIconColor('foreground');
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole='button'
      accessibilityLabel={label ?? 'Back'}
      className='px-2 py-1'
    >
      {Icon ? (
        <Icon size={22} color={iconColor} />
      ) : (
        <Text className='text-xl text-foreground'>
          {label ? `‹ ${label}` : '‹'}
        </Text>
      )}
    </Pressable>
  );
}
