import { Stack } from 'expo-router/stack';
import { colors } from '@/styles/theme';

export default function AdminLayout() {
  return (
    <Stack
      screenOptions={{
        contentStyle: { backgroundColor: colors.background },
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Administración CineU' }} />
      <Stack.Screen name="movies" options={{ title: 'Películas' }} />
      <Stack.Screen name="showtimes" options={{ title: 'Horarios' }} />
      <Stack.Screen name="cities" options={{ title: 'Ciudades' }} />
      <Stack.Screen name="cinemas" options={{ title: 'Cines' }} />
      <Stack.Screen name="rooms" options={{ title: 'Salas' }} />
      <Stack.Screen name="reservations" options={{ title: 'Reservas' }} />
      <Stack.Screen name="promotions" options={{ title: 'Promociones' }} />
      <Stack.Screen name="comments" options={{ title: 'Comentarios' }} />
    </Stack>
  );
}
