import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Task } from '../types';

type Props = {
  task: Task;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

export default function TaskItem({ task, onToggle, onEdit, onDelete }: Props) {
  return (
    <View style={styles.card}>
      <Pressable onPress={onToggle} style={[styles.check, task.completed && styles.checked]}>
        <Text style={styles.checkText}>{task.completed ? '✓' : ''}</Text>
      </Pressable>
      <Pressable onPress={onEdit} style={styles.content}>
        <Text style={[styles.title, task.completed && styles.done]}>{task.title}</Text>
        {!!task.description && <Text style={styles.description}>{task.description}</Text>}
        <Text style={styles.status}>{task.completed ? 'COMPLETED' : 'IN PROGRESS'}</Text>
      </Pressable>
      <Pressable onPress={onDelete} style={styles.deleteButton}>
        <Text style={styles.deleteText}>Delete</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#FFFFFF', borderRadius: 14, padding: 14, marginBottom: 11, flexDirection: 'row', alignItems: 'center', gap: 11, shadowColor: '#17243A', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  check: { width: 25, height: 25, borderRadius: 8, borderWidth: 1.5, borderColor: '#9AA8BA', alignItems: 'center', justifyContent: 'center' },
  checked: { backgroundColor: '#2878E5', borderColor: '#2878E5' },
  checkText: { color: '#FFFFFF', fontWeight: '800' },
  content: { flex: 1 },
  title: { color: '#17243A', fontWeight: '700', fontSize: 15 },
  done: { textDecorationLine: 'line-through', color: '#8793A3' },
  description: { color: '#68778B', marginTop: 4, fontSize: 12 },
  status: { color: '#2878E5', fontSize: 9, fontWeight: '800', marginTop: 7, letterSpacing: 0.7 },
  deleteButton: { paddingVertical: 8, paddingHorizontal: 7 },
  deleteText: { color: '#D44B55', fontSize: 11, fontWeight: '700' }
});
