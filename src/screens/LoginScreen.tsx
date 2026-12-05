import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { PrimaryButton } from '../components/PrimaryButton';

type Props = { onLogin: (username: string, password: string) => Promise<void> };

export function LoginScreen({ onLogin }: Props) {
  const [username, setUsername] = useState('emilys');
  const [password, setPassword] = useState('emilyspass');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    setError('');
    if (!username.trim() || !password) {
      setError('يرجى إدخال اسم المستخدم وكلمة المرور.');
      return;
    }

    setLoading(true);
    try {
      await onLogin(username.trim(), password);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'تعذر تسجيل الدخول. حاول مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.screen}>
      <View style={styles.brandMark}><Text style={styles.brandLetter}>P</Text></View>
      <Text style={styles.brand}>ProductHub</Text>
      <Text style={styles.subtitle}>مساحة واحدة لاستعراض المنتجات وإدارتها</Text>

      <View style={styles.card}>
        <Text style={styles.heading}>تسجيل الدخول</Text>
        <Text style={styles.label}>اسم المستخدم</Text>
        <TextInput value={username} onChangeText={setUsername} autoCapitalize="none" autoCorrect={false} placeholder="Username" style={styles.input} />
        <Text style={styles.label}>كلمة المرور</Text>
        <TextInput value={password} onChangeText={setPassword} secureTextEntry placeholder="Password" style={styles.input} />
        {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
        <PrimaryButton title="دخول إلى الحساب" onPress={submit} loading={loading} />
        <Text style={styles.hint}>حساب تجريبي من DummyJSON مخصص للتدريب</Text>
      </View>
      <Text style={styles.footer}>Week 5 · API Integration & Authentication</Text>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F4F6FA', justifyContent: 'center', padding: 24 },
  brandMark: { alignSelf: 'center', width: 58, height: 58, borderRadius: 18, backgroundColor: '#2457C5', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  brandLetter: { color: '#FFFFFF', fontSize: 30, fontWeight: '800' },
  brand: { textAlign: 'center', color: '#17233D', fontSize: 27, fontWeight: '800' },
  subtitle: { textAlign: 'center', color: '#778198', marginTop: 7, marginBottom: 28, fontSize: 13 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 22, shadowColor: '#15264B', shadowOpacity: 0.06, shadowRadius: 18, elevation: 3 },
  heading: { fontSize: 20, fontWeight: '800', color: '#17233D', marginBottom: 22, textAlign: 'right' },
  label: { fontSize: 13, color: '#46516A', marginBottom: 8, textAlign: 'right', fontWeight: '600' },
  input: { height: 49, borderWidth: 1, borderColor: '#E1E6EF', borderRadius: 11, paddingHorizontal: 13, marginBottom: 17, backgroundColor: '#FBFCFE', color: '#17233D', textAlign: 'left' },
  error: { color: '#C33B42', fontSize: 13, marginBottom: 13, textAlign: 'right' },
  hint: { color: '#929BAD', fontSize: 11, textAlign: 'center', marginTop: 14 },
  footer: { color: '#9AA3B5', fontSize: 11, textAlign: 'center', marginTop: 28 },
});
