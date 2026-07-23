import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, Text, View } from 'react-native';
import { useAuth } from '@/context/auth-context';
import { Button, Input } from '@/components/ui';
import { card, colors } from '@/styles/theme';

export default function Register() {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const go = async () => {
    const cleanEmail = email.trim().toLowerCase();
    setError('');
    if (!name.trim() || !cleanEmail || !password || !confirmPassword) return setError('Completa nombre, correo, contraseña y confirmación.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return setError('Ingresa un correo válido.');
    if (password.length < 6) return setError('La contraseña debe tener al menos 6 caracteres.');
    if (password !== confirmPassword) return setError('Las contraseñas no coinciden.');

    setBusy(true);
    try {
      await register(name.trim(), cleanEmail, password);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior="padding">
      <ScrollView style={{ backgroundColor: colors.background }} contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ padding: 24, gap: 18 }}>
        <View style={[card, { padding: 20, gap: 10, backgroundColor: colors.surface2 }]}>
          <Text style={{ color: colors.text, fontSize: 28, fontWeight: '900', textAlign: 'center' }}>Crear cuenta</Text>
          <Text style={{ color: colors.muted, fontSize: 15, textAlign: 'center', lineHeight: 21 }}>
            Regístrate en CineU para reservar asientos, guardar favoritos y comentar tus experiencias.
          </Text>
        </View>
        <Input label="Nombre completo" value={name} onChangeText={setName} />
        <Input label="Correo" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <Input label="Contraseña" value={password} onChangeText={setPassword} secureTextEntry />
        <Input label="Confirmar contraseña" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry />
        {error ? <Text selectable style={{ color: colors.primary, textAlign: 'center', fontWeight: '700' }}>{error}</Text> : null}
        <Button title="Crear cuenta" onPress={go} busy={busy} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
