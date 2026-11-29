import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

type Props = { title: string; onPress: () => void; loading?: boolean; secondary?: boolean };

export default function PrimaryButton({ title, onPress, loading = false, secondary = false }: Props) {
  return (
    <Pressable disabled={loading} onPress={onPress} style={[styles.button, secondary && styles.secondary, loading && styles.disabled]}>
      {loading ? <ActivityIndicator color={secondary ? '#2878E5' : '#FFFFFF'} /> :
        <Text style={[styles.text, secondary && styles.secondaryText]}>{title}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { backgroundColor: '#2878E5', padding: 15, borderRadius: 12, alignItems: 'center', marginTop: 12 },
  secondary: { backgroundColor: '#E8F1FF' },
  disabled: { opacity: 0.65 },
  text: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },
  secondaryText: { color: '#2878E5' }
});
