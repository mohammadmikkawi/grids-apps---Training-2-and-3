import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { CreateTaskInput, TaskCategory, TaskPriority } from '../models/Task';
import { PrimaryButton } from '../../../components/PrimaryButton';
import { colors } from '../../../theme/colors';

export function TaskFormScreen({ onSave, onCancel }: { onSave: (input: CreateTaskInput) => Promise<void>; onCancel: () => void }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<TaskCategory>('Work');
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [dueDate, setDueDate] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!title.trim()) {
      Alert.alert('Missing title', 'Please enter a task title.');
      return;
    }
    setSaving(true);
    try {
      await onSave({ title, description, category, priority, dueDate });
    } catch (error) {
      Alert.alert('Could not save task', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Pressable onPress={onCancel}><Text style={styles.back}>‹ Back</Text></Pressable>
          <Text style={styles.heading}>New task</Text>
          <Text style={styles.subheading}>Add the details and keep moving forward.</Text>
        </View>
        <Text style={styles.label}>Task title *</Text>
        <TextInput value={title} onChangeText={setTitle} placeholder="e.g. Complete project report" maxLength={70} style={styles.input} />
        <Text style={styles.label}>Description</Text>
        <TextInput value={description} onChangeText={setDescription} placeholder="Add a few details..." maxLength={300} multiline style={[styles.input, styles.multiline]} />
        <Text style={styles.label}>Category</Text>
        <View style={styles.options}>{(['Work', 'Study', 'Personal'] as TaskCategory[]).map(item => <Choice key={item} label={item} selected={category === item} onPress={() => setCategory(item)} />)}</View>
        <Text style={styles.label}>Priority</Text>
        <View style={styles.options}>{(['Low', 'Medium', 'High'] as TaskPriority[]).map(item => <Choice key={item} label={item} selected={priority === item} onPress={() => setPriority(item)} />)}</View>
        <Text style={styles.label}>Due date (optional)</Text>
        <TextInput value={dueDate} onChangeText={setDueDate} placeholder="YYYY-MM-DD" style={styles.input} />
        <PrimaryButton title={saving ? 'Saving...' : 'Save task'} onPress={submit} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Choice({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return <Pressable onPress={onPress} style={[styles.choice, selected && styles.choiceSelected]}><Text style={[styles.choiceText, selected && styles.choiceTextSelected]}>{label}</Text></Pressable>;
}

const styles = StyleSheet.create({
  container: { padding: 22, paddingBottom: 40, backgroundColor: colors.background, flexGrow: 1 },
  header: { marginBottom: 24 },
  back: { color: colors.primary, fontWeight: '700', marginBottom: 18, fontSize: 15 },
  heading: { color: colors.text, fontSize: 28, fontWeight: '800' },
  subheading: { color: colors.muted, marginTop: 5 },
  label: { color: colors.text, fontWeight: '700', marginBottom: 8, marginTop: 15 },
  input: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 13, color: colors.text },
  multiline: { minHeight: 90, textAlignVertical: 'top' },
  options: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  choice: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingVertical: 9, paddingHorizontal: 13, backgroundColor: colors.surface },
  choiceSelected: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
  choiceText: { color: colors.muted, fontWeight: '600' },
  choiceTextSelected: { color: colors.primary }
});
