import { useEffect, useState } from 'react';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { Alert, FlatList, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { Button, Empty, Input } from '@/components/ui';
import { api, buildImageUrl } from '@/services/api';
import { card, colors } from '@/styles/theme';
import type { Movie, MovieCategory, MovieStatus } from '@/types';
import { durationToMinutes, formatDuration, splitDuration } from '@/utils/duration';
import { getAdminMovieCategoryMeta, getMovieStatusMeta, movieCategoryOptions, movieStatusOptions, normalizeMovieCategory, normalizeMovieStatus } from '@/utils/movie-status';
import { isValidYouTubeUrl } from '@/utils/youtube';

type PickedImage = { uri: string; name: string; type: string };
type MovieForm = {
  title: string;
  synopsis: string;
  genre: string;
  durationHours: string;
  durationMinutesOnly: string;
  classification: string;
  releaseDate: string;
  status: MovieStatus;
  category: MovieCategory;
  trailerUrl: string;
};

const emptyForm: MovieForm = {
  title: '',
  synopsis: '',
  genre: '',
  durationHours: '1',
  durationMinutesOnly: '30',
  classification: '12+',
  releaseDate: new Date().toISOString().slice(0, 10),
  status: 'ACTIVE',
  category: 'NORMAL',
  trailerUrl: '',
};

export default function MoviesAdmin() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Movie | null>(null);
  const [form, setForm] = useState<MovieForm>(emptyForm);
  const [poster, setPoster] = useState<PickedImage | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const load = () => api.get('/admin/movies').then((response) => setMovies(response.data));
  useEffect(() => { load(); }, []);

  const setValue = <K extends keyof MovieForm>(key: K, value: MovieForm[K]) => setForm((current) => ({ ...current, [key]: value }));

  const startCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setPoster(null);
    setOpen(true);
  };

  const startEdit = (movie: Movie) => {
    const duration = splitDuration(movie.durationMinutes);
    setEditing(movie);
    setForm({
      title: movie.title,
      synopsis: movie.synopsis,
      genre: movie.genre,
      durationHours: duration.hours,
      durationMinutesOnly: duration.minutes,
      classification: movie.classification,
      releaseDate: movie.releaseDate?.slice(0, 10) || new Date().toISOString().slice(0, 10),
      status: normalizeMovieStatus(movie.status),
      category: normalizeMovieCategory(movie.category),
      trailerUrl: movie.trailerUrl ?? '',
    });
    setPoster(null);
    setOpen(true);
  };

  const pickPoster = async (source: 'camera' | 'library') => {
    const permission = source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permiso requerido', source === 'camera' ? 'No se pudo abrir la cámara.' : 'No se pudo abrir la galería.');
      return;
    }

    const result = source === 'camera'
      ? await ImagePicker.launchCameraAsync({ allowsEditing: true, quality: 0.82 })
      : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, quality: 0.82 });
    if (result.canceled) return;

    const asset = result.assets[0];
    setPoster({ uri: asset.uri, name: asset.fileName ?? `poster-${Date.now()}.jpg`, type: asset.mimeType ?? 'image/jpeg' });
  };

  const save = async () => {
    const durationMinutes = durationToMinutes(form.durationHours, form.durationMinutesOnly);
    if (!form.title.trim() || !form.synopsis.trim() || !form.genre.trim() || !form.classification.trim() || durationMinutes <= 0) {
      Alert.alert('Revisa los datos', 'Completa título, sinopsis, género, clasificación y duración.');
      return;
    }
    if (!isValidYouTubeUrl(form.trailerUrl)) {
      Alert.alert('Trailer inválido', 'Ingresa un link válido de YouTube o deja el campo vacío.');
      return;
    }
    if (!editing && !poster) {
      Alert.alert('Poster requerido', 'Selecciona o toma una foto del poster para crear la película.');
      return;
    }

    const data = new FormData();
    data.append('title', form.title.trim());
    data.append('synopsis', form.synopsis.trim());
    data.append('genre', form.genre.trim());
    data.append('durationMinutes', String(durationMinutes));
    data.append('classification', form.classification.trim());
    data.append('releaseDate', form.releaseDate);
    data.append('status', form.status);
    data.append('category', form.category);
    data.append('trailerUrl', form.trailerUrl.trim());
    if (poster) data.append('poster', poster as any);

    setBusy(true);
    try {
      if (editing) {
        await api.put(`/admin/movies/${editing.id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
        setMessage('Película actualizada correctamente.');
      } else {
        await api.post('/admin/movies', data, { headers: { 'Content-Type': 'multipart/form-data' } });
        setMessage('Película creada correctamente.');
      }
      setOpen(false);
      await load();
    } catch (error: any) {
      Alert.alert('No se pudo guardar', error.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = (movie: Movie) => Alert.alert('Eliminar película', `¿Quieres eliminar "${movie.title}"?`, [
    { text: 'Cancelar' },
    { text: 'Eliminar', style: 'destructive', onPress: () => api.delete(`/admin/movies/${movie.id}`).then(() => { setMessage('Película eliminada correctamente.'); load(); }).catch((error) => Alert.alert('No se pudo eliminar', error.message)) },
  ]);

  return (
    <>
      <FlatList
        style={{ backgroundColor: colors.background }}
        contentInsetAdjustmentBehavior="automatic"
        data={movies}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: 18, gap: 14 }}
        ListHeaderComponent={(
          <View style={{ gap: 14 }}>
            <View style={[card, { padding: 18, gap: 10, backgroundColor: colors.surface2 }]}>
              <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: 'rgba(229,9,20,0.16)', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="film-outline" size={24} color={colors.primary} />
              </View>
              <Text style={{ color: colors.text, fontSize: 24, fontWeight: '900' }}>Gestión de películas</Text>
              <Text style={{ color: colors.muted, lineHeight: 20 }}>Crea películas con poster subido desde tu dispositivo y trailer de YouTube opcional.</Text>
              {message ? <Text style={{ color: colors.success, fontWeight: '800' }}>{message}</Text> : null}
              <Button title="Agregar película" onPress={startCreate} />
            </View>
            <Text style={{ color: colors.text, fontSize: 18, fontWeight: '900' }}>Listado</Text>
          </View>
        )}
        renderItem={({ item }) => {
          const status = getMovieStatusMeta(item.status);
          const category = getAdminMovieCategoryMeta(item.category);
          return (
            <View style={[card, { padding: 14, gap: 12, backgroundColor: colors.surface2 }]}>
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <Image source={buildImageUrl(item.posterUrl)} style={{ width: 78, height: 112, borderRadius: 12, backgroundColor: colors.surface }} contentFit="cover" />
                <View style={{ flex: 1, gap: 7 }}>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
                    <View style={{ alignSelf: 'flex-start', backgroundColor: status.backgroundColor, borderColor: status.borderColor, borderWidth: 1, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 }}>
                      <Text style={{ color: status.color, fontSize: 11, fontWeight: '900' }}>{status.label}</Text>
                    </View>
                    <View style={{ alignSelf: 'flex-start', backgroundColor: category.backgroundColor, borderColor: category.borderColor, borderWidth: 1, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 }}>
                      <Text style={{ color: category.color, fontSize: 11, fontWeight: '900' }}>{category.label}</Text>
                    </View>
                  </View>
                  <Text numberOfLines={2} ellipsizeMode="tail" style={{ color: colors.text, fontSize: 18, lineHeight: 22, fontWeight: '900', flexShrink: 1 }}>
                    {item.title}
                  </Text>
                  <Text style={{ color: colors.muted }}>{item.genre} · {item.classification}</Text>
                  <Text style={{ color: colors.primary, fontWeight: '900' }}>{formatDuration(item.durationMinutes)}</Text>
                  <Text numberOfLines={2} style={{ color: '#D7D7D7', lineHeight: 19 }}>{item.synopsis}</Text>
                  {item.trailerUrl ? (
                    <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                      <Ionicons name="logo-youtube" size={15} color={colors.primary} />
                      <Text style={{ color: colors.muted, fontSize: 12 }}>Trailer configurado</Text>
                    </View>
                  ) : null}
                </View>
              </View>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1 }}><Button title="Editar" variant="dark" onPress={() => startEdit(item)} /></View>
                <View style={{ flex: 1 }}><Button title="Eliminar" variant="ghost" onPress={() => remove(item)} /></View>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={<Empty text="No hay películas registradas." />}
      />

      <Modal visible={open} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setOpen(false)}>
        <ScrollView style={{ backgroundColor: colors.background }} contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ padding: 20, gap: 16 }}>
          <View style={[card, { padding: 18, gap: 8, backgroundColor: colors.surface2 }]}>
            <Text style={{ color: colors.text, fontSize: 26, fontWeight: '900' }}>{editing ? 'Editar película' : 'Agregar película'}</Text>
            <Text style={{ color: colors.muted }}>Sube el poster desde galería o cámara. La duración se guarda internamente en minutos.</Text>
          </View>

          <View style={[card, { padding: 16, gap: 14, backgroundColor: colors.surface }]}>
            <Input label="Título" value={form.title} onChangeText={(value) => setValue('title', value)} />
            <Input label="Sinopsis" value={form.synopsis} onChangeText={(value) => setValue('synopsis', value)} multiline style={{ minHeight: 92, textAlignVertical: 'top', paddingTop: 14 }} />
            <Input label="Género" value={form.genre} onChangeText={(value) => setValue('genre', value)} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}><Input label="Duración horas" value={form.durationHours} onChangeText={(value) => setValue('durationHours', value.replace(/[^0-9]/g, ''))} keyboardType="numeric" /></View>
              <View style={{ flex: 1 }}><Input label="Duración minutos" value={form.durationMinutesOnly} onChangeText={(value) => setValue('durationMinutesOnly', value.replace(/[^0-9]/g, ''))} keyboardType="numeric" /></View>
            </View>
            <Text style={{ color: colors.muted }}>Se mostrará como {formatDuration(durationToMinutes(form.durationHours, form.durationMinutesOnly))}</Text>
            <Input label="Clasificación" value={form.classification} onChangeText={(value) => setValue('classification', value)} />
            <Input label="Estreno (YYYY-MM-DD)" value={form.releaseDate} onChangeText={(value) => setValue('releaseDate', value)} />
            <Input label="Link del trailer de YouTube" value={form.trailerUrl} onChangeText={(value) => setValue('trailerUrl', value)} placeholder="https://www.youtube.com/watch?v=..." autoCapitalize="none" />
            {form.trailerUrl && !isValidYouTubeUrl(form.trailerUrl) ? <Text style={{ color: colors.primary, fontWeight: '800' }}>El link debe ser de YouTube: watch, youtu.be o embed.</Text> : null}
            <StatusSelector value={form.status} onChange={(value) => setValue('status', value)} />
            <CategorySelector value={form.category} onChange={(value) => setValue('category', value)} />
          </View>

          <PosterPicker currentUri={poster?.uri ?? buildImageUrl(editing?.posterUrl)} onPick={() => pickPoster('library')} onCamera={() => pickPoster('camera')} />

          <Button title="Guardar" busy={busy} onPress={save} />
          <Button title="Cancelar" variant="ghost" onPress={() => setOpen(false)} />
        </ScrollView>
      </Modal>
    </>
  );
}

function StatusSelector({ value, onChange }: { value: MovieStatus; onChange: (value: MovieStatus) => void }) {
  return (
    <View style={{ gap: 9 }}>
      <Text style={{ color: colors.text, fontWeight: '800' }}>Estado</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9 }}>
        {movieStatusOptions.map((option) => {
          const selected = value === option.value;
          const meta = getMovieStatusMeta(option.value);
          return (
            <Pressable
              key={option.value}
              onPress={() => onChange(option.value)}
              style={{
                borderRadius: 999,
                paddingHorizontal: 13,
                paddingVertical: 10,
                borderWidth: 1,
                borderColor: selected ? meta.borderColor : colors.border,
                backgroundColor: selected ? meta.backgroundColor : colors.surface2,
              }}
            >
              <Text style={{ color: selected ? meta.color : colors.muted, fontWeight: '900' }}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function CategorySelector({ value, onChange }: { value: MovieCategory; onChange: (value: MovieCategory) => void }) {
  return (
    <View style={{ gap: 9 }}>
      <Text style={{ color: colors.text, fontWeight: '800' }}>Categoría de cartelera</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9 }}>
        {movieCategoryOptions.map((option) => {
          const selected = value === option.value;
          const meta = getAdminMovieCategoryMeta(option.value);
          return (
            <Pressable
              key={option.value}
              onPress={() => onChange(option.value)}
              style={{
                borderRadius: 999,
                paddingHorizontal: 13,
                paddingVertical: 10,
                borderWidth: 1,
                borderColor: selected ? meta.borderColor : colors.border,
                backgroundColor: selected ? meta.backgroundColor : colors.surface2,
              }}
            >
              <Text style={{ color: selected ? meta.color : colors.muted, fontWeight: '900' }}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function PosterPicker({ currentUri, onPick, onCamera }: { currentUri?: string | null; onPick: () => void; onCamera: () => void }) {
  return (
    <View style={[card, { padding: 16, gap: 12, backgroundColor: colors.surface }]}>
      <Text style={{ color: colors.text, fontSize: 18, fontWeight: '900' }}>Poster</Text>
      {currentUri ? <Image source={currentUri} style={{ height: 260, borderRadius: 14, backgroundColor: colors.surface2 }} contentFit="cover" /> : (
        <View style={{ height: 260, borderRadius: 14, backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="image-outline" size={42} color={colors.muted} />
        </View>
      )}
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}><Button title="Elegir poster" variant="dark" onPress={onPick} /></View>
        <View style={{ flex: 1 }}><Button title="Tomar foto del poster" variant="dark" onPress={onCamera} /></View>
      </View>
    </View>
  );
}
