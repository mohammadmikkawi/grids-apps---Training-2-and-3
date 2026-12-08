import AsyncStorage from '@react-native-async-storage/async-storage';
import { Task } from '../models/Task';

const STORAGE_KEY = '@taskflow/tasks/v1';

export class TaskRepository {
  async getAll(): Promise<Task[]> {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    try {
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as Task[]) : [];
    } catch {
      return [];
    }
  }

  async saveAll(tasks: Task[]): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

  async clear(): Promise<void> {
    await AsyncStorage.removeItem(STORAGE_KEY);
  }
}

export const taskRepository = new TaskRepository();
