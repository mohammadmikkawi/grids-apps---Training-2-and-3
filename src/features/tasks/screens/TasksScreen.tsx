import React, { useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Task, TaskCategory } from '../models/Task';
import { TaskCard } from '../components/TaskCard';
import { useTasks } from '../hooks/TaskContext';
import { colors } from '../../../theme/colors';
import { PrimaryButton } from '../../../components/PrimaryButton';

type Filter = 'All' | 'Active' | 'Completed';
export function TasksScreen({ onAdd }: { onAdd: () => void }) {
  const { tasks, toggleTask, removeTask } = useTasks();
  const [filter, setFilter] = useState<Filter>('All');
  const [category, setCategory] = useState<'All' | TaskCategory>('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => tasks.filter(task => {
    const matchesStatus = filter === 'All' || (filter === 'Active' ? !task.completed : task.completed);
    const matchesCategory = category === 'All' || task.category === category;
    const matchesSearch = task.title.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesCategory && matchesSearch;
  }), [tasks, filter, category, search]);

  const confirmDelete = (id: string) => Alert.alert('Delete task', 'Are you sure you want to delete this task?', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: () => removeTask(id) }
  ]);

  const renderItem = ({ item }: { item: Task }) => <TaskCard task={item} onToggle={toggleTask} onDelete={confirmDelete} />;

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>My tasks</Text>
      <Text style={styles.subtitle}>{tasks.length} tasks in your workspace</Text>
      <TextInput value={search} onChangeText={setSearch} placeholder="Search tasks..." style={styles.search} />
      <View style={styles.row}>{(['All', 'Active', 'Completed'] as Filter[]).map(value => <FilterChip key={value} label={value} active={filter === value} onPress={() => setFilter(value)} />)}</View>
      <View style={styles.row}>{(['All', 'Work', 'Study', 'Personal'] as const).map(value => <FilterChip key={value} label={value} active={category === value} onPress={() => setCategory(value)} />)}</View>
      <FlatList
        data={filtered}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        contentContainerStyle={{ paddingTop: 12, paddingBottom: 20, flexGrow: 1 }}
        initialNumToRender={8}
        windowSize={5}
        ListEmptyComponent={<Text style={styles.empty}>No tasks found. Add a task to get started.</Text>}
      />
      <PrimaryButton title="+  Add new task" onPress={onAdd} />
    </View>
  );
}

function FilterChip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return <Pressable onPress={onPress} style={[styles.chip, active && styles.chipActive]}><Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text></Pressable>;
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: colors.background },
  heading: { color: colors.text, fontSize: 28, fontWeight: '800' },
  subtitle: { color: colors.muted, marginTop: 5, marginBottom: 17 },
  search: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 12, marginBottom: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 9 },
  chip: { paddingHorizontal: 11, paddingVertical: 8, borderRadius: 10, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  chipActive: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
  chipText: { color: colors.muted, fontSize: 12, fontWeight: '600' },
  chipTextActive: { color: colors.primary },
  empty: { color: colors.muted, textAlign: 'center', marginTop: 45, lineHeight: 22 }
});
