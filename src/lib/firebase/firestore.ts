'use client';
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  Timestamp,
  writeBatch,
  getDocs,
  serverTimestamp,
} from 'firebase/firestore';
import { Task } from '@/types/task';
import { TaskFormData } from '@/lib/schemas';
import { initializeFirebase } from '@/firebase';
import { addDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';

const { firestore } = initializeFirebase();

export const onTasksSnapshot = (
  userId: string,
  view: 'all' | 'today' | 'overdue' | 'completed',
  callback: (tasks: Task[]) => void,
  onError: (error: Error) => void
): (() => void) => {
  if (!userId) {
    onError(new Error("User ID is required to fetch tasks."));
    return () => {};
  }

  const tasksCollectionRef = collection(firestore, 'users', userId, 'tasks');
  let q = query(tasksCollectionRef, orderBy('createdAt', 'desc'));

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);

  switch (view) {
    case 'today':
      q = query(
        tasksCollectionRef,
        where('dueDateTime', '>=', Timestamp.fromDate(startOfToday)),
        where('dueDateTime', '<=', Timestamp.fromDate(endOfToday)),
        where('status', '==', 'Pending')
      );
      break;
    case 'overdue':
      q = query(
        tasksCollectionRef,
        where('dueDateTime', '<', Timestamp.fromDate(now)),
        where('status', '==', 'Pending')
      );
      break;
    case 'completed':
      q = query(tasksCollectionRef, where('status', '==', 'Completed'));
      break;
    case 'all':
    default:
      // This query does not require a composite index.
      // We will filter by status on the client.
      q = query(tasksCollectionRef, orderBy('createdAt', 'desc'));
      break;
  }

  const unsubscribe = onSnapshot(
    q,
    (snapshot) => {
      let tasks = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      })) as Task[];
      
      // For the 'all' view, we manually filter out completed tasks.
      if (view === 'all') {
        tasks = tasks.filter(task => task.status === 'Pending');
      }

      callback(tasks);
    },
    (error) => {
      console.error("Error fetching tasks:", error);
      onError(error);
    }
  );

  return unsubscribe;
};

export const addTask = async (userId: string, taskData: TaskFormData): Promise<string> => {
  const tasksCollectionRef = collection(firestore, 'users', userId, 'tasks');
  const newTask = {
    ...taskData,
    userId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  const docRef = await addDocumentNonBlocking(tasksCollectionRef, newTask);
  return docRef.id;
};

export const updateTask = async (userId: string, taskId: string, updates: Partial<TaskFormData & { status?: string }>): Promise<void> => {
  const taskDocRef = doc(firestore, 'users', userId, 'tasks', taskId);
  const finalUpdates = {
    ...updates,
    updatedAt: serverTimestamp(),
  };
  updateDocumentNonBlocking(taskDocRef, finalUpdates);
};

export const deleteTask = async (userId: string, taskId: string): Promise<void> => {
  const taskDocRef = doc(firestore, 'users', userId, 'tasks', taskId);
  deleteDocumentNonBlocking(taskDocRef);
};

export const deleteCompletedTasks = async (userId: string): Promise<void> => {
    const tasksCollectionRef = collection(firestore, 'users', userId, 'tasks');
    const q = query(tasksCollectionRef, where('status', '==', 'Completed'));

    const batch = writeBatch(firestore);
    const snapshot = await getDocs(q);
    snapshot.docs.forEach(doc => {
        batch.delete(doc.ref);
    });

    await batch.commit();
};
