import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { useTasks } from '../context/TaskContext';
import PrimaryButton from '../components/PrimaryButton';

type Props = NativeStackScreenProps<RootStackParamList, 'TaskForm'>;

export default function TaskFormScreen({ navigation, route }: Props) {
  const { addTask, updateTask, getTask } = useTasks();
  const existingTask = route.params?.taskId ? getTask(route.params.taskId) : undefined;
  const [title, setTitle] = useState(existingTask?.title ?? '');
  const [description, setDescription] = useState(existingTask?.description ?? '');

  function handleSave() {
    if (title.trim().length < 3) {
      Alert.alert('Validation', 'Task title must contain at least 3 characters.');
      return;
    }
    if (existingTask) updateTask(existingTask.id, title.trim(), description.trim());
    else addTask(title.trim(), description.trim());
    navigation.goBack();
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>{existingTask ? 'Update task details' : 'Create a new task'}</Text>
      <Text style={styles.label}>Task title *</Text>
      <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder="e.g. Study React Native" maxLength={60} />
      <Text style={styles.label}>Description</Text>
      <TextInput style={[styles.input, styles.textArea]} value={description} onChangeText={setDescription} placeholder="Add some details..." multiline numberOfLines={4} />
      <PrimaryButton title={existingTask ? 'Save Changes' : 'Create Task'} onPress={handleSave} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  heading: { color: '#17243A', fontSize: 22, fontWeight: '900', marginBottom: 22 },
  label: { color: '#34445B', fontWeight: '700', marginBottom: 7, marginTop: 13 },
  input: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E0E6EF', borderRadius: 11, padding: 14, color: '#17243A' },
  textArea: { minHeight: 110, textAlignVertical: 'top' }
});
