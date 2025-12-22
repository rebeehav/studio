import type { Timestamp } from 'firebase/firestore';

export type TaskPriority = 'Low' | 'Medium' | 'High';
export type TaskStatus = 'Pending' | 'Completed';
export type TaskCategory = 'Work' | 'Personal';

export type Task = {
  id: string;
  title: string;
  description: string;
  dueDateTime: Timestamp;
  priority: TaskPriority;
  status: TaskStatus;
  category: TaskCategory;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};

export type TaskFilter = {
  status: TaskStatus | 'All';
  priority: TaskPriority | 'All';
  category: TaskCategory | 'All';
}

export type TaskSort = 'dueDateTime' | 'priority' | 'createdAt';
