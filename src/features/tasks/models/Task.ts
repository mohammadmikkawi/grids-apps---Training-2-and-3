export type TaskCategory = 'Work' | 'Study' | 'Personal';
export type TaskPriority = 'Low' | 'Medium' | 'High';

export interface Task {
  id: string;
  title: string;
  description: string;
  category: TaskCategory;
  priority: TaskPriority;
  dueDate: string;
  completed: boolean;
  createdAt: string;
}

export type CreateTaskInput = Omit<Task, 'id' | 'completed' | 'createdAt'>;
