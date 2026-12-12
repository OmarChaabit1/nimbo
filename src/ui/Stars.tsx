import React from 'react';
import { View } from 'react-native';
import { useTheme } from '../theme';
import { Icon } from './Icon';

/** Three stars; `n` of them are filled. */
export function Stars({ n, size = 18 }: { n: number; size?: number }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 2 }} accessible accessibilityLabel={`${n} étoile${n > 1 ? 's' : ''} sur 3`}>
      {[1, 2, 3].map((i) => (
        <Icon key={i} name="star" size={size} color={i <= n ? t.amber : t.lockedDeep} fill={i <= n ? t.amber : 'none'} stroke={1.8} />
      ))}
    </View>
  );
}
