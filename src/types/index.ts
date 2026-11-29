export type Task = {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  createdAt: string;
};

export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Home: undefined;
  TaskForm: { taskId?: string } | undefined;
  ApiDemo: undefined;
};

export type AuthContextValue = {
  email: string | null;
  signIn: (email: string) => void;
  signOut: () => void;
};
