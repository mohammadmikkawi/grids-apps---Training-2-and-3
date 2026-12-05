import React, { useEffect, useState } from 'react';
import { ActivityIndicator, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { AuthUser } from './src/models/auth';
import { authService } from './src/services/authService';
import { tokenStorage } from './src/storage/tokenStorage';
import { LoginScreen } from './src/screens/LoginScreen';
import { HomeScreen } from './src/screens/HomeScreen';

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      try {
        const token = await tokenStorage.getAccessToken();
        if (token) {
          const currentUser = await authService.getCurrentUser();
          if (active) setUser(currentUser);
        }
      } catch {
        await tokenStorage.clear();
      } finally {
        if (active) setCheckingSession(false);
      }
    };

    void restoreSession();
    return () => { active = false; };
  }, []);

  const handleLogin = async (username: string, password: string) => {
    const loggedInUser = await authService.login({ username, password });
    setUser(loggedInUser);
  };

  const handleLogout = async () => {
    await authService.logout();
    setUser(null);
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="dark" />
      {checkingSession ? (
        <View style={styles.loading}><ActivityIndicator size="large" color="#2457C5" /><Text style={styles.loadingText}>جارٍ التحقق من الجلسة...</Text></View>
      ) : user ? (
        <HomeScreen user={user} onLogout={handleLogout} />
      ) : (
        <LoginScreen onLogin={handleLogin} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F4F6FA' },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { color: '#7B8599', fontSize: 12 },
});
