import { useEffect, useState } from 'react';
import { Alert, FlatList, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '@/services/api';
import { Button, Empty, Input } from '@/components/ui';
import { card, colors } from '@/styles/theme';

type Field = { key: string; label: string; placeholder?: string };
type Props = {
  resource: string;
  publicPath?: string;
  fields: Field[];
  titleOf: (item: any) => string;
  defaults?: Record<string, string>;
  title: string;
  subtitle: string;
  createLabel: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
};

export function AdminResource({ resource, publicPath, fields, titleOf, defaults = {}, title, subtitle, createLabel, icon }: Props) {
  const [data, setData] = useState<any[]>([]);
  const [form, setForm] = useState<Record<string, string>>(defaults);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<number>();
  const [message, setMessage] = useState('');

  const load = () => api.get(publicPath ?? `/${resource}`).then((response) => setData(response.data));
  useEffect(() => { load(); }, []);

  const save = async () => {
    try {
      if (editing) await api.put(`/admin/${resource}/${editing}`, form);
      else await api.post(`/admin/${resource}`, form);
      setOpen(false);
      setEditing(undefined);
      setForm(defaults);
      setMessage(editing ? 'Registro actualizado correctamente.' : 'Registro creado correctamente.');
      load();
    } catch (error: any) {
      Alert.alert('Revisa los datos', error.message);
    }
  };

  const remove = (id: number) => Alert.alert('Eliminar', 'Esta acción no se puede deshacer.', [
    { text: 'Cancelar' },
    {
      text: 'Eliminar',
      style: 'destructive',
      onPress: () => api.delete(`/admin/${resource}/${id}`).then(() => { setMessage('Registro eliminado correctamente.'); load(); }).catch((error) => Alert.alert('No se pudo eliminar', error.message)),
    },
  ]);

  const startCreate = () => {
    setEditing(undefined);
    setForm(defaults);
    setOpen(true);
  };

  const startEdit = (item: any) => {
    setEditing(item.id);
    setForm(Object.fromEntries(fields.map((field) => [field.key, String(item[field.key] ?? '')])));
    setOpen(true);
  };

  return (
    <>
      <FlatList
        style={{ backgroundColor: colors.background }}
        contentInsetAdjustmentBehavior="automatic"
        data={data}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: 18, gap: 14 }}
        ListHeaderComponent={(
          <View style={{ gap: 14 }}>
            <View style={[card, { padding: 18, gap: 10, backgroundColor: colors.surface2 }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: 'rgba(229,9,20,0.16)', alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name={icon} size={24} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.text, fontSize: 24, fontWeight: '900' }}>{title}</Text>
                  <Text style={{ color: colors.muted, lineHeight: 20 }}>{subtitle}</Text>
                </View>
              </View>
              {message ? <Text style={{ color: colors.success, fontWeight: '800' }}>{message}</Text> : null}
              <Button title={createLabel} onPress={startCreate} />
            </View>
            <Text style={{ color: colors.text, fontSize: 18, fontWeight: '900' }}>Listado</Text>
          </View>
        )}
        renderItem={({ item }) => (
          <View style={[card, { padding: 16, gap: 12, backgroundColor: colors.surface2 }]}>
            <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
              <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={icon} size={20} color={colors.primary} />
              </View>
              <View style={{ flex: 1, gap: 5 }}>
                <Text numberOfLines={2} ellipsizeMode="tail" style={{ color: colors.text, fontWeight: '900', fontSize: 17, lineHeight: 21, flexShrink: 1 }}>
                  {titleOf(item)}
                </Text>
                <Text numberOfLines={2} style={{ color: colors.muted, lineHeight: 19 }}>{preview(item, fields)}</Text>
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}><Button title="Editar" variant="dark" onPress={() => startEdit(item)} /></View>
              <View style={{ flex: 1 }}><Button title="Eliminar" variant="ghost" onPress={() => remove(item.id)} /></View>
            </View>
          </View>
        )}
        ListEmptyComponent={<Empty text="No hay registros." />}
      />
      <Modal visible={open} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setOpen(false)}>
        <ScrollView contentInsetAdjustmentBehavior="automatic" style={{ backgroundColor: colors.background }} contentContainerStyle={{ padding: 20, gap: 16 }}>
          <View style={[card, { padding: 18, gap: 10, backgroundColor: colors.surface2 }]}>
            <Text style={{ color: colors.text, fontSize: 26, fontWeight: '900' }}>{editing ? 'Editar registro' : createLabel}</Text>
            <Text style={{ color: colors.muted }}>{subtitle}</Text>
          </View>
          <View style={[card, { padding: 16, gap: 14, backgroundColor: colors.surface }]}>
            {fields.map((field) => (
              <Input key={field.key} label={field.label} placeholder={field.placeholder} value={form[field.key] ?? ''} onChangeText={(value) => setForm((current) => ({ ...current, [field.key]: value }))} />
            ))}
          </View>
          <Button title="Guardar" onPress={save} />
          <Button title="Cancelar" variant="ghost" onPress={() => setOpen(false)} />
        </ScrollView>
      </Modal>
    </>
  );
}

function preview(item: any, fields: Field[]) {
  return fields
    .slice(0, 4)
    .map((field) => `${field.label}: ${String(item[field.key] ?? '—')}`)
    .join(' · ');
}
