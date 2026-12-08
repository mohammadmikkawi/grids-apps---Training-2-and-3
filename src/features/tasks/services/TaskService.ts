import { CreateTaskInput, Task } from '../models/Task';
import { TaskRepository } from '../repositories/TaskRepository';
import { validateTask } from '../utils/taskValidation';

export class TaskService {
  constructor(private repository: TaskRepository) {}

  async getTasks(): Promise<Task[]> {
    return this.repository.getAll();
  }

  async createTask(input: CreateTaskInput): Promise<Task> {
    const validationError = validateTask(input);
    if (validationError) throw new Error(validationError);

    const tasks = await this.repository.getAll();
    const task: Task = {
      ...input,
      title: input.title.trim(),
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      completed: false,
      createdAt: new Date().toISOString()
    };
    await this.repository.saveAll([task, ...tasks]);
    return task;
  }

  async updateTask(updated: Task): Promise<void> {
    const tasks = await this.repository.getAll();
    await this.repository.saveAll(tasks.map(task => task.id === updated.id ? updated : task));
  }

  async deleteTask(id: string): Promise<void> {
    const tasks = await this.repository.getAll();
    await this.repository.saveAll(tasks.filter(task => task.id !== id));
  }
}
