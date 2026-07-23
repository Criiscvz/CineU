import { useEffect, useState } from 'react';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { Button, Input } from '@/components/ui';
import { useAuth } from '@/context/auth-context';
import { toAbsoluteUrl, uploadMultipart } from '@/services/api';
import { card, colors } from '@/styles/theme';
import type { User } from '@/types';

type PickedImage = { uri: string; name: string; type: string };

export default function Profile() {
  const { user, logout, setSessionUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState('');
  const [photo, setPhoto] = useState<PickedImage | null>(null);
  const [form, setForm] = useState({
    name: user?.name ?? '',
    avatarUrl: user?.avatarUrl ?? '',
    phone: user?.phone ?? '',
    city: user?.city ?? '',
    bio: user?.bio ?? '',
    favoriteGenres: user?.favoriteGenres ?? '',
  });

  useEffect(() => {
    setForm({
      name: user?.name ?? '',
      avatarUrl: user?.avatarUrl ?? '',
      phone: user?.phone ?? '',
      city: user?.city ?? '',
      bio: user?.bio ?? '',
      favoriteGenres: user?.favoriteGenres ?? '',
    });
  }, [user]);

  if (!user) {
    return (
      <ScrollView style={{ backgroundColor: colors.background }} contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ flexGrow: 1, padding: 20, justifyContent: 'center', gap: 16 }}>
        <View style={[card, { padding: 22, gap: 12, alignItems: 'center', backgroundColor: colors.surface2 }]}>
          <Ionicons name="person-circle-outline" size={64} color={colors.primary} />
          <Text style={{ color: colors.text, fontSize: 24, fontWeight: '900', textAlign: 'center' }}>Tu perfil te espera</Text>
          <Text style={{ color: colors.muted, textAlign: 'center', lineHeight: 21 }}>Para editar tu perfil, ver reservas y guardar favoritos necesitas iniciar sesión.</Text>
          <Link href="/login" asChild><Pressable style={{ backgroundColor: colors.primary, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 20 }}><Text style={{ color: colors.text, fontWeight: '900' }}>Iniciar sesión</Text></Pressable></Link>
          <Link href="/register" style={{ color: colors.muted, fontWeight: '800' }}>Crear cuenta</Link>
        </View>
      </ScrollView>
    );
  }

  const setValue = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));

  const pickImage = async (source: 'camera' | 'library') => {
    const permission = source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permiso requerido', source === 'camera' ? 'No se pudo abrir la cámara.' : 'No se pudo abrir la galería.');
      return;
    }
    const result = source === 'camera'
      ? await ImagePicker.launchCameraAsync({ allowsEditing: true, aspect: [1, 1], quality: 0.75 })
      : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.75 });
    if (result.canceled) return;
    const asset = result.assets[0];
    setPhoto({ uri: asset.uri, name: asset.fileName ?? `avatar-${Date.now()}.jpg`, type: asset.mimeType ?? 'image/jpeg' });
  };

  const save = async () => {
    setBusy(true);
    setSuccess('');
    try {
      const updated = await uploadMultipart<User>('/users/profile', form, photo ?? undefined, 'put');
      setSessionUser(updated);
      setEditing(false);
      setPhoto(null);
      setSuccess('Perfil actualizado correctamente.');
    } catch (error: any) {
      Alert.alert('No se pudo guardar', error.message);
    } finally {
      setBusy(false);
    }
  };

  const avatar = photo?.uri ?? toAbsoluteUrl(user.avatarUrl);
  const initial = user.name?.trim()?.[0]?.toUpperCase() ?? 'U';

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ padding: 20, gap: 18 }}>
      <View style={[card, { padding: 24, alignItems: 'center', gap: 10, backgroundColor: colors.surface2 }]}>
        <View style={{ width: 100, height: 100, borderRadius: 50, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
          {avatar ? <Image source={avatar} style={{ width: '100%', height: '100%' }} contentFit="cover" /> : <Text style={{ color: colors.text, fontSize: 38, fontWeight: '900' }}>{initial}</Text>}
        </View>
        <Text style={{ color: colors.text, fontSize: 24, fontWeight: '900', textAlign: 'center' }}>{user.name}</Text>
        <Text selectable style={{ color: colors.muted }}>{user.email}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
          <Ionicons name="shield-checkmark-outline" size={17} color={colors.primary} />
          <Text style={{ color: colors.primary, fontWeight: '900' }}>{user.role}</Text>
        </View>
        {user.bio ? <Text style={{ color: '#D6D6D6', textAlign: 'center', lineHeight: 20 }}>{user.bio}</Text> : null}
      </View>

      {success ? <Text style={{ color: colors.success, textAlign: 'center', fontWeight: '800' }}>{success}</Text> : null}

      {!editing ? (
        <View style={[card, { padding: 16, gap: 12, backgroundColor: colors.surface }]}>
          <Info label="Ciudad" value={user.city} icon="location-outline" />
          <Info label="Teléfono" value={user.phone} icon="call-outline" />
          <Info label="Géneros favoritos" value={user.favoriteGenres} icon="film-outline" />
          <Button title="Editar perfil" onPress={() => setEditing(true)} />
        </View>
      ) : (
        <View style={[card, { padding: 16, gap: 12, backgroundColor: colors.surface }]}>
          <Input label="Nombre" value={form.name} onChangeText={(value) => setValue('name', value)} />
          <Input label="Ciudad" value={form.city} onChangeText={(value) => setValue('city', value)} />
          <Input label="Teléfono (opcional)" value={form.phone} onChangeText={(value) => setValue('phone', value)} keyboardType="phone-pad" />
          <Input label="Bio corta" value={form.bio} onChangeText={(value) => setValue('bio', value)} multiline style={{ minHeight: 82, textAlignVertical: 'top', paddingTop: 14 }} />
          <Input label="Géneros favoritos" placeholder="Acción, drama, ciencia ficción" value={form.favoriteGenres} onChangeText={(value) => setValue('favoriteGenres', value)} />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}><Button title="Tomar foto" variant="dark" onPress={() => pickImage('camera')} /></View>
            <View style={{ flex: 1 }}><Button title="Galería" variant="dark" onPress={() => pickImage('library')} /></View>
          </View>
          {photo ? <Image source={photo.uri} style={{ height: 180, borderRadius: 16, backgroundColor: colors.surface2 }} contentFit="cover" /> : null}
          <Button title="Guardar cambios" busy={busy} onPress={save} />
          <Button title="Cancelar" variant="ghost" onPress={() => { setEditing(false); setPhoto(null); }} />
        </View>
      )}

      <Pressable onPress={logout} style={[card, { padding: 16, alignItems: 'center', borderColor: colors.primary }]}>
        <Text style={{ color: colors.primary, fontWeight: '900' }}>Cerrar sesión</Text>
      </Pressable>
      <Text style={{ color: colors.muted, textAlign: 'center' }}>CineU v1.0.0 · Hecho para disfrutar el cine</Text>
    </ScrollView>
  );
}

function Info({ label, value, icon }: { label: string; value?: string | null; icon: React.ComponentProps<typeof Ionicons>['name'] }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <Ionicons name={icon} size={19} color={colors.primary} />
      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.muted, fontSize: 12 }}>{label}</Text>
        <Text style={{ color: value ? colors.text : '#777', fontWeight: '800' }}>{value || 'Sin configurar'}</Text>
      </View>
    </View>
  );
}
