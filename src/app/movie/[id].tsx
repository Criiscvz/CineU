import { useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { AuthRequiredModal } from '@/components/auth-required-modal';
import { MovieCategoryBadge } from '@/components/movie-category-badge';
import { Button, Empty, Input } from '@/components/ui';
import { useAuth } from '@/context/auth-context';
import { api, buildImageUrl, uploadMultipart } from '@/services/api';
import { card, colors } from '@/styles/theme';
import type { Comment, Movie, Showtime } from '@/types';
import { formatDuration } from '@/utils/duration';
import { isReservableMovie } from '@/utils/movie-status';
import { openTrailer } from '@/utils/youtube';

type PickedImage = { uri: string; name: string; type: string };

export default function Detail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const [movie, setMovie] = useState<Movie>();
  const [showtimes, setShowtimes] = useState<Showtime[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [favorite, setFavorite] = useState(false);
  const [comment, setComment] = useState('');
  const [photo, setPhoto] = useState<PickedImage | null>(null);
  const [locationText, setLocationText] = useState('');
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [loginPrompt, setLoginPrompt] = useState(false);

  const loadComments = () => api.get(`/movies/${id}/comments`).then((response) => setComments(response.data));

  useEffect(() => {
    api.get(`/movies/${id}`).then((response) => {
      setMovie(response.data);
      setShowtimes(response.data.showtimes ?? []);
    });
    loadComments().catch(() => {});
  }, [id]);

  useEffect(() => {
    if (!user) {
      setFavorite(false);
      return;
    }
    api.get('/favorites').then((response) => setFavorite(response.data.some((item: any) => item.movieId === Number(id)))).catch(() => {});
  }, [id, user]);

  if (!movie) return <Empty text="Cargando película..." />;

  const reservable = isReservableMovie(movie.status);
  const availableShowtimes = showtimes.filter((showtime) => showtime.status === 'ACTIVE');
  const posterImage = buildImageUrl(movie.posterUrl);

  const requireUser = () => {
    if (user) return true;
    setLoginPrompt(true);
    return false;
  };

  const toggleFavorite = async () => {
    if (!requireUser()) return;
    favorite ? await api.delete(`/favorites/${id}`) : await api.post(`/favorites/${id}`);
    setFavorite(!favorite);
  };

  const goToSeats = (showtimeId: number) => {
    if (!reservable) {
      Alert.alert('No disponible', 'Esta película no permite reservas.');
      return;
    }
    if (!requireUser()) return;
    router.push(`/seats/${showtimeId}`);
  };

  const handleTrailer = async () => {
    const opened = await openTrailer(movie.trailerUrl);
    if (!opened) Alert.alert('Trailer no disponible', 'Esta película aún no tiene trailer disponible.');
  };

  const pickImage = async (source: 'camera' | 'library') => {
    if (!requireUser()) return;
    const permission = source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permiso requerido', source === 'camera' ? 'No se pudo abrir la cámara.' : 'No se pudo abrir la galería.');
      return;
    }

    const result = source === 'camera'
      ? await ImagePicker.launchCameraAsync({ allowsEditing: true, quality: 0.75 })
      : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, quality: 0.75 });

    if (result.canceled) return;
    const asset = result.assets[0];
    const name = asset.fileName ?? `cineu-${Date.now()}.jpg`;
    setPhoto({ uri: asset.uri, name, type: asset.mimeType ?? 'image/jpeg' });
  };

  const getLocation = async () => {
    if (!requireUser()) return;
    const permission = await Location.requestForegroundPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Ubicación', 'No se pudo obtener la ubicación. Puedes publicar sin ubicación.');
      return;
    }
    try {
      const position = await Location.getCurrentPositionAsync({});
      setLatitude(position.coords.latitude);
      setLongitude(position.coords.longitude);
      const address = await Location.reverseGeocodeAsync(position.coords).catch(() => []);
      const first = address[0];
      const readable = first ? [first.name, first.street, first.city, first.region].filter(Boolean).join(', ') : `${position.coords.latitude.toFixed(5)}, ${position.coords.longitude.toFixed(5)}`;
      setLocationText(readable);
    } catch {
      Alert.alert('Ubicación', 'No se pudo obtener la ubicación. Puedes publicar sin ubicación.');
    }
  };

  const sendComment = async () => {
    if (!requireUser()) return;
    setBusy(true);
    try {
      await uploadMultipart('/comments', { movieId: Number(id), comment, locationText, latitude, longitude }, photo ?? undefined);
      setComment('');
      setPhoto(null);
      setLocationText('');
      setLatitude(null);
      setLongitude(null);
      await loadComments();
    } catch (error: any) {
      Alert.alert('No se pudo publicar', error.message);
    } finally {
      setBusy(false);
    }
  };

  const removeComment = (commentId: number) => {
    Alert.alert('Eliminar comentario', '¿Quieres eliminar este comentario?', [
      { text: 'Cancelar' },
      { text: 'Eliminar', style: 'destructive', onPress: () => api.delete(`/comments/${commentId}`).then(loadComments).catch((error) => Alert.alert('No se pudo eliminar', error.message)) },
    ]);
  };

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ paddingBottom: 32, gap: 18 }}>
      <AuthRequiredModal visible={loginPrompt} onClose={() => setLoginPrompt(false)} />

      <View style={{ minHeight: 610, backgroundColor: colors.background, overflow: 'hidden' }}>
        {posterImage ? (
          <Image source={posterImage} style={{ position: 'absolute', top: -20, right: -20, bottom: 0, left: -20, opacity: 0.68 }} contentFit="cover" blurRadius={20} />
        ) : (
          <View style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.surface }} />
        )}
        <View style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(0,0,0,0.66)' }} />
        <View style={{ position: 'absolute', right: 0, bottom: 0, left: 0, height: 190, backgroundColor: 'rgba(0,0,0,0.88)' }} />

        <View style={{ paddingHorizontal: 20, paddingTop: 18, gap: 22 }}>
          <Pressable onPress={() => router.back()} style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 999, paddingHorizontal: 13, paddingVertical: 10, backgroundColor: 'rgba(0,0,0,0.46)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)' }}>
            <Ionicons name="arrow-back" size={20} color={colors.text} />
            <Text style={{ color: colors.text, fontWeight: '900' }}>Regresar</Text>
          </Pressable>

          <View style={{ alignItems: 'center', gap: 18 }}>
            <Image source={posterImage} style={{ width: 182, height: 270, borderRadius: 18, borderWidth: 3, borderColor: colors.primary, backgroundColor: colors.surface2 }} contentFit="cover" transition={250} />

            <View style={{ alignItems: 'center', gap: 10, width: '100%' }}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
                <MovieCategoryBadge category={movie.category} />
                <View style={{ backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 }}>
                  <Text style={{ color: colors.text, fontWeight: '900' }}>{formatClassification(movie.classification)}</Text>
                </View>
              </View>

              <Text numberOfLines={4} ellipsizeMode="tail" style={{ color: colors.text, fontSize: 31, lineHeight: 36, fontWeight: '900', textAlign: 'center', flexShrink: 1, maxWidth: '100%' }}>
                {movie.title}
              </Text>
              <Text style={{ color: colors.muted, fontSize: 15, fontWeight: '700', textAlign: 'center' }}>{movie.genre} · {formatDuration(movie.durationMinutes)}</Text>

              <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginTop: 4 }}>
                <Pressable onPress={handleTrailer} style={[card, { minWidth: 154, backgroundColor: 'rgba(17,17,17,0.92)', borderColor: 'rgba(229,9,20,0.44)', paddingVertical: 14, paddingHorizontal: 17, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }]}>
                  <Ionicons name="play-circle" size={21} color={colors.primary} />
                  <Text style={{ color: colors.text, fontWeight: '900' }}>Ver trailer</Text>
                </Pressable>
                {reservable && availableShowtimes.length ? (
                  <Pressable onPress={() => goToSeats(availableShowtimes[0].id)} style={{ minWidth: 154, backgroundColor: colors.primary, borderRadius: 16, paddingVertical: 14, paddingHorizontal: 17, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                    <Ionicons name="ticket-outline" size={20} color={colors.text} />
                    <Text style={{ color: colors.text, fontWeight: '900' }}>Reservar</Text>
                  </Pressable>
                ) : (
                  <View style={[card, { minWidth: 154, backgroundColor: colors.surface2, paddingVertical: 14, paddingHorizontal: 17, alignItems: 'center' }]}>
                    <Text style={{ color: colors.muted, fontWeight: '900' }}>Sin horarios</Text>
                  </View>
                )}
              </View>

              <Pressable onPress={toggleFavorite} style={[card, { paddingVertical: 12, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: favorite ? colors.primary : 'rgba(17,17,17,0.92)' }]}>
                <Ionicons name={favorite ? 'heart' : 'heart-outline'} size={19} color={colors.text} />
                <Text style={{ color: colors.text, fontWeight: '900' }}>{favorite ? 'En favoritos' : 'Agregar a favoritos'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </View>

      <View style={{ paddingHorizontal: 20, gap: 18 }}>
        <View style={[card, { padding: 18, gap: 10, backgroundColor: colors.surface2 }]}>
          <Text style={{ color: colors.text, fontSize: 19, fontWeight: '900' }}>Sinopsis</Text>
          <Text style={{ color: '#D0D0D0', lineHeight: 22 }}>{movie.synopsis}</Text>
        </View>

        <View style={{ gap: 12 }}>
          <Text style={{ color: colors.text, fontSize: 19, fontWeight: '900' }}>Horarios disponibles</Text>
          {reservable ? (
            availableShowtimes.length ? availableShowtimes.map((showtime) => (
              <Pressable key={showtime.id} onPress={() => goToSeats(showtime.id)} style={[card, { padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colors.surface2 }]}>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={{ color: colors.text, fontWeight: '900', fontSize: 17 }}>{showtime.showTime} · {showtime.format}</Text>
                  <Text style={{ color: colors.muted }}>{showtime.cinema?.name} · {showtime.room?.name}</Text>
                </View>
                <Text style={{ color: colors.primary, fontWeight: '900' }}>${showtime.price}</Text>
              </Pressable>
            )) : <Empty text="No hay horarios disponibles." />
          ) : <Empty text="Esta película no permite reservas." />}
        </View>

        <View style={[card, { padding: 16, gap: 12, backgroundColor: colors.surface2 }]}>
          <Text style={{ color: colors.text, fontSize: 19, fontWeight: '900' }}>Comentarios</Text>
          <Input label="Tu comentario" value={comment} onChangeText={setComment} multiline style={{ minHeight: 86, textAlignVertical: 'top', paddingTop: 14 }} />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}><Button title="Tomar foto" variant="dark" onPress={() => pickImage('camera')} /></View>
            <View style={{ flex: 1 }}><Button title="Elegir de galería" variant="dark" onPress={() => pickImage('library')} /></View>
          </View>
          {photo ? <Image source={photo.uri} style={{ height: 160, borderRadius: 16, backgroundColor: colors.surface }} contentFit="cover" /> : null}
          <Button title="Obtener ubicación automática" variant="dark" onPress={getLocation} />
          {locationText ? (
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
              <Ionicons name="location-outline" size={18} color={colors.primary} />
              <Text style={{ color: colors.muted, flex: 1 }}>{locationText}</Text>
            </View>
          ) : null}
          <Button title="Publicar comentario" busy={busy} onPress={sendComment} />
        </View>

        {comments.length ? comments.map((item) => (
          <View key={item.id} style={[card, { padding: 15, gap: 10, backgroundColor: colors.surface }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontWeight: '900' }}>{item.user?.name ?? 'Usuario CineU'}</Text>
                <Text style={{ color: colors.muted, fontSize: 12 }}>{new Date(item.createdAt).toLocaleDateString()}</Text>
              </View>
              {item.user?.id === user?.id ? (
                <Pressable onPress={() => removeComment(item.id)} style={{ padding: 8 }}>
                  <Ionicons name="trash-outline" size={20} color={colors.primary} />
                </Pressable>
              ) : null}
            </View>
            <Text style={{ color: '#E0E0E0', lineHeight: 21 }}>{item.comment}</Text>
            {item.locationText ? (
              <View style={{ flexDirection: 'row', gap: 7, alignItems: 'center' }}>
                <Ionicons name="location-outline" size={16} color={colors.primary} />
                <Text style={{ color: colors.muted, flex: 1 }}>{item.locationText}</Text>
              </View>
            ) : null}
            {item.imageUrl ? <Image source={buildImageUrl(item.imageUrl)} style={{ height: 170, borderRadius: 14, backgroundColor: colors.surface2 }} contentFit="cover" /> : null}
          </View>
        )) : <Empty text="Todavía no hay comentarios. Sé el primero en contar tu experiencia." />}
      </View>
    </ScrollView>
  );
}

function formatClassification(value: string) {
  const text = String(value ?? '').trim();
  if (!text) return 'Clasificación pendiente';
  if (/todo|general|apta/i.test(text)) return 'Todo público';
  const match = text.match(/\d+/);
  if (match) return `+${match[0]} años`;
  return text;
}
