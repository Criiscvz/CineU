import { Modal, Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button } from '@/components/ui';
import { card, colors } from '@/styles/theme';

type Props = {
  visible: boolean;
  onClose: () => void;
  message?: string;
};

export function AuthRequiredModal({ visible, onClose, message = 'Para continuar necesitas iniciar sesión.' }: Props) {
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <Pressable onPress={onClose} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.78)', justifyContent: 'center', padding: 22 }}>
        <Pressable style={[card, { padding: 20, gap: 14, backgroundColor: colors.surface2 }]}>
          <Text style={{ color: colors.text, fontSize: 22, fontWeight: '900', textAlign: 'center' }}>Inicia sesión</Text>
          <Text style={{ color: colors.muted, fontSize: 15, lineHeight: 21, textAlign: 'center' }}>{message}</Text>
          <Button title="Iniciar sesión" onPress={() => { onClose(); router.push('/login'); }} />
          <Button title="Registrarme" variant="dark" onPress={() => { onClose(); router.push('/register'); }} />
          <Button title="Cancelar" variant="ghost" onPress={onClose} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}
