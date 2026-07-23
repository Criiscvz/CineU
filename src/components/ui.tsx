import { ActivityIndicator, Pressable, Text, TextInput, View, type PressableProps, type TextInputProps } from 'react-native';
import { colors } from '@/styles/theme';

export function Button({
  title,
  variant = 'primary',
  busy,
  ...props
}: PressableProps & { title: string; variant?: 'primary' | 'dark' | 'ghost'; busy?: boolean }) {
  const disabled = busy || props.disabled;

  return (
    <Pressable
      {...props}
      disabled={disabled}
      style={({ pressed }) => ({
        minHeight: 50,
        borderRadius: 14,
        borderCurve: 'continuous',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 18,
        backgroundColor: variant === 'primary' ? colors.primary : variant === 'dark' ? colors.surface2 : 'transparent',
        borderWidth: variant === 'ghost' ? 1 : 0,
        borderColor: colors.border,
        opacity: pressed || disabled ? 0.7 : 1,
      })}
    >
      {busy ? <ActivityIndicator color={colors.text} /> : <Text style={{ color: colors.text, fontWeight: '800', fontSize: 15 }}>{title}</Text>}
    </Pressable>
  );
}

export function Input({ label, multiline, ...props }: TextInputProps & { label?: string }) {
  return (
    <View style={{ gap: 7 }}>
      {label ? <Text style={{ color: colors.muted, fontSize: 13, fontWeight: '600' }}>{label}</Text> : null}
      <TextInput
        placeholderTextColor="#777"
        multiline={multiline}
        {...props}
        style={[
          {
            minHeight: multiline ? 82 : 52,
            borderRadius: 14,
            borderCurve: 'continuous',
            backgroundColor: colors.surface2,
            borderWidth: 1,
            borderColor: colors.border,
            color: colors.text,
            paddingHorizontal: 16,
            fontSize: 16,
          },
          props.style,
        ]}
      />
    </View>
  );
}

export function Empty({ text }: { text: string }) {
  return (
    <View style={{ padding: 28, alignItems: 'center' }}>
      <Text style={{ color: colors.muted, textAlign: 'center' }}>{text}</Text>
    </View>
  );
}
