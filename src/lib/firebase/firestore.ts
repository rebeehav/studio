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
  view: 'all' | 'today' | 'overdue' | 'completed',
  callback: (tasks: Task[]) => void,
  onError: (error: Error) => void
): (() => void) => {
  if (!userId) {
    onError(new Error("User ID is required to fetch tasks."));
    return () => {};
  }

  const tasksCollectionRef = collection(firestore, 'users', userId, 'tasks');
  let q;

  // Simplify queries to avoid needing composite indexes.
  // We will perform more specific filtering on the client side.
  if (view === 'completed') {
      q = query(tasksCollectionRef, 
        where('status', '==', 'Completed'),
        orderBy('dueDateTime', 'desc')
      );
  } else {
      // For all other views, just get pending tasks and sort by due date.
      // Client-side will handle the specific filtering for 'today' and 'overdue'.
      q = query(tasksCollectionRef, 
        where('status', '==', 'Pending'),
        orderBy('dueDateTime', 'asc')
      );
  }

  const unsubscribe = onSnapshot(
    q,
    (snapshot) => {
      const now = new Date();
      const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);

      let tasks = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      })) as Task[];
      
      // Apply client-side filtering for views that need it
      if (view === 'today') {
        tasks = tasks.filter(task => {
          if (!task.dueDateTime) return false;
          const dueDate = task.dueDateTime.toDate();
          return dueDate >= startOfToday && dueDate <= endOfToday;
        });
      } else if (view === 'overdue') {
          tasks = tasks.filter(task => {
            if (!task.dueDateTime) return false;
            return task.dueDateTime.toDate() < now && task.status === 'Pending';
          });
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
