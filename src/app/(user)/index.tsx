import { useEffect, useMemo, useRef, useState } from 'react';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { FlatList, Pressable, ScrollView, Text, View, useWindowDimensions, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { Link } from 'expo-router';
import { MovieCategoryBadge } from '@/components/movie-category-badge';
import { MovieCard } from '@/components/movie-card';
import { Empty } from '@/components/ui';
import { api, buildImageUrl } from '@/services/api';
import { card, colors } from '@/styles/theme';
import type { Movie, Showtime } from '@/types';
import { formatDuration } from '@/utils/duration';
import { isPublicBillboardStatus } from '@/utils/movie-status';

type City = { id: number; name: string };

export default function Home() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [showtimes, setShowtimes] = useState<Showtime[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [city, setCity] = useState<number | undefined>();
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('/movies'), api.get('/cities'), api.get('/showtimes')])
      .then(([moviesResponse, citiesResponse, showtimesResponse]) => {
        setMovies(moviesResponse.data);
        setCities(citiesResponse.data);
        setShowtimes(showtimesResponse.data);
      })
      .catch(() => setError('No se pudo cargar la cartelera.'));
  }, []);

  const filteredMovies = useMemo(() => {
    const active = movies.filter((movie) => isPublicBillboardStatus(movie.status));
    if (!city) return active;
    const cityName = cities.find((item) => item.id === city)?.name;
    const validIds = new Set(showtimes.filter((showtime) => (showtime.cinema as any)?.cityId === city || showtime.cinema?.city?.name === cityName).map((showtime) => showtime.movieId));
    return active.filter((movie) => validIds.has(movie.id));
  }, [cities, city, movies, showtimes]);

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ paddingBottom: 28, gap: 24 }}>
      <BillboardCarousel movies={filteredMovies} error={error} />

      <View style={{ gap: 12 }}>
        <Text style={{ color: colors.text, fontSize: 21, fontWeight: '900', paddingHorizontal: 18 }}>Elige tu ciudad</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 18, gap: 10 }}>
          <Pressable onPress={() => setCity(undefined)} style={[card, { paddingHorizontal: 16, paddingVertical: 11, backgroundColor: !city ? colors.primary : colors.surface2 }]}>
            <Text style={{ color: colors.text, fontWeight: '800' }}>Todas</Text>
          </Pressable>
          {cities.map((item) => (
            <Pressable key={item.id} onPress={() => setCity(item.id)} style={[card, { paddingHorizontal: 16, paddingVertical: 11, backgroundColor: city === item.id ? colors.primary : colors.surface2 }]}>
              <Text style={{ color: colors.text, fontWeight: '800' }}>{item.name}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <MovieSection title="Ahora en cartelera" data={filteredMovies} empty="No hay películas en cartelera por el momento." />
      <MovieSection title="Recomendadas" data={filteredMovies.slice().reverse()} />
    </ScrollView>
  );
}

function BillboardCarousel({ movies, error }: { movies: Movie[]; error: string }) {
  const { width } = useWindowDimensions();
  const listRef = useRef<FlatList<Movie>>(null);
  const [index, setIndex] = useState(0);
  const carouselMovies = movies.filter((movie) => isPublicBillboardStatus(movie.status));

  useEffect(() => {
    if (carouselMovies.length < 2) return;
    const timer = setInterval(() => {
      setIndex((current) => {
        const next = current + 1 >= carouselMovies.length ? 0 : current + 1;
        listRef.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, 4000);
    return () => clearInterval(timer);
  }, [carouselMovies.length]);

  const onMomentumEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = Math.round(event.nativeEvent.contentOffset.x / width);
    setIndex(Math.max(0, Math.min(next, carouselMovies.length - 1)));
  };

  if (error) return <HeroMessage icon="alert-circle-outline" title="No se pudo cargar la cartelera." />;
  if (!carouselMovies.length) return <HeroMessage icon="film-outline" title="No hay películas en cartelera por el momento." />;

  return (
    <View style={{ backgroundColor: colors.background }}>
      <FlatList
        ref={listRef}
        horizontal
        pagingEnabled
        data={carouselMovies}
        keyExtractor={(item) => String(item.id)}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onMomentumEnd}
        getItemLayout={(_, itemIndex) => ({ length: width, offset: width * itemIndex, index: itemIndex })}
        renderItem={({ item }) => <CarouselSlide movie={item} width={width} />}
      />
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 7, marginTop: -26 }}>
        {carouselMovies.map((movie, dotIndex) => (
          <View key={movie.id} style={{ width: dotIndex === index ? 22 : 8, height: 8, borderRadius: 999, backgroundColor: dotIndex === index ? colors.primary : 'rgba(255,255,255,0.38)' }} />
        ))}
      </View>
    </View>
  );
}

function CarouselSlide({ movie, width }: { movie: Movie; width: number }) {
  const image = buildImageUrl(movie.posterUrl);
  return (
    <View style={{ width, height: 450, justifyContent: 'flex-end', backgroundColor: colors.background }}>
      {image ? <Image source={image} style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }} contentFit="cover" /> : <View style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.surface2 }} />}
      <View style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(0,0,0,0.58)' }} />
      <View style={{ padding: 22, paddingBottom: 44, gap: 12 }}>
        <MovieCategoryBadge category={movie.category} />
        <Text numberOfLines={2} ellipsizeMode="tail" style={{ color: colors.text, fontSize: 32, lineHeight: 36, fontWeight: '900', flexShrink: 1 }}>
          {movie.title}
        </Text>
        <Text numberOfLines={2} style={{ color: '#E5E5E5', lineHeight: 20 }}>{movie.synopsis}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {[movie.classification, formatDuration(movie.durationMinutes), movie.genre].map((label) => (
            <View key={label} style={{ backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 }}>
              <Text style={{ color: colors.text, fontWeight: '800', fontSize: 12 }}>{label}</Text>
            </View>
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
          <Link href={{ pathname: '/movie/[id]', params: { id: movie.id } }} asChild>
            <Pressable style={{ backgroundColor: colors.primary, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Ionicons name="information-circle-outline" size={18} color={colors.text} />
              <Text style={{ color: colors.text, fontWeight: '900' }}>Ver detalles</Text>
            </Pressable>
          </Link>
          <Link href={{ pathname: '/movie/[id]', params: { id: movie.id } }} asChild>
            <Pressable style={[card, { backgroundColor: colors.surface2, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', gap: 8 }]}>
              <Ionicons name="time-outline" size={18} color={colors.text} />
              <Text style={{ color: colors.text, fontWeight: '900' }}>Horarios</Text>
            </Pressable>
          </Link>
        </View>
      </View>
    </View>
  );
}

function HeroMessage({ icon, title }: { icon: React.ComponentProps<typeof Ionicons>['name']; title: string }) {
  return (
    <View style={{ height: 330, padding: 22, justifyContent: 'center', alignItems: 'center', gap: 12, backgroundColor: colors.background }}>
      <View style={[card, { padding: 24, alignItems: 'center', gap: 12, backgroundColor: colors.surface2 }]}>
        <Ionicons name={icon} size={48} color={colors.primary} />
        <Text style={{ color: colors.text, fontSize: 21, fontWeight: '900', textAlign: 'center' }}>{title}</Text>
      </View>
    </View>
  );
}

function MovieSection({ title, data, empty }: { title: string; data: Movie[]; empty?: string }) {
  return (
    <View style={{ gap: 13 }}>
      <Text style={{ color: colors.text, fontSize: 21, fontWeight: '900', paddingHorizontal: 18 }}>{title}</Text>
      <FlatList horizontal data={data} keyExtractor={(item) => `${title}-${item.id}`} renderItem={({ item }) => <MovieCard movie={item} />} contentContainerStyle={{ paddingHorizontal: 18, gap: 16 }} showsHorizontalScrollIndicator={false} ListEmptyComponent={empty ? <Empty text={empty} /> : undefined} />
    </View>
  );
}
