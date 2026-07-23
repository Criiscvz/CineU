import { useEffect, useMemo, useState } from 'react';
import { Link, router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { Button, Empty } from '@/components/ui';
import { useAuth } from '@/context/auth-context';
import { api } from '@/services/api';
import { card, colors } from '@/styles/theme';
import type { Seat } from '@/types';

export default function Seats() {
  const { showtimeId } = useLocalSearchParams<{ showtimeId: string }>();
  const { user } = useAuth();
  const [seats, setSeats] = useState<Seat[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get(`/showtimes/${showtimeId}/seats`).then((response) => setSeats(response.data));
  }, [showtimeId]);

  const rows = useMemo(() => seats.reduce<Record<string, Seat[]>>((all, seat) => {
    (all[seat.row] ??= []).push(seat);
    return all;
  }, {}), [seats]);

  const reserve = async () => {
    if (!user) return;
    setBusy(true);
    try {
      const { data } = await api.post('/reservations', { showtimeId: Number(showtimeId), seatIds: selected });
      router.replace({ pathname: '/confirmation', params: { code: data.reservationCode, total: data.total } });
    } catch (error: any) {
      Alert.alert('No se pudo reservar', error.message);
      api.get(`/showtimes/${showtimeId}/seats`).then((response) => setSeats(response.data));
    } finally {
      setBusy(false);
    }
  };

  if (!user) {
    return (
      <ScrollView style={{ backgroundColor: colors.background }} contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ flexGrow: 1, padding: 20, justifyContent: 'center' }}>
        <View style={[card, { padding: 22, gap: 12, alignItems: 'center', backgroundColor: colors.surface2 }]}>
          <Ionicons name="lock-closed-outline" size={58} color={colors.primary} />
          <Text style={{ color: colors.text, fontSize: 23, fontWeight: '900', textAlign: 'center' }}>Para continuar necesitas iniciar sesión.</Text>
          <Text style={{ color: colors.muted, textAlign: 'center', lineHeight: 21 }}>Inicia sesión o crea una cuenta para seleccionar asientos y confirmar tu reserva.</Text>
          <Link href="/login" asChild><Pressable style={{ backgroundColor: colors.primary, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 20 }}><Text style={{ color: colors.text, fontWeight: '900' }}>Iniciar sesión</Text></Pressable></Link>
          <Link href="/register" style={{ color: colors.muted, fontWeight: '800' }}>Registrarme</Link>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ padding: 20, gap: 18 }}>
      <View style={{ height: 8, borderRadius: 8, backgroundColor: colors.text, boxShadow: '0 6px 20px rgba(255,255,255,.35)' }} />
      <Text style={{ color: colors.muted, textAlign: 'center' }}>PANTALLA</Text>
      {seats.length ? Object.entries(rows).map(([row, list]) => (
        <View key={row} style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
          <Text style={{ color: colors.muted, width: 18 }}>{row}</Text>
          <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 7 }}>
            {list.map((seat) => {
              const chosen = selected.includes(seat.id);
              const off = seat.availability !== 'AVAILABLE';
              return (
                <Pressable key={seat.id} disabled={off} onPress={() => setSelected((current) => chosen ? current.filter((item) => item !== seat.id) : [...current, seat.id])} style={{ width: 28, height: 28, borderRadius: 7, backgroundColor: chosen ? colors.primary : seat.availability === 'OCCUPIED' ? '#555' : seat.availability === 'DISABLED' ? '#222' : colors.surface2, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: colors.text, fontSize: 10 }}>{seat.number}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      )) : <Empty text="Cargando asientos..." />}
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 16 }}>
        <Text style={{ color: colors.muted }}>Libre</Text>
        <Text style={{ color: colors.primary }}>Elegido</Text>
        <Text style={{ color: '#777' }}>Ocupado</Text>
      </View>
      <Button title={`Confirmar ${selected.length} asiento${selected.length === 1 ? '' : 's'}`} disabled={!selected.length} busy={busy} onPress={reserve} />
    </ScrollView>
  );
}
