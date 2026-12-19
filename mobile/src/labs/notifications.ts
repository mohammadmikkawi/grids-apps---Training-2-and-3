import { Platform } from 'react-native';

export async function scheduleLabNotification() {
  if (Platform.OS === 'web') throw new Error('This exercise requires an Android or iOS device.');
  const n = await import('expo-notifications');
  n.setNotificationHandler({ handleNotification: async () => ({
    shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false
  }) });
  if (Platform.OS === 'android') await n.setNotificationChannelAsync('lab', { name: 'Lab reminders', importance: n.AndroidImportance.DEFAULT });
  const permission = await n.requestPermissionsAsync();
  if (!permission.granted) throw new Error('Notification permission was not granted');
  return n.scheduleNotificationAsync({
    content: { title: 'Week 11 reminder', body: 'Local notification exercise' },
    trigger: { type: n.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5, ...(Platform.OS === 'android' ? { channelId: 'lab' } : {}) }
  });
}
