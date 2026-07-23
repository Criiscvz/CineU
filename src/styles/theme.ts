export const colors = {
  background: '#000000',
  surface: '#111111',
  surface2: '#1A1A1A',
  primary: '#E50914',
  primaryDark: '#9E0710',
  text: '#FFFFFF',
  muted: '#B3B3B3',
  border: '#2A2A2A',
  success: '#22C55E',
  warning: '#F59E0B',
};

export const card = {
  backgroundColor: colors.surface,
  borderRadius: 18,
  borderCurve: 'continuous' as const,
  borderWidth: 1,
  borderColor: colors.border,
  overflow: 'hidden' as const,
};
