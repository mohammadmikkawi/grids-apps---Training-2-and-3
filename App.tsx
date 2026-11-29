import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { TaskProvider } from './src/context/TaskContext';
import { AuthProvider } from './src/context/AuthContext';
import { RootStackParamList } from './src/types';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import HomeScreen from './src/screens/HomeScreen';
import TaskFormScreen from './src/screens/TaskFormScreen';
import ApiScreen from './src/screens/ApiScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();
export default function App() {
  return (
    <AuthProvider>
      <TaskProvider>
        <NavigationContainer>
          <StatusBar style="dark" />
          <Stack.Navigator
            initialRouteName="Login"
            screenOptions={{
              headerStyle: { backgroundColor: '#FFFFFF' },
              headerTintColor: '#17243A',
              headerTitleStyle: { fontWeight: '700' },
              contentStyle: { backgroundColor: '#F4F7FB' }
            }}
          >
            <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'TaskFlow', headerShown: false }} />
            <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Create account' }} />
            <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'My Tasks', headerBackVisible: false }} />
            <Stack.Screen name="TaskForm" component={TaskFormScreen} options={({ route }) => ({ title: route.params?.taskId ? 'Edit Task' : 'New Task' })} />
            <Stack.Screen name="ApiDemo" component={ApiScreen} options={{ title: 'API Explorer' }} />
          </Stack.Navigator>
        </NavigationContainer>
      </TaskProvider>
    </AuthProvider>
  );
}
