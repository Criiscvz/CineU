import { useEffect, useRef } from 'react';
import { ActivityIndicator, Animated, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/context/auth-context';
import { colors } from '@/styles/theme';

export default function Splash() {
  const { user, loading } = useAuth();
  const scale = useRef(new Animated.Value(0.82)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 850, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 6, tension: 60, useNativeDriver: true }),
    ]).start();

    if (!loading) {
      const timer = setTimeout(() => router.replace(user?.role === 'ADMIN' ? '/admin' : '/(user)'), 1800);
      return () => clearTimeout(timer);
    }
  }, [loading, opacity, scale, user]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }}>
      <Animated.View style={{ alignItems: 'center', justifyContent: 'center', gap: 22, opacity, transform: [{ scale }] }}>
        <Text style={{ color: colors.primary, fontSize: 58, fontWeight: '900', letterSpacing: 1.8, textAlign: 'center' }}>CineU</Text>
        <ActivityIndicator size="large" color={colors.primary} />
      </Animated.View>
    </View>
  );
}
