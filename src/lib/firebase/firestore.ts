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
import { parseISO } from 'date-fns';

const { firestore } = initializeFirebase();

export const onTasksSnapshot = (
  userId: string,
  callback: (tasks: Task[]) => void,
  onError: (error: Error) => void
): (() => void) => {
  if (!userId) {
    onError(new Error("User ID is required to fetch tasks."));
    return () => {};
  }

  const tasksCollectionRef = collection(firestore, 'users', userId, 'tasks');
  // Simplest query: get all tasks for the user, sort by when they were created.
  // All filtering for views (today, overdue, completed) will be handled on the client.
  // This avoids all composite index requirements.
  const q = query(tasksCollectionRef, orderBy('createdAt', 'desc'));

  const unsubscribe = onSnapshot(
    q,
    (snapshot) => {
      const tasks = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      })) as Task[];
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
  const [hours, minutes] = taskData.dueTime.split(':').map(Number);
  const combinedDateTime = parseISO(taskData.dueDateTime);
  combinedDateTime.setHours(hours, minutes, 0, 0);

  const newTask = {
    ...taskData,
    dueDateTime: Timestamp.fromDate(combinedDateTime),
    userId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  delete (newTask as any).dueTime; // remove dueTime before saving

  const docRef = await addDoc(tasksCollectionRef, newTask);
  return docRef.id;
};

export const updateTask = async (userId: string, taskId: string, updates: Partial<TaskFormData & { status?: string }>): Promise<void> => {
  const taskDocRef = doc(firestore, 'users', userId, 'tasks', taskId);
  
  const finalUpdates: { [key: string]: any } = { ...updates, updatedAt: serverTimestamp() };

  if (updates.dueDateTime && updates.dueTime) {
    const [hours, minutes] = updates.dueTime.split(':').map(Number);
    const combinedDateTime = parseISO(updates.dueDateTime);
    combinedDateTime.setHours(hours, minutes, 0, 0);
    finalUpdates.dueDateTime = Timestamp.fromDate(combinedDateTime);
    delete (finalUpdates as any).dueTime;
  } else if (updates.dueDateTime) {
     finalUpdates.dueDateTime = Timestamp.fromDate(parseISO(updates.dueDateTime));
  }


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
