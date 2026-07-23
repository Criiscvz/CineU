import { useCallback, useState } from 'react';
import { Link, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { FlatList, Pressable, Text, View } from 'react-native';
import { MovieCard } from '@/components/movie-card';
import { Empty } from '@/components/ui';
import { useAuth } from '@/context/auth-context';
import { api } from '@/services/api';
import { card, colors } from '@/styles/theme';

export default function Favorites() {
  const { user } = useAuth();
  const [data, setData] = useState<any[]>([]);

  useFocusEffect(useCallback(() => {
    if (!user) return;
    api.get('/favorites').then((response) => setData(response.data)).catch(() => setData([]));
  }, [user]));

  if (!user) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, padding: 20, justifyContent: 'center' }}>
        <View style={[card, { padding: 22, gap: 12, alignItems: 'center', backgroundColor: colors.surface2 }]}>
          <Ionicons name="heart-outline" size={58} color={colors.primary} />
          <Text style={{ color: colors.text, fontSize: 23, fontWeight: '900', textAlign: 'center' }}>Guarda tus películas favoritas</Text>
          <Text style={{ color: colors.muted, textAlign: 'center', lineHeight: 21 }}>Para usar favoritos necesitas iniciar sesión.</Text>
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
      numColumns={2}
      columnWrapperStyle={{ gap: 14 }}
      contentContainerStyle={{ padding: 18, gap: 18 }}
      renderItem={({ item }) => <MovieCard movie={item.movie} />}
      ListEmptyComponent={<Empty text="Aún no tienes películas favoritas." />}
    />
  );
}
