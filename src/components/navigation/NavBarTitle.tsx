/**
 * The title block for a native-stack header: a title line and an optional subtitle, themed and
 * centred, bounded so a long title is cut short rather than running under the bar's buttons.
 * Used by `useNavBar` as `headerTitle` when a `subtitle` is present (a plain `title` string is
 * handed straight to the native bar instead).
 */
import { View, Text } from 'react-native';

export function NavBarTitle({
  title,
  subtitle,
}: {
  title?: string;
  subtitle?: string;
}) {
  return (
    <View className='items-center max-w-60'>
      {title ? (
        <Text
          numberOfLines={1}
          className='text-base font-semibold text-foreground'
        >
          {title}
        </Text>
      ) : null}
      {subtitle ? (
        <Text numberOfLines={1} className='text-xs text-muted-foreground'>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}
