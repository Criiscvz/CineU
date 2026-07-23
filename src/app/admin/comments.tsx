import { useEffect, useState } from 'react';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { Alert, FlatList, Pressable, Text, View } from 'react-native';
import { Empty } from '@/components/ui';
import { api, toAbsoluteUrl } from '@/services/api';
import { card, colors } from '@/styles/theme';
import type { Comment } from '@/types';

export default function AdminComments() {
  const [comments, setComments] = useState<Comment[]>([]);
  const load = () => api.get('/admin/comments').then((response) => setComments(response.data));

  useEffect(() => { load().catch(() => {}); }, []);

  const remove = (id: number) => {
    Alert.alert('Eliminar comentario', 'Esta acción no se puede deshacer.', [
      { text: 'Cancelar' },
      { text: 'Eliminar', style: 'destructive', onPress: () => api.delete(`/admin/comments/${id}`).then(load).catch((error) => Alert.alert('No se pudo eliminar', error.message)) },
    ]);
  };

  return (
    <FlatList
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: colors.background }}
      data={comments}
      keyExtractor={(item) => String(item.id)}
      contentContainerStyle={{ padding: 18, gap: 12 }}
      ListHeaderComponent={(
        <View style={[card, { padding: 18, gap: 8, backgroundColor: colors.surface2 }]}>
          <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: 'rgba(229,9,20,0.16)', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="chatbubbles-outline" size={24} color={colors.primary} />
          </View>
          <Text style={{ color: colors.text, fontSize: 24, fontWeight: '900' }}>Gestión de comentarios</Text>
          <Text style={{ color: colors.muted, lineHeight: 20 }}>Revisa experiencias, imágenes y ubicaciones compartidas por usuarios.</Text>
        </View>
      )}
      ListEmptyComponent={<Empty text="No hay comentarios registrados." />}
      renderItem={({ item }) => (
        <View style={[card, { padding: 16, gap: 10, backgroundColor: colors.surface2 }]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={{ color: colors.text, fontSize: 17, fontWeight: '900' }}>{item.user?.name ?? 'Usuario'}</Text>
              <Text selectable style={{ color: colors.muted, fontSize: 12 }}>{item.user?.email}</Text>
              <Text numberOfLines={2} ellipsizeMode="tail" style={{ color: colors.primary, fontWeight: '800', lineHeight: 19, flexShrink: 1 }}>
                {item.movie?.title ?? item.cinema?.name ?? 'Comentario general'}
              </Text>
            </View>
            <Pressable onPress={() => remove(item.id)} style={{ padding: 9 }}>
              <Ionicons name="trash-outline" size={22} color={colors.primary} />
            </Pressable>
          </View>
          <Text style={{ color: '#E0E0E0', lineHeight: 21 }}>{item.comment}</Text>
          <Text style={{ color: colors.muted, fontSize: 12 }}>{new Date(item.createdAt).toLocaleString()} {item.locationText ? `· ${item.locationText}` : ''}</Text>
          {item.imageUrl ? <Image source={toAbsoluteUrl(item.imageUrl)} style={{ height: 180, borderRadius: 14, backgroundColor: colors.surface }} contentFit="cover" /> : null}
        </View>
      )}
    />
  );
}
