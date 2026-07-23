import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Text, View, type StyleProp, type ViewStyle } from 'react-native';
import type { MovieCategory } from '@/types';
import { getMovieCategoryMeta, normalizeMovieCategory } from '@/utils/movie-status';

type Props = {
  category?: MovieCategory | string;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function MovieCategoryBadge({ category, compact = false, style }: Props) {
  const normalized = normalizeMovieCategory(category);
  if (normalized === 'NORMAL') return null;

  const meta = getMovieCategoryMeta(normalized);
  if (!meta.label || !meta.icon) return null;

  return (
    <View
      style={[
        {
          alignSelf: 'flex-start',
          maxWidth: compact ? 142 : 190,
          flexDirection: 'row',
          alignItems: 'center',
          gap: compact ? 4 : 6,
          backgroundColor: meta.backgroundColor,
          borderColor: meta.borderColor,
          borderWidth: 1,
          borderRadius: 999,
          paddingHorizontal: compact ? 9 : 12,
          paddingVertical: compact ? 5 : 7,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      <Ionicons name={meta.icon as ComponentProps<typeof Ionicons>['name']} size={compact ? 12 : 15} color={meta.color} />
      <Text numberOfLines={1} ellipsizeMode="tail" style={{ color: meta.color, fontSize: compact ? 10 : 12, fontWeight: '900', flexShrink: 1 }}>
        {meta.label}
      </Text>
    </View>
  );
}
