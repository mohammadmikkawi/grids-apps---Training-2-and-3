import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { TaskProvider } from './src/features/tasks/hooks/TaskContext';
import { AppNavigator } from './src/navigation/AppNavigator';

export default function App() {
  return (
    <TaskProvider>
      <StatusBar style="dark" />
      <AppNavigator />
    </TaskProvider>
  );
}
