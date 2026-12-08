import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { CreateTaskInput, Task } from '../models/Task';
import { taskRepository } from '../repositories/TaskRepository';
import { TaskService } from '../services/TaskService';

const service = new TaskService(taskRepository);

interface TaskContextValue {
  tasks: Task[];
  loading: boolean;
  addTask: (input: CreateTaskInput) => Promise<void>;
  toggleTask: (task: Task) => Promise<void>;
  removeTask: (id: string) => Promise<void>;
}

const TaskContext = createContext<TaskContextValue | undefined>(undefined);

export function TaskProvider({ children }: React.PropsWithChildren) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const data = await service.getTasks();
    setTasks(data);
  }, []);

  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, [refresh]);

  const addTask = useCallback(async (input: CreateTaskInput) => {
    const created = await service.createTask(input);
    setTasks(current => [created, ...current]);
  }, []);

  const toggleTask = useCallback(async (task: Task) => {
    const updated = { ...task, completed: !task.completed };
    await service.updateTask(updated);
    setTasks(current => current.map(item => item.id === task.id ? updated : item));
  }, []);

  const removeTask = useCallback(async (id: string) => {
    await service.deleteTask(id);
    setTasks(current => current.filter(item => item.id !== id));
  }, []);

  const value = useMemo(() => ({ tasks, loading, addTask, toggleTask, removeTask }),
    [tasks, loading, addTask, toggleTask, removeTask]);

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export function useTasks() {
  const context = useContext(TaskContext);
  if (!context) throw new Error('useTasks must be used inside TaskProvider');
  return context;
}
