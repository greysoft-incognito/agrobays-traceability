import { Sprout } from 'lucide-react-native';
import { View } from 'react-native';

import { colors, radii } from '../theme';
import { Text } from './Text';

export function Brand() {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: radii.sm,
          backgroundColor: colors.lime,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Sprout size={20} color={colors.forest} strokeWidth={2.2} />
      </View>
      <Text weight="extrabold" style={{ fontSize: 16 }} color={colors.white}>
        Agrobays Field
      </Text>
    </View>
  );
}
