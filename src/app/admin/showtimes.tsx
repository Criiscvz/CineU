import { useEffect, useMemo, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Alert, FlatList, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { Button, Empty, Input } from '@/components/ui';
import { api } from '@/services/api';
import { card, colors } from '@/styles/theme';
import type { Movie, Showtime } from '@/types';

type City = { id: number; name: string };
type Cinema = { id: number; name: string; cityId: number; city?: City };
type Room = { id: number; name: string; cinemaId: number; roomType: string; cinema?: Cinema };
type ShowtimeForm = {
  movieId: string;
  cityId: string;
  cinemaId: string;
  roomId: string;
  showDate: string;
  showTime: string;
  price: string;
  language: string;
  format: string;
  status: 'ACTIVE' | 'INACTIVE';
};

const emptyForm: ShowtimeForm = {
  movieId: '',
  cityId: '',
  cinemaId: '',
  roomId: '',
  showDate: new Date().toISOString().slice(0, 10),
  showTime: '19:00',
  price: '7.50',
  language: 'Español',
  format: '2D',
  status: 'ACTIVE',
};

const languages = ['Español', 'Subtitulada', 'Inglés'];
const formats = ['2D', '3D', 'VIP', 'XD'];
const statuses: { label: string; value: 'ACTIVE' | 'INACTIVE' }[] = [
  { label: 'Activo', value: 'ACTIVE' },
  { label: 'Inactivo', value: 'INACTIVE' },
];

export default function ShowtimesAdmin() {
  const [showtimes, setShowtimes] = useState<Showtime[]>([]);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [cinemas, setCinemas] = useState<Cinema[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [form, setForm] = useState<ShowtimeForm>(emptyForm);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);
  const [message, setMessage] = useState('');

  const load = async () => {
    const [showtimesResponse, moviesResponse, citiesResponse, cinemasResponse, roomsResponse] = await Promise.all([
      api.get('/admin/showtimes'),
      api.get('/admin/movies'),
      api.get('/cities'),
      api.get('/cinemas'),
      api.get('/rooms'),
    ]);
    setShowtimes(showtimesResponse.data);
    setMovies(moviesResponse.data);
    setCities(citiesResponse.data);
    setCinemas(cinemasResponse.data);
    setRooms(roomsResponse.data);
  };

  useEffect(() => { load().catch(() => setMessage('No se pudo cargar la cartelera.')); }, []);

  const filteredCinemas = useMemo(() => cinemas.filter((cinema) => !form.cityId || String(cinema.cityId) === form.cityId), [cinemas, form.cityId]);
  const filteredRooms = useMemo(() => rooms.filter((room) => !form.cinemaId || String(room.cinemaId) === form.cinemaId), [rooms, form.cinemaId]);

  const setValue = (key: keyof ShowtimeForm, value: string) => {
    setForm((current) => {
      const next = { ...current, [key]: value };
      if (key === 'cityId') {
        next.cinemaId = '';
        next.roomId = '';
      }
      if (key === 'cinemaId') next.roomId = '';
      return next;
    });
  };

  const startCreate = () => {
    setEditing(null);
    setForm({
      ...emptyForm,
      movieId: movies[0] ? String(movies[0].id) : '',
      cityId: cities[0] ? String(cities[0].id) : '',
    });
    setOpen(true);
  };

  const startEdit = (item: Showtime) => {
    const cinema = cinemas.find((value) => value.id === item.cinemaId);
    setEditing(item.id);
    setForm({
      movieId: String(item.movieId),
      cityId: cinema?.cityId ? String(cinema.cityId) : '',
      cinemaId: String(item.cinemaId),
      roomId: String(item.roomId),
      showDate: item.showDate?.slice(0, 10) || new Date().toISOString().slice(0, 10),
      showTime: item.showTime,
      price: String(item.price),
      language: item.language,
      format: item.format,
      status: item.status,
    });
    setOpen(true);
  };

  const save = async () => {
    if (!form.movieId || !form.cinemaId || !form.roomId || !form.showDate || !form.showTime || !form.price) {
      Alert.alert('Revisa los datos', 'Selecciona película, ciudad, cine, sala, fecha, hora y precio.');
      return;
    }
    const payload = {
      movieId: form.movieId,
      cinemaId: form.cinemaId,
      roomId: form.roomId,
      showDate: form.showDate,
      showTime: form.showTime,
      price: form.price,
      language: form.language,
      format: form.format,
      status: form.status,
    };

    try {
      if (editing) await api.put(`/admin/showtimes/${editing}`, payload);
      else await api.post('/admin/showtimes', payload);
      setOpen(false);
      setEditing(null);
      setMessage(editing ? 'Horario actualizado correctamente.' : 'Horario creado correctamente.');
      await load();
    } catch (error: any) {
      Alert.alert('No se pudo guardar', error.message);
    }
  };

  const remove = (item: Showtime) => Alert.alert('Eliminar horario', 'Esta acción no se puede deshacer.', [
    { text: 'Cancelar' },
    { text: 'Eliminar', style: 'destructive', onPress: () => api.delete(`/admin/showtimes/${item.id}`).then(() => { setMessage('Horario eliminado correctamente.'); load(); }).catch((error) => Alert.alert('No se pudo eliminar', error.message)) },
  ]);

  return (
    <>
      <FlatList
        style={{ backgroundColor: colors.background }}
        contentInsetAdjustmentBehavior="automatic"
        data={showtimes}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: 18, gap: 14 }}
        ListHeaderComponent={(
          <View style={{ gap: 14 }}>
            <View style={[card, { padding: 18, gap: 10, backgroundColor: colors.surface2 }]}>
              <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: 'rgba(229,9,20,0.16)', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="calendar-outline" size={24} color={colors.primary} />
              </View>
              <Text style={{ color: colors.text, fontSize: 24, fontWeight: '900' }}>Cartelera y horarios</Text>
              <Text style={{ color: colors.muted, lineHeight: 20 }}>Configura funciones usando selectores, sin escribir IDs manuales.</Text>
              {message ? <Text style={{ color: colors.success, fontWeight: '800' }}>{message}</Text> : null}
              <Button title="Agregar horario" onPress={startCreate} />
            </View>
            <Text style={{ color: colors.text, fontSize: 18, fontWeight: '900' }}>Listado</Text>
          </View>
        )}
        renderItem={({ item }) => (
          <View style={[card, { padding: 16, gap: 12, backgroundColor: colors.surface2 }]}>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ width: 40, height: 40, borderRadius: 14, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="time-outline" size={21} color={colors.primary} />
              </View>
              <View style={{ flex: 1, gap: 5 }}>
                <Text numberOfLines={2} ellipsizeMode="tail" style={{ color: colors.text, fontWeight: '900', fontSize: 17, lineHeight: 21, flexShrink: 1 }}>
                  {item.movie?.title ?? 'Película'} · {item.showTime}
                </Text>
                <Text style={{ color: colors.muted }}>{item.cinema?.name} · {item.room?.name}</Text>
                <Text style={{ color: colors.primary, fontWeight: '900' }}>{new Date(item.showDate).toLocaleDateString('es-EC')} · {item.language} · {item.format} · ${item.price}</Text>
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}><Button title="Editar" variant="dark" onPress={() => startEdit(item)} /></View>
              <View style={{ flex: 1 }}><Button title="Eliminar" variant="ghost" onPress={() => remove(item)} /></View>
            </View>
          </View>
        )}
        ListEmptyComponent={<Empty text="No hay horarios registrados." />}
      />

      <Modal visible={open} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setOpen(false)}>
        <ScrollView style={{ backgroundColor: colors.background }} contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ padding: 20, gap: 16 }}>
          <View style={[card, { padding: 18, gap: 8, backgroundColor: colors.surface2 }]}>
            <Text style={{ color: colors.text, fontSize: 26, fontWeight: '900' }}>{editing ? 'Editar horario' : 'Agregar horario'}</Text>
            <Text style={{ color: colors.muted }}>Elige película, ciudad, cine y sala desde listas registradas.</Text>
          </View>

          <View style={[card, { padding: 16, gap: 14, backgroundColor: colors.surface }]}>
            <OptionSelector label="Película" value={form.movieId} options={movies.map((movie) => ({ value: String(movie.id), label: movie.title }))} onChange={(value) => setValue('movieId', value)} empty="No hay películas registradas." />
            <OptionSelector label="Ciudad" value={form.cityId} options={cities.map((city) => ({ value: String(city.id), label: city.name }))} onChange={(value) => setValue('cityId', value)} empty="No hay ciudades registradas." />
            <OptionSelector label="Cine" value={form.cinemaId} options={filteredCinemas.map((cinema) => ({ value: String(cinema.id), label: cinema.name }))} onChange={(value) => setValue('cinemaId', value)} empty="No hay cines para esta ciudad." />
            <OptionSelector label="Sala" value={form.roomId} options={filteredRooms.map((room) => ({ value: String(room.id), label: `${room.name} · ${room.roomType}` }))} onChange={(value) => setValue('roomId', value)} empty="No hay salas para este cine." />
            <Input label="Fecha (YYYY-MM-DD)" value={form.showDate} onChangeText={(value) => setValue('showDate', value)} />
            <Input label="Hora (HH:mm)" value={form.showTime} onChangeText={(value) => setValue('showTime', value)} />
            <Input label="Precio" value={form.price} onChangeText={(value) => setValue('price', value.replace(/[^0-9.]/g, ''))} keyboardType="decimal-pad" />
            <OptionSelector label="Idioma" value={form.language} options={languages.map((value) => ({ value, label: value }))} onChange={(value) => setValue('language', value)} />
            <OptionSelector label="Formato" value={form.format} options={formats.map((value) => ({ value, label: value }))} onChange={(value) => setValue('format', value)} />
            <OptionSelector label="Estado del horario" value={form.status} options={statuses.map((item) => ({ value: item.value, label: item.label }))} onChange={(value) => setValue('status', value)} />
          </View>

          <Button title="Guardar" onPress={save} />
          <Button title="Cancelar" variant="ghost" onPress={() => setOpen(false)} />
        </ScrollView>
      </Modal>
    </>
  );
}

function OptionSelector({ label, value, options, onChange, empty }: { label: string; value: string; options: { value: string; label: string }[]; onChange: (value: string) => void; empty?: string }) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ color: colors.text, fontWeight: '800' }}>{label}</Text>
      {options.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {options.map((option) => {
            const selected = value === option.value;
            return (
              <Pressable key={option.value} onPress={() => onChange(option.value)} style={{ maxWidth: 240, borderRadius: 999, paddingHorizontal: 13, paddingVertical: 10, backgroundColor: selected ? colors.primary : colors.surface2, borderWidth: 1, borderColor: selected ? colors.primary : colors.border, overflow: 'hidden' }}>
                <Text numberOfLines={1} ellipsizeMode="tail" style={{ color: colors.text, fontWeight: '900', flexShrink: 1 }}>{option.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : <Text style={{ color: colors.muted }}>{empty ?? 'No hay opciones disponibles.'}</Text>}
    </View>
  );
}
