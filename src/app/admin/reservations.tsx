import { useEffect, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { FlatList, Text, View } from 'react-native';
import { Empty } from '@/components/ui';
import { api } from '@/services/api';
import { card, colors } from '@/styles/theme';

export default function Page() {
  const [data, setData] = useState<any[]>([]);
  useEffect(() => { api.get('/admin/reservations').then((response) => setData(response.data)); }, []);

  return (
    <FlatList
      style={{ backgroundColor: colors.background }}
      contentInsetAdjustmentBehavior="automatic"
      data={data}
      keyExtractor={(item) => String(item.id)}
      contentContainerStyle={{ padding: 18, gap: 12 }}
      ListHeaderComponent={(
        <View style={[card, { padding: 18, gap: 8, backgroundColor: colors.surface2 }]}>
          <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: 'rgba(229,9,20,0.16)', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="ticket-outline" size={24} color={colors.primary} />
          </View>
          <Text style={{ color: colors.text, fontSize: 24, fontWeight: '900' }}>Gestión de reservas</Text>
          <Text style={{ color: colors.muted, lineHeight: 20 }}>Consulta reservas confirmadas, usuarios, salas y asientos seleccionados.</Text>
        </View>
      )}
      renderItem={({ item }) => (
        <View style={[card, { padding: 16, gap: 8, backgroundColor: colors.surface2, overflow: 'hidden' }]}>
          <Text numberOfLines={2} ellipsizeMode="tail" style={{ color: colors.text, fontSize: 18, lineHeight: 22, fontWeight: '900', flexShrink: 1 }}>
            {item.showtime.movie.title}
          </Text>
          <Text selectable numberOfLines={1} ellipsizeMode="tail" style={{ color: colors.primary, fontWeight: '900' }}>{item.reservationCode} · {item.status}</Text>
          <Text numberOfLines={1} ellipsizeMode="tail" style={{ color: colors.muted }}>{item.user.name} · {item.user.email}</Text>
          <Text numberOfLines={1} ellipsizeMode="tail" style={{ color: colors.text }}>{item.showtime.cinema.name} · {item.showtime.showTime}</Text>
          <Text numberOfLines={2} ellipsizeMode="tail" style={{ color: colors.text }}>Asientos: {item.seats.map((seat: any) => `${seat.seat.row}${seat.seat.number}`).join(', ')}</Text>
        </View>
      )}
      ListEmptyComponent={<Empty text="No existen reservas." />}
    />
  );
}
