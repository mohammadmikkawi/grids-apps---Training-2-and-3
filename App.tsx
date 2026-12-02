import React, { useEffect, useState } from "react";
import { View, ActivityIndicator, StyleSheet, Text } from "react-native";
import { StatusBar } from "expo-status-bar";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth } from "./src/services/firebase";
import AuthScreen from "./src/features/auth/AuthScreen";
import ReportsScreen from "./src/features/reports/ReportsScreen";
import ReportForm from "./src/features/reports/ReportForm";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [creating, setCreating] = useState(false);

  useEffect(() => onAuthStateChanged(auth, current => {
    setUser(current); setChecking(false); setCreating(false);
  }), []);

  if (checking) {
    return <View style={styles.loading}><ActivityIndicator size="large" color="#1769AA" /><Text style={styles.loadingText}>Starting CampusCare...</Text></View>;
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      {!user ? <AuthScreen /> : creating
        ? <ReportForm user={user} onDone={() => setCreating(false)} onCancel={() => setCreating(false)} />
        : <ReportsScreen user={user} onCreate={() => setCreating(true)} onSignOut={() => auth.signOut()} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F2F6FC" },
  loading: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#F2F6FC" },
  loadingText: { marginTop: 12, color: "#64748B" }
});
