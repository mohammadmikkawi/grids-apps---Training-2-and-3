import { TaskService } from '../src/features/tasks/services/TaskService';
import { TaskRepository } from '../src/features/tasks/repositories/TaskRepository';
import { CreateTaskInput, Task } from '../src/features/tasks/models/Task';

class FakeRepository {
  tasks: Task[] = [];
  async getAll() { return this.tasks; }
  async saveAll(tasks: Task[]) { this.tasks = tasks; }
}

describe('TaskService', () => {
  let repository: FakeRepository;
  let service: TaskService;
  const input: CreateTaskInput = {
    title: 'Study TypeScript',
    description: 'Practice types and interfaces',
    category: 'Study',
    priority: 'Medium',
    dueDate: ''
  };

  beforeEach(() => {
    repository = new FakeRepository();
    service = new TaskService(repository as unknown as TaskRepository);
  });

  it('creates and persists a task', async () => {
    const task = await service.createTask(input);
    expect(task.title).toBe(input.title);
    expect(task.completed).toBe(false);
    expect(repository.tasks).toHaveLength(1);
  });

  it('deletes a task by id', async () => {
    const task = await service.createTask(input);
    await service.deleteTask(task.id);
    expect(repository.tasks).toHaveLength(0);
  });

  it('updates task status', async () => {
    const task = await service.createTask(input);
    await service.updateTask({ ...task, completed: true });
    expect(repository.tasks[0].completed).toBe(true);
  });
});
