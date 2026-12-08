import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTasks } from '../hooks/TaskContext';
import { colors } from '../../../theme/colors';
import { TaskCard } from '../components/TaskCard';

export function DashboardScreen({ onAdd, onViewAll }: { onAdd: () => void; onViewAll: () => void }) {
  const { tasks, toggleTask, removeTask } = useTasks();
  const completed = useMemo(() => tasks.filter(task => task.completed).length, [tasks]);
  const active = tasks.length - completed;
  const percent = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
  const recent = tasks.slice(0, 3);

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 30 }}>
      <Text style={styles.eyebrow}>TASKFLOW WORKSPACE</Text>
      <Text style={styles.title}>Stay focused.{ '\n' }Get things done.</Text>
      <Text style={styles.subtitle}>A clearer day starts with a clear plan.</Text>
      <View style={styles.progressCard}>
        <Text style={styles.cardLabel}>YOUR PROGRESS</Text>
        <View style={styles.progressLine}>
          <Text style={styles.percent}>{percent}%</Text>
          <Text style={styles.progressCaption}>completed</Text>
        </View>
        <View style={styles.track}><View style={[styles.fill, { width: `${percent}%` }]} /></View>
        <Text style={styles.small}>{completed} of {tasks.length} tasks completed</Text>
      </View>
      <View style={styles.stats}>
        <Stat label="Total tasks" value={tasks.length} />
        <Stat label="In progress" value={active} />
        <Stat label="Completed" value={completed} />
      </View>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recent tasks</Text>
        <Pressable onPress={onViewAll}><Text style={styles.viewAll}>View all</Text></Pressable>
      </View>
      {recent.length ? recent.map(task => <TaskCard key={task.id} task={task} onToggle={toggleTask} onDelete={removeTask} />) : (
        <View style={styles.empty}><Text style={styles.emptyTitle}>No tasks yet</Text><Text style={styles.subtitle}>Create your first task and start organizing your day.</Text></View>
      )}
      <Pressable onPress={onAdd} style={styles.add}><Text style={styles.addText}>＋  Create a task</Text></Pressable>
    </ScrollView>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return <View style={styles.stat}><Text style={styles.statValue}>{value}</Text><Text style={styles.statLabel}>{label}</Text></View>;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 20 },
  eyebrow: { color: colors.primary, fontSize: 10, letterSpacing: 1.5, fontWeight: '800', marginTop: 8 },
  title: { color: colors.text, fontSize: 31, lineHeight: 38, fontWeight: '800', marginTop: 12 },
  subtitle: { color: colors.muted, fontSize: 13, lineHeight: 20, marginTop: 7 },
  progressCard: { backgroundColor: colors.primary, borderRadius: 20, padding: 20, marginTop: 24 },
  cardLabel: { color: '#DCE4FF', fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  progressLine: { flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 12 },
  percent: { color: '#FFFFFF', fontSize: 34, fontWeight: '800' },
  progressCaption: { color: '#DCE4FF', fontSize: 12 },
  track: { height: 7, backgroundColor: '#7189E3', borderRadius: 8, marginTop: 12, overflow: 'hidden' },
  fill: { height: 7, backgroundColor: '#FFFFFF', borderRadius: 8 },
  small: { color: '#DCE4FF', fontSize: 11, marginTop: 10 },
  stats: { flexDirection: 'row', gap: 9, marginTop: 14 },
  stat: { flex: 1, backgroundColor: colors.surface, padding: 13, borderRadius: 14, borderWidth: 1, borderColor: colors.border },
  statValue: { color: colors.text, fontSize: 22, fontWeight: '800' },
  statLabel: { color: colors.muted, fontSize: 10, marginTop: 5 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 25, marginBottom: 12 },
  sectionTitle: { color: colors.text, fontSize: 17, fontWeight: '800' },
  viewAll: { color: colors.primary, fontWeight: '700', fontSize: 12 },
  empty: { backgroundColor: colors.surface, borderRadius: 16, padding: 20, alignItems: 'center' },
  emptyTitle: { color: colors.text, fontWeight: '800', fontSize: 16 },
  add: { backgroundColor: colors.primaryLight, borderRadius: 14, padding: 15, alignItems: 'center', marginTop: 15 },
  addText: { color: colors.primary, fontWeight: '800' }
});
