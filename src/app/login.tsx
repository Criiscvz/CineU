import { useState } from 'react';
import { Image, KeyboardAvoidingView, ScrollView, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { useAuth } from '@/context/auth-context';
import { Button, Input } from '@/components/ui';
import { colors } from '@/styles/theme';

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('user@cineu.com');
  const [password, setPassword] = useState('password123');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    if (!email.trim() || !password) {
      setError('Ingresa tu correo y contraseña.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await login(email.trim(), password);
    } catch (reason: any) {
      setError(reason.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior="padding">
      <ScrollView style={{ backgroundColor: colors.background }} contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 28 }}>
        <View style={{ width: '100%', maxWidth: 460, gap: 22 }}>
          <View style={{ width: '100%', alignItems: 'center', justifyContent: 'center', gap: 7 }}>
            <Image source={require('@/assets/images/cine-u-logo.png')} style={{ width: 92, height: 92, borderRadius: 22 }} />
            <Text style={{ width: '100%', color: colors.text, fontSize: 32, fontWeight: '900', textAlign: 'center' }}>CineU</Text>
            <Text style={{ width: '100%', color: colors.muted, textAlign: 'center' }}>La mejor cartelera, en tu bolsillo.</Text>
          </View>
          <View style={{ width: '100%', gap: 14 }}>
            <Input label="Correo" value={email} onChangeText={setEmail} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" />
            <Input label="Contraseña" value={password} onChangeText={setPassword} secureTextEntry onSubmitEditing={submit} />
            {error ? <Text selectable style={{ color: colors.primary, textAlign: 'center' }}>{error}</Text> : null}
            <Button title="Iniciar sesión" onPress={submit} busy={busy} />
            <Link href="/register" style={{ color: colors.text, textAlign: 'center', padding: 12 }}>¿No tienes cuenta? <Text style={{ color: colors.primary, fontWeight: '800' }}>Regístrate</Text></Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
