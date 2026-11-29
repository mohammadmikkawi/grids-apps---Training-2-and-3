import React, { createContext, useContext, useMemo, useState } from 'react';
import { Task } from '../types';

type TaskContextValue = {
  tasks: Task[];
  addTask: (title: string, description: string) => void;
  updateTask: (id: string, title: string, description: string) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;
  getTask: (id: string) => Task | undefined;
};

const initialTasks: Task[] = [
  { id: '1', title: 'Review TypeScript', description: 'Practice interfaces, types and functions.', completed: false, createdAt: new Date().toISOString() },
  { id: '2', title: 'Build the home screen', description: 'Create a clean task list using FlatList.', completed: true, createdAt: new Date().toISOString() },
  { id: '3', title: 'Test REST API', description: 'Fetch sample data and handle loading states.', completed: false, createdAt: new Date().toISOString() }
];

const TaskContext = createContext<TaskContextValue | undefined>(undefined);

export function TaskProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);

  const value = useMemo<TaskContextValue>(() => ({
    tasks,
    addTask: (title, description) => {
      const newTask: Task = {
        id: `${Date.now()}`,
        title,
        description,
        completed: false,
        createdAt: new Date().toISOString()
      };
      setTasks(current => [newTask, ...current]);
    },
    updateTask: (id, title, description) => {
      setTasks(current => current.map(task =>
        task.id === id ? { ...task, title, description } : task
      ));
    },
    deleteTask: id => setTasks(current => current.filter(task => task.id !== id)),
    toggleTask: id => setTasks(current => current.map(task =>
      task.id === id ? { ...task, completed: !task.completed } : task
    )),
    getTask: id => tasks.find(task => task.id === id)
  }), [tasks]);

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export function useTasks() {
  const context = useContext(TaskContext);
  if (!context) throw new Error('useTasks must be used inside TaskProvider');
  return context;
}
