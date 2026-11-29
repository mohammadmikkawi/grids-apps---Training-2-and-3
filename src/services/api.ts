import axios from 'axios';

export type ApiTodo = {
  id: number;
  todo: string;
  completed: boolean;
  userId: number;
};

export type ApiUser = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
};

// Axios example: GET request for sample todos.
export async function getTodosWithAxios(): Promise<ApiTodo[]> {
  const response = await axios.get<{ todos: ApiTodo[] }>(
    'https://dummyjson.com/todos?limit=10'
  );
  return response.data.todos;
}

// Fetch example: GET request for sample users.
export async function getUsersWithFetch(): Promise<ApiUser[]> {
  const response = await fetch('https://dummyjson.com/users?limit=10');
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  const data: { users: ApiUser[] } = await response.json();
  return data.users;
}
