import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

type Props = {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'secondary';
};

export function PrimaryButton({ title, onPress, loading = false, disabled = false, variant = 'primary' }: Props) {
  const muted = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={muted}
      style={({ pressed }) => [
        styles.button,
        variant === 'secondary' && styles.secondary,
        muted && styles.disabled,
        pressed && !muted && styles.pressed,
      ]}
    >
      {loading ? <ActivityIndicator color={variant === 'primary' ? '#FFFFFF' : '#2457C5'} /> : (
        <Text style={[styles.text, variant === 'secondary' && styles.secondaryText]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 50, borderRadius: 13, backgroundColor: '#2457C5', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  secondary: { backgroundColor: '#EAF0FF' },
  disabled: { opacity: 0.6 },
  pressed: { opacity: 0.82, transform: [{ scale: 0.99 }] },
  text: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  secondaryText: { color: '#2457C5' },
});
