import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Task } from '../models/Task';
import { colors } from '../../../theme/colors';

interface Props {
  task: Task;
  onToggle: (task: Task) => void;
  onDelete: (id: string) => void;
}

function TaskCardComponent({ task, onToggle, onDelete }: Props) {
  const priorityColor = task.priority === 'High' ? colors.danger : task.priority === 'Medium' ? colors.warning : colors.success;
  return (
    <View style={styles.card}>
      <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: task.completed }} onPress={() => onToggle(task)} style={styles.check}>
        <Text style={{ color: task.completed ? colors.success : colors.muted, fontSize: 20 }}>{task.completed ? '☑' : '□'}</Text>
      </Pressable>
      <View style={styles.body}>
        <Text style={[styles.title, task.completed && styles.done]}>{task.title}</Text>
        {!!task.description && <Text style={styles.description} numberOfLines={2}>{task.description}</Text>}
        <View style={styles.meta}>
          <Text style={styles.tag}>{task.category}</Text>
          <Text style={[styles.priority, { color: priorityColor }]}>{task.priority}</Text>
          <Text style={styles.date}>{task.dueDate || 'No due date'}</Text>
        </View>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={`Delete ${task.title}`} onPress={() => onDelete(task.id)} hitSlop={8}>
        <Text style={styles.delete}>×</Text>
      </Pressable>
    </View>
  );
}

export const TaskCard = memo(TaskCardComponent);

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: colors.surface, borderRadius: 16, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: colors.border },
  check: { paddingRight: 12, paddingTop: 1 },
  body: { flex: 1 },
  title: { color: colors.text, fontSize: 15, fontWeight: '700' },
  done: { textDecorationLine: 'line-through', color: colors.muted },
  description: { color: colors.muted, marginTop: 4, fontSize: 12, lineHeight: 18 },
  meta: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 9, marginTop: 9 },
  tag: { color: colors.primary, backgroundColor: colors.primaryLight, overflow: 'hidden', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, fontSize: 10, fontWeight: '700' },
  priority: { fontSize: 11, fontWeight: '700' },
  date: { color: colors.muted, fontSize: 10 },
  delete: { color: colors.danger, fontSize: 25, paddingLeft: 8, lineHeight: 25 }
});
