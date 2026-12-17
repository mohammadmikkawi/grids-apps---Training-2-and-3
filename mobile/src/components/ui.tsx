import React from 'react';
import { Pressable, Text, TextInput, StyleSheet, View } from 'react-native';

export function Button({ title, onPress, disabled = false, kind = 'primary' }: {
  title: string; onPress: () => void; disabled?: boolean; kind?: 'primary' | 'secondary' | 'danger';
}) {
  return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}
    style={[styles.button, kind === 'secondary' && styles.secondary, kind === 'danger' && styles.danger,
      disabled && { opacity: .5 }]}>
    <Text style={[styles.buttonText, kind === 'secondary' && { color: '#234337' }]}>{title}</Text>
  </Pressable>;
}
export function Field({ label, value, onChange, placeholder, password = false, numeric = false }: {
  label: string; value: string; onChange: (value: string) => void; placeholder?: string; password?: boolean; numeric?: boolean;
}) {
  return <View style={{ gap: 5 }}><Text style={styles.label}>{label}</Text><TextInput
    accessibilityLabel={label} value={value} onChangeText={onChange} placeholder={placeholder}
    placeholderTextColor="#76837d" secureTextEntry={password} autoCapitalize="none"
    keyboardType={numeric ? 'number-pad' : 'default'} style={styles.input} /></View>;
}
export function Card({ children }: { children: React.ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}
export function Notice({ text }: { text: string }) {
  return text ? <Text accessibilityLiveRegion="polite" style={styles.notice}>{text}</Text> : null;
}
export const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#f0f3ef' },
  content: { width: '100%', maxWidth: 860, alignSelf: 'center', padding: 18, gap: 15 },
  title: { fontSize: 29, fontWeight: '700', color: '#173b30' },
  heading: { fontSize: 19, fontWeight: '700', color: '#263d33' },
  muted: { fontSize: 13, color: '#64736b' },
  label: { color: '#354d42', fontWeight: '600', fontSize: 13 },
  card: { padding: 18, backgroundColor: '#ffffff', borderColor: '#dce4dd', borderWidth: 1, borderRadius: 13, gap: 12 },
  button: { backgroundColor: '#245b48', borderRadius: 8, minHeight: 42, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 15, paddingVertical: 10 },
  secondary: { backgroundColor: '#e7eee8' },
  danger: { backgroundColor: '#a23d36' },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  input: { borderColor: '#c7d2c9', borderWidth: 1, borderRadius: 8, padding: 12, color: '#25362e', fontSize: 15, backgroundColor: '#fafcf9' },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  item: { borderTopWidth: 1, borderColor: '#dce4dd', paddingVertical: 13, gap: 7 },
  stat: { backgroundColor: '#eaf3ed', padding: 13, borderRadius: 8, flexGrow: 1, minWidth: 95 },
  count: { fontSize: 25, fontWeight: '700', color: '#245b48' },
  notice: { backgroundColor: '#f5eee2', color: '#63461b', padding: 10, borderRadius: 7 },
});
