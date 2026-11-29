import React, { useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { ApiTodo, ApiUser, getTodosWithAxios, getUsersWithFetch } from '../services/api';
import PrimaryButton from '../components/PrimaryButton';

export default function ApiScreen() {
  const [todos, setTodos] = useState<ApiTodo[]>([]);
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function loadTodos() {
    setLoading(true); setError('');
    try {
      const data = await getTodosWithAxios();
      setTodos(data);
    } catch {
      setError('Could not load todos. Check your internet connection and try again.');
    } finally {
      setLoading(false);
    }
  }

  async function loadUsers() {
    setLoading(true); setError('');
    try {
      const data = await getUsersWithFetch();
      setUsers(data);
    } catch {
      setError('Could not load users. Check your internet connection and try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>REST API practice</Text>
      <Text style={styles.description}>Axios loads todos. Fetch loads users. Both requests include loading and error handling.</Text>
      <PrimaryButton title="Load Todos (Axios)" onPress={loadTodos} />
      <PrimaryButton title="Load Users (Fetch)" onPress={loadUsers} secondary />
      {loading && <ActivityIndicator size="large" color="#2878E5" style={styles.loader} />}
      {!!error && <Text style={styles.error}>{error}</Text>}
      {!!todos.length && <Text style={styles.section}>Todos</Text>}
      <FlatList
        data={todos}
        keyExtractor={item => String(item.id)}
        renderItem={({ item }) => <Text style={styles.item}>{item.completed ? '✓' : '○'}  {item.todo}</Text>}
      />
      {!!users.length && <Text style={styles.section}>Users</Text>}
      <FlatList
        data={users}
        keyExtractor={item => String(item.id)}
        renderItem={({ item }) => <Text style={styles.item}>{item.firstName} {item.lastName} — {item.email}</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 18 },
  heading: { color: '#17243A', fontSize: 23, fontWeight: '900' },
  description: { color: '#758397', lineHeight: 20, marginTop: 8, marginBottom: 10 },
  loader: { margin: 18 },
  error: { color: '#C03945', backgroundColor: '#FDEBED', padding: 12, borderRadius: 9, marginTop: 12 },
  section: { color: '#17243A', fontWeight: '900', marginTop: 18, marginBottom: 7 },
  item: { backgroundColor: '#FFFFFF', padding: 11, borderRadius: 9, marginBottom: 7, color: '#34445B', fontSize: 12 }
});
