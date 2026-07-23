import { useCallback, useState } from 'react';
import { Link, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Alert, FlatList, Pressable, Text, View } from 'react-native';
import { MovieCategoryBadge } from '@/components/movie-category-badge';
import { Button, Empty } from '@/components/ui';
import { useAuth } from '@/context/auth-context';
import { api } from '@/services/api';
import { card, colors } from '@/styles/theme';

export default function Reservations() {
  const { user } = useAuth();
  const [data, setData] = useState<any[]>([]);
  const load = () => api.get('/reservations/my').then((response) => setData(response.data));

  useFocusEffect(useCallback(() => {
    if (user) load().catch(() => setData([]));
  }, [user]));

  const cancel = (id: number) => Alert.alert('Cancelar reserva', '¿Seguro que deseas cancelarla?', [
    { text: 'No' },
    { text: 'Sí, cancelar', style: 'destructive', onPress: () => api.put(`/reservations/${id}/cancel`).then(load) },
  ]);

  if (!user) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, padding: 20, justifyContent: 'center' }}>
        <View style={[card, { padding: 22, gap: 12, alignItems: 'center', backgroundColor: colors.surface2 }]}>
          <Ionicons name="ticket-outline" size={58} color={colors.primary} />
          <Text style={{ color: colors.text, fontSize: 23, fontWeight: '900', textAlign: 'center' }}>Historial de reservas</Text>
          <Text style={{ color: colors.muted, textAlign: 'center', lineHeight: 21 }}>Para ver tus reservas necesitas iniciar sesión.</Text>
          <Link href="/login" asChild><Pressable style={{ backgroundColor: colors.primary, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 20 }}><Text style={{ color: colors.text, fontWeight: '900' }}>Iniciar sesión</Text></Pressable></Link>
        </View>
      </View>
    );
  }

  return (
    <FlatList
      style={{ backgroundColor: colors.background }}
      contentInsetAdjustmentBehavior="automatic"
      data={data}
      keyExtractor={(item) => String(item.id)}
      contentContainerStyle={{ padding: 18, gap: 14 }}
      renderItem={({ item }) => (
        <View style={[card, { padding: 17, gap: 8, backgroundColor: colors.surface, overflow: 'hidden' }]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12, minWidth: 0 }}>
            <View style={{ flex: 1, gap: 6, minWidth: 0 }}>
              <MovieCategoryBadge category={item.showtime.movie.category} compact />
              <Text numberOfLines={2} ellipsizeMode="tail" style={{ color: colors.text, fontSize: 18, lineHeight: 22, fontWeight: '900', flexShrink: 1 }}>
                {item.showtime.movie.title}
              </Text>
            </View>
            <Text numberOfLines={1} style={{ color: item.status === 'CONFIRMED' ? colors.success : colors.muted, fontWeight: '800', flexShrink: 0 }}>{item.status}</Text>
          </View>
          <Text selectable style={{ color: colors.primary, fontWeight: '900' }}>{item.reservationCode}</Text>
          <Text numberOfLines={1} ellipsizeMode="tail" style={{ color: colors.muted }}>{item.showtime.cinema.name} · {item.showtime.room.name}</Text>
          <Text style={{ color: colors.text }}>{new Date(item.showtime.showDate).toLocaleDateString('es-EC')} · {item.showtime.showTime}</Text>
          <Text numberOfLines={2} ellipsizeMode="tail" style={{ color: colors.text }}>Asientos: {item.seats.map((seat: any) => `${seat.seat.row}${seat.seat.number}`).join(', ')}</Text>
          {item.status === 'CONFIRMED' ? <Button title="Cancelar reserva" variant="ghost" onPress={() => cancel(item.id)} /> : null}
        </View>
      )}
      ListEmptyComponent={<Empty text="Todavía no has realizado reservas." />}
    />
  );
}
