import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/styles/theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const tabIcon = (name: IconName) => ({ color, size }: { color: string; size: number }) => (
  <Ionicons name={name} color={color} size={size} />
);

export default function UserTabs() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerShadowVisible: false,
        tabBarStyle: { backgroundColor: '#101010', borderTopColor: colors.border, height: 66 },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Cartelera', tabBarIcon: tabIcon('film-outline') }} />
      <Tabs.Screen name="favorites" options={{ title: 'Favoritos', tabBarIcon: tabIcon('heart-outline') }} />
      <Tabs.Screen name="reservations" options={{ title: 'Reservas', tabBarIcon: tabIcon('ticket-outline') }} />
      <Tabs.Screen name="promotions" options={{ title: 'Promos', tabBarIcon: tabIcon('pricetag-outline') }} />
      <Tabs.Screen name="profile" options={{ title: 'Perfil', tabBarIcon: tabIcon('person-circle-outline') }} />
    </Tabs>
  );
}
