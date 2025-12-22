'use client'
import type { Task, TaskFilter, TaskSort, TaskView } from '@/types/task';
import type { TaskFormData } from '@/lib/schemas';
import { Timestamp } from 'firebase/firestore';

// MOCK FIRESTORE FUNCTIONS
let mockTasks: Task[] = [
  { id: '1', title: 'Finish report for Q2', description: 'Compile all data and write the summary.', dueDateTime: Timestamp.fromDate(new Date(Date.now() + 2 * 24 * 60 * 60 * 1000)), priority: 'High', status: 'Pending', category: 'Work', createdAt: Timestamp.now(), updatedAt: Timestamp.now() },
  { id: '2', title: 'Buy groceries', description: 'Milk, bread, eggs, and cheese.', dueDateTime: Timestamp.fromDate(new Date()), priority: 'Medium', status: 'Pending', category: 'Personal', createdAt: Timestamp.now(), updatedAt: Timestamp.now() },
  { id: '3', title: 'Schedule dentist appointment', description: 'Call Dr. Smith\'s office for a check-up.', dueDateTime: Timestamp.fromDate(new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)), priority: 'Low', status: 'Pending', category: 'Personal', createdAt: Timestamp.now(), updatedAt: Timestamp.now() },
  { id: '4', title: 'Review project proposal', description: 'Check the new proposal from the design team.', dueDateTime: Timestamp.fromDate(new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)), priority: 'High', status: 'Completed', category: 'Work', createdAt: Timestamp.now(), updatedAt: Timestamp.now() },
  { id: '5', title: 'Plan weekend trip', description: 'Research destinations and book accommodation.', dueDateTime: Timestamp.fromDate(new Date(Date.now() + 5 * 24 * 60 * 60 * 1000)), priority: 'Medium', status: 'Pending', category: 'Personal', createdAt: Timestamp.now(), updatedAt: Timestamp.now() },
];

const listeners: ((tasks: Task[]) => void)[] = [];

const notifyListeners = () => {
  listeners.forEach(listener => listener(mockTasks));
};

export const onTasksSnapshot = (
  userId: string,
  view: 'all' | 'today' | 'overdue' | 'completed',
  callback: (tasks: Task[]) => void
): (() => void) => {
  console.log(`Mock Firestore: Subscribed to tasks for user ${userId} with view: ${view}`);
  
  const getTasksForView = () => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);

    switch (view) {
      case 'today':
        return mockTasks.filter(task => {
          const taskDueDate = task.dueDateTime.toDate();
          return taskDueDate >= startOfToday && taskDueDate <= endOfToday && task.status === 'Pending'
        });
      case 'overdue':
        return mockTasks.filter(task => task.dueDateTime.toDate() < startOfToday && task.status === 'Pending');
      case 'completed':
        return mockTasks.filter(task => task.status === 'Completed');
      case 'all':
      default:
        return mockTasks.filter(task => task.status === 'Pending');
    }
  };

  const currentListener = () => callback(getTasksForView());
  listeners.push(currentListener);
  
  // Initial call
  currentListener();

  // Return unsubscribe function
  return () => {
    const index = listeners.indexOf(currentListener);
    if (index > -1) {
      listeners.splice(index, 1);
    }
    console.log(`Mock Firestore: Unsubscribed from tasks for user ${userId}`);
  };
};

export const addTask = async (userId: string, taskData: TaskFormData): Promise<string> => {
  console.log(`Mock Firestore: Adding task for user ${userId}`, taskData);
  await new Promise(res => setTimeout(res, 500));
  const newTask: Task = {
    ...taskData,
    id: String(Date.now()),
    dueDateTime: Timestamp.fromDate(taskData.dueDateTime),
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  };
  mockTasks = [newTask, ...mockTasks];
  notifyListeners();
  return newTask.id;
};

export const updateTask = async (userId: string, taskId: string, updates: Partial<TaskFormData>): Promise<void> => {
  console.log(`Mock Firestore: Updating task ${taskId} for user ${userId}`, updates);
  await new Promise(res => setTimeout(res, 500));
  mockTasks = mockTasks.map(task => {
    if (task.id === taskId) {
      const updatedTask = { ...task, ...updates };
      if (updates.dueDateTime) {
        updatedTask.dueDateTime = Timestamp.fromDate(updates.dueDateTime);
      }
      updatedTask.updatedAt = Timestamp.now();
      return updatedTask as Task;
    }
    return task;
  });
  notifyListeners();
};


export const deleteTask = async (userId: string, taskId: string): Promise<void> => {
  console.log(`Mock Firestore: Deleting task ${taskId} for user ${userId}`);
  await new Promise(res => setTimeout(res, 500));
  mockTasks = mockTasks.filter(task => task.id !== taskId);
  notifyListeners();
};


export const deleteCompletedTasks = async (userId: string): Promise<void> => {
    console.log(`Mock Firestore: Deleting all completed tasks for user ${userId}`);
    await new Promise(res => setTimeout(res, 500));
    mockTasks = mockTasks.filter(task => task.status !== 'Completed');
    notifyListeners();
};
