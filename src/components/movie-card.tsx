import { Link } from 'expo-router';
import { Image } from 'expo-image';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { buildImageUrl } from '@/services/api';
import { card, colors } from '@/styles/theme';
import type { Movie } from '@/types';
import { formatDuration } from '@/utils/duration';
import { MovieCategoryBadge } from '@/components/movie-category-badge';

export function MovieCard({ movie }: { movie: Movie }) {
  return (
    <Link href={{ pathname: '/movie/[id]', params: { id: movie.id } }} asChild>
      <Pressable
        style={({ pressed }) => ({
          width: 166,
          gap: 10,
          opacity: pressed ? 0.82 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        })}
      >
        <View style={[card, { height: 238, width: 166, backgroundColor: colors.surface2 }]}>
          <Image source={buildImageUrl(movie.posterUrl)} style={{ width: '100%', height: '100%' }} contentFit="cover" transition={250} />
          <MovieCategoryBadge category={movie.category} compact style={{ position: 'absolute', top: 10, left: 10 }} />
        </View>
        <View style={{ gap: 6, width: 166, overflow: 'hidden' }}>
          <Text numberOfLines={2} ellipsizeMode="tail" style={{ color: colors.text, fontWeight: '900', fontSize: 14, lineHeight: 18, flexShrink: 1 }}>
            {movie.title}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, minWidth: 0 }}>
            <Ionicons name="film-outline" size={13} color={colors.primary} />
            <Text numberOfLines={1} ellipsizeMode="tail" style={{ color: colors.muted, fontSize: 12, flex: 1, flexShrink: 1 }}>
              {movie.genre}
            </Text>
          </View>
          <Text numberOfLines={1} ellipsizeMode="tail" style={{ color: '#D6D6D6', fontSize: 12 }}>
            {movie.classification} · {formatDuration(movie.durationMinutes)}
          </Text>
        </View>
      </Pressable>
    </Link>
  );
}
