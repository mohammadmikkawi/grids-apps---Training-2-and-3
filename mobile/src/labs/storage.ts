import AsyncStorage from '@react-native-async-storage/async-storage';
import { type Note } from '../core/outbox';
const KEY = 'week11-lab-outbox';
export async function loadQueue(): Promise<Note[]> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return [];
  const value: unknown = JSON.parse(raw);
  if (!Array.isArray(value) || !value.every(n => n && typeof n.id === 'string' && typeof n.text === 'string' && typeof n.createdAt === 'string'))
    throw new Error('Saved queue is invalid');
  return value as Note[];
}
export const saveQueue = (notes: Note[]) => AsyncStorage.setItem(KEY, JSON.stringify(notes));
