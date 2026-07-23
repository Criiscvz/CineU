import { useEffect, useState } from 'react';
import { Image } from 'expo-image';
import { FlatList, Text, View } from 'react-native';
import { Empty } from '@/components/ui';
import { api, toAbsoluteUrl } from '@/services/api';
import { card, colors } from '@/styles/theme';

export default function Promotions() {
  const [data, setData] = useState<any[]>([]);
  useEffect(() => {
    api.get('/promotions').then((response) => setData(response.data));
  }, []);

  return (
    <FlatList
      style={{ backgroundColor: colors.background }}
      contentInsetAdjustmentBehavior="automatic"
      data={data}
      keyExtractor={(item) => String(item.id)}
      contentContainerStyle={{ padding: 18, gap: 16 }}
      renderItem={({ item }) => (
        <View style={[card, { backgroundColor: colors.surface2 }]}>
          <Image source={toAbsoluteUrl(item.imageUrl)} style={{ height: 180, backgroundColor: colors.surface }} />
          <View style={{ padding: 16, gap: 8 }}>
            <Text style={{ color: colors.text, fontSize: 21, fontWeight: '900' }}>{item.title}</Text>
            <Text style={{ color: colors.muted, lineHeight: 20 }}>{item.description}</Text>
            <Text style={{ color: colors.primary, fontWeight: '700' }}>Válido hasta {new Date(item.endDate).toLocaleDateString('es-EC')}</Text>
          </View>
        </View>
      )}
      ListEmptyComponent={<Empty text="No hay promociones activas." />}
    />
  );
}
