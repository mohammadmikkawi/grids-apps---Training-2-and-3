import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { DashboardScreen } from '../features/tasks/screens/DashboardScreen';
import { TasksScreen } from '../features/tasks/screens/TasksScreen';
import { TaskFormScreen } from '../features/tasks/screens/TaskFormScreen';
import { useTasks } from '../features/tasks/hooks/TaskContext';
import { colors } from '../theme/colors';

type Tab = 'Home' | 'Tasks';

export function AppNavigator() {
  const [tab, setTab] = useState<Tab>('Home');
  const [showForm, setShowForm] = useState(false);
  const { addTask, loading } = useTasks();

  if (loading) return <View style={styles.loading}><ActivityIndicator size="large" color={colors.primary} /><Text style={styles.loadingText}>Loading TaskFlow...</Text></View>;
  if (showForm) return <TaskFormScreen onCancel={() => setShowForm(false)} onSave={async input => { await addTask(input); setShowForm(false); setTab('Tasks'); }} />;

  return (
    <View style={styles.root}>
      <View style={styles.content}>
        {tab === 'Home'
          ? <DashboardScreen onAdd={() => setShowForm(true)} onViewAll={() => setTab('Tasks')} />
          : <TasksScreen onAdd={() => setShowForm(true)} />}
      </View>
      <View style={styles.nav}>
        <NavItem label="Home" symbol="⌂" active={tab === 'Home'} onPress={() => setTab('Home')} />
        <NavItem label="Tasks" symbol="☷" active={tab === 'Tasks'} onPress={() => setTab('Tasks')} />
        <NavItem label="Add" symbol="＋" active={false} onPress={() => setShowForm(true)} />
      </View>
    </View>
  );
}

function NavItem({ label, symbol, active, onPress }: { label: string; symbol: string; active: boolean; onPress: () => void }) {
  return <Pressable onPress={onPress} style={styles.navItem}><Text style={[styles.navSymbol, active && styles.navActive]}>{symbol}</Text><Text style={[styles.navLabel, active && styles.navActive]}>{label}</Text></Pressable>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1 },
  nav: { flexDirection: 'row', justifyContent: 'space-around', paddingTop: 11, paddingBottom: 20, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border },
  navItem: { alignItems: 'center', minWidth: 65 },
  navSymbol: { color: colors.muted, fontSize: 22, fontWeight: '700' },
  navLabel: { color: colors.muted, fontSize: 10, marginTop: 3, fontWeight: '600' },
  navActive: { color: colors.primary },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  loadingText: { color: colors.muted, marginTop: 12 }
});
