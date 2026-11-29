import React, { useMemo, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, View, Pressable } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../context/TaskContext';
import TaskItem from '../components/TaskItem';
import PrimaryButton from '../components/PrimaryButton';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;
type Filter = 'All' | 'Active' | 'Completed';

export default function HomeScreen({ navigation }: Props) {
  const { email, signOut } = useAuth();
  const { tasks, deleteTask, toggleTask } = useTasks();
  const [filter, setFilter] = useState<Filter>('All');

  const filteredTasks = useMemo(() => tasks.filter(task => {
    if (filter === 'Active') return !task.completed;
    if (filter === 'Completed') return task.completed;
    return true;
  }), [tasks, filter]);

  function confirmDelete(id: string) {
    Alert.alert('Delete task', 'Are you sure you want to delete this task?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteTask(id) }
    ]);
  }

  function handleLogout() {
    signOut();
    navigation.replace('Login');
  }

  return (
    <View style={styles.container}>
      <View style={styles.welcome}>
        <View>
          <Text style={styles.greeting}>Good day 👋</Text>
          <Text style={styles.email}>{email ?? 'Guest'}</Text>
        </View>
        <Pressable onPress={handleLogout}><Text style={styles.logout}>Log out</Text></Pressable>
      </View>
      <View style={styles.summary}>
        <Text style={styles.summaryNumber}>{tasks.filter(t => !t.completed).length}</Text>
        <Text style={styles.summaryLabel}>tasks remaining</Text>
        <Text style={styles.summaryTotal}>{tasks.length} total tasks</Text>
      </View>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Your tasks</Text>
        <Pressable onPress={() => navigation.navigate('ApiDemo')}><Text style={styles.apiLink}>API Demo</Text></Pressable>
      </View>
      <View style={styles.filters}>
        {(['All', 'Active', 'Completed'] as Filter[]).map(item => (
          <Pressable key={item} onPress={() => setFilter(item)} style={[styles.filter, filter === item && styles.activeFilter]}>
            <Text style={[styles.filterText, filter === item && styles.activeFilterText]}>{item}</Text>
          </Pressable>
        ))}
      </View>
      <FlatList
        data={filteredTasks}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <TaskItem
            task={item}
            onToggle={() => toggleTask(item.id)}
            onEdit={() => navigation.navigate('TaskForm', { taskId: item.id })}
            onDelete={() => confirmDelete(item.id)}
          />
        )}
        ListEmptyComponent={<Text style={styles.empty}>No tasks here. Add your first task.</Text>}
        contentContainerStyle={styles.list}
      />
      <PrimaryButton title="+ Add New Task" onPress={() => navigation.navigate('TaskForm')} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 18 },
  welcome: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 },
  greeting: { color: '#17243A', fontWeight: '900', fontSize: 22 },
  email: { color: '#758397', marginTop: 4, fontSize: 12 },
  logout: { color: '#D44B55', fontWeight: '800' },
  summary: { backgroundColor: '#2878E5', borderRadius: 17, padding: 18, marginBottom: 22 },
  summaryNumber: { color: '#FFFFFF', fontSize: 32, fontWeight: '900' },
  summaryLabel: { color: '#EAF2FF', fontSize: 13, marginTop: 2 },
  summaryTotal: { color: '#EAF2FF', fontSize: 10, marginTop: 12 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { color: '#17243A', fontSize: 19, fontWeight: '900' },
  apiLink: { color: '#2878E5', fontWeight: '800', fontSize: 12 },
  filters: { flexDirection: 'row', gap: 8, marginVertical: 13 },
  filter: { paddingVertical: 8, paddingHorizontal: 13, borderRadius: 20, backgroundColor: '#E9EEF5' },
  activeFilter: { backgroundColor: '#DCEAFF' },
  filterText: { color: '#65748A', fontSize: 11, fontWeight: '700' },
  activeFilterText: { color: '#2878E5' },
  list: { paddingBottom: 10, flexGrow: 1 },
  empty: { color: '#8793A3', textAlign: 'center', marginTop: 35, fontSize: 13 }
});
