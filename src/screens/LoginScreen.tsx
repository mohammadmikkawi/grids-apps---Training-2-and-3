import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { useAuth } from '../context/AuthContext';
import PrimaryButton from '../components/PrimaryButton';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { signIn } = useAuth();

  function handleLogin() {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Validation', 'Please enter your email and password.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      Alert.alert('Validation', 'Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Validation', 'Password must contain at least 6 characters.');
      return;
    }
    signIn(email.trim());
    navigation.replace('Home');
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
      <View style={styles.panel}>
        <Text style={styles.logo}>TaskFlow</Text>
        <Text style={styles.heading}>Welcome back</Text>
        <Text style={styles.subheading}>Sign in to organize your day.</Text>
        <Text style={styles.label}>Email</Text>
        <TextInput style={styles.input} value={email} onChangeText={setEmail} placeholder="name@example.com" keyboardType="email-address" autoCapitalize="none" />
        <Text style={styles.label}>Password</Text>
        <TextInput style={styles.input} value={password} onChangeText={setPassword} placeholder="At least 6 characters" secureTextEntry />
        <PrimaryButton title="Sign In" onPress={handleLogin} />
        <PrimaryButton title="Create an account" secondary onPress={() => navigation.navigate('Register')} />
        <Text style={styles.note}>Demo authentication: any valid email and password (6+ characters).</Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F7FB', justifyContent: 'center', padding: 22 },
  panel: { backgroundColor: '#FFFFFF', padding: 22, borderRadius: 20 },
  logo: { color: '#2878E5', fontSize: 17, fontWeight: '900', marginBottom: 28 },
  heading: { color: '#17243A', fontSize: 27, fontWeight: '900' },
  subheading: { color: '#758397', marginTop: 7, marginBottom: 25 },
  label: { color: '#34445B', fontWeight: '700', marginBottom: 7, marginTop: 12 },
  input: { borderWidth: 1, borderColor: '#E0E6EF', borderRadius: 10, padding: 13, color: '#17243A' },
  note: { color: '#8995A5', fontSize: 10, textAlign: 'center', marginTop: 18, lineHeight: 16 }
});
