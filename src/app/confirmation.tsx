import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScrollView, Text, View } from 'react-native';
import { Button } from '@/components/ui';
import { card, colors } from '@/styles/theme';

export default function Confirmation() {
  const { code, total } = useLocalSearchParams();
  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ flexGrow: 1, padding: 24, justifyContent: 'center', gap: 20 }}>
      <View style={[card, { padding: 28, alignItems: 'center', gap: 15, backgroundColor: colors.surface2 }]}>
        <Ionicons name="checkmark-circle-outline" size={68} color={colors.primary} />
        <Text style={{ color: colors.text, fontSize: 28, fontWeight: '900' }}>Reserva lista</Text>
        <Text style={{ color: colors.muted, textAlign: 'center' }}>Presenta este código al ingresar a la sala.</Text>
        <Text selectable style={{ color: colors.primary, fontSize: 24, fontWeight: '900', letterSpacing: 1 }}>{code}</Text>
        <Text style={{ color: colors.text, fontWeight: '700' }}>Total: ${total}</Text>
      </View>
      <Button title="Ver mis reservas" onPress={() => router.replace('/(user)/reservations')} />
      <Button title="Volver a cartelera" variant="ghost" onPress={() => router.replace('/(user)')} />
    </ScrollView>
  );
}
