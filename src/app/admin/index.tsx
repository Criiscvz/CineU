import { useEffect, useState } from 'react';
import { Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useAuth } from '@/context/auth-context';
import { Button } from '@/components/ui';
import { api } from '@/services/api';
import { card, colors } from '@/styles/theme';

type StatKey = 'movies' | 'showtimes' | 'reservations' | 'comments' | 'activePromotions';
type Stats = Record<StatKey, number>;

const managementItems = [
  { path: 'movies', title: 'Películas', desc: 'Crear y editar películas', icon: 'film-outline' },
  { path: 'showtimes', title: 'Cartelera / Horarios', desc: 'Funciones, precios y formatos', icon: 'calendar-outline' },
  { path: 'cities', title: 'Ciudades', desc: 'Cobertura de CineU', icon: 'location-outline' },
  { path: 'cinemas', title: 'Cines', desc: 'Sucursales y direcciones', icon: 'business-outline' },
  { path: 'rooms', title: 'Salas', desc: 'Tipos y distribución', icon: 'albums-outline' },
  { path: 'reservations', title: 'Reservas', desc: 'Actividad de usuarios', icon: 'ticket-outline' },
  { path: 'promotions', title: 'Promociones', desc: 'Campañas vigentes', icon: 'pricetag-outline' },
  { path: 'comments', title: 'Comentarios', desc: 'Moderación y fotos', icon: 'chatbubbles-outline' },
] as const;

const statLabels: { key: StatKey; label: string; icon: React.ComponentProps<typeof Ionicons>['name'] }[] = [
  { key: 'movies', label: 'Total de películas', icon: 'film-outline' },
  { key: 'showtimes', label: 'Total de horarios', icon: 'calendar-outline' },
  { key: 'reservations', label: 'Total de reservas', icon: 'ticket-outline' },
  { key: 'comments', label: 'Total de comentarios', icon: 'chatbubbles-outline' },
  { key: 'activePromotions', label: 'Promociones activas', icon: 'flame-outline' },
];

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState<Stats>({ movies: 0, showtimes: 0, reservations: 0, comments: 0, activePromotions: 0 });

  useEffect(() => {
    api.get('/admin/stats').then((response) => setStats(response.data)).catch(() => {});
  }, []);

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ padding: 18, gap: 22 }}>
      <View style={[card, { padding: 20, gap: 10, backgroundColor: colors.surface2 }]}>
        <Text style={{ color: colors.muted, fontWeight: '700' }}>Hola, {user?.name}</Text>
        <Text style={{ color: colors.text, fontSize: 31, fontWeight: '900' }}>Panel de administración</Text>
        <Text style={{ color: '#D0D0D0', lineHeight: 20 }}>Gestiona la cartelera, salas, reservas y promociones de CineU.</Text>
      </View>

      <View style={{ gap: 12 }}>
        <Text style={{ color: colors.text, fontSize: 21, fontWeight: '900' }}>Estadísticas</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {statLabels.map((stat) => (
            <View key={stat.key} style={[card, { width: '48%', padding: 15, gap: 10, backgroundColor: colors.surface }]}>
              <Ionicons name={stat.icon} size={24} color={colors.primary} />
              <Text style={{ color: colors.primary, fontSize: 30, fontWeight: '900', fontVariant: ['tabular-nums'] }}>{stats[stat.key]}</Text>
              <Text style={{ color: colors.muted, fontWeight: '800', lineHeight: 18 }}>{stat.label}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={{ gap: 12 }}>
        <Text style={{ color: colors.text, fontSize: 21, fontWeight: '900' }}>Accesos rápidos</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {managementItems.map((item) => (
            <Link key={item.path} href={`/admin/${item.path}` as any} asChild>
              <Pressable style={({ pressed }) => ([card, { width: '48%', minHeight: 158, padding: 16, gap: 12, justifyContent: 'space-between', backgroundColor: colors.surface2, opacity: pressed ? 0.78 : 1 }])}>
                <View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: 'rgba(229,9,20,0.16)', alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name={item.icon} size={25} color={colors.primary} />
                </View>
                <View style={{ gap: 5 }}>
                  <Text style={{ color: colors.text, fontSize: 17, fontWeight: '900' }}>{item.title}</Text>
                  <Text style={{ color: colors.muted, fontSize: 12, lineHeight: 17 }}>{item.desc}</Text>
                </View>
                <Text style={{ color: colors.primary, fontWeight: '900' }}>Abrir módulo</Text>
              </Pressable>
            </Link>
          ))}
        </View>
      </View>

      <Button title="Cerrar sesión" variant="ghost" onPress={logout} />
    </ScrollView>
  );
}
