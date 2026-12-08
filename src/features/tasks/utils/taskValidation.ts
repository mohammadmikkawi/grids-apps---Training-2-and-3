import { CreateTaskInput } from '../models/Task';

export function validateTask(input: Partial<CreateTaskInput>): string | null {
  if (!input.title || input.title.trim().length === 0) {
    return 'Task title is required.';
  }
  if (input.title.trim().length > 70) {
    return 'Task title must be 70 characters or less.';
  }
  if (input.description && input.description.length > 300) {
    return 'Description must be 300 characters or less.';
  }
  if (!input.category || !['Work', 'Study', 'Personal'].includes(input.category)) {
    return 'Please select a valid category.';
  }
  if (!input.priority || !['Low', 'Medium', 'High'].includes(input.priority)) {
    return 'Please select a valid priority.';
  }
  return null;
}
