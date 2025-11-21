import type { Role, User } from './context/AuthContext';

export interface Todo {
  _id: string;
  title: string;
  description?: string;
  dueDate?: string;
  category: 'Urgent' | 'Non-Urgent';
  completed: boolean;
  user?: Pick<User, 'username' | 'email' | 'role'>;
}

export type { Role, User };


