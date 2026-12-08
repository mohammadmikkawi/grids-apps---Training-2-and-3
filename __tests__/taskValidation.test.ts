import { validateTask } from '../src/features/tasks/utils/taskValidation';

describe('validateTask', () => {
  const valid = {
    title: 'Prepare weekly report',
    description: 'Finish the training report',
    category: 'Work' as const,
    priority: 'High' as const,
    dueDate: '2026-12-12'
  };

  it('accepts valid task data', () => {
    expect(validateTask(valid)).toBeNull();
  });

  it('rejects an empty title', () => {
    expect(validateTask({ ...valid, title: '   ' })).toBe('Task title is required.');
  });

  it('rejects a title longer than 70 characters', () => {
    expect(validateTask({ ...valid, title: 'a'.repeat(71) })).toBe('Task title must be 70 characters or less.');
  });

  it('rejects an invalid category', () => {
    expect(validateTask({ ...valid, category: 'Other' as never })).toBe('Please select a valid category.');
  });
});
