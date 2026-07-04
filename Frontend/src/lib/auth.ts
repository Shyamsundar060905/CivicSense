import type { User } from '../types';

export const isAdminUser = (user: User | null) =>
  user?.role === 'admin';
