'use client';

import { useEffect, useState, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { useUser } from '@/firebase';
import { onTasksSnapshot, updateTask, deleteTask, deleteCompletedTasks } from '@/lib/firebase/firestore';
import { Task } from '@/types/task';
import { TaskList } from '@/components/tasks/task-list';
import { TaskFormSheet } from '@/components/tasks/task-form-sheet';
import { Loader2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Timestamp } from 'firebase/firestore';

type View = 'all' | 'today' | 'overdue' | 'completed';

export default function TaskViewPage() {
  const { view } = useParams() as { view: View };
  const { user } = useUser();
  const { toast } = useToast();
  const [allTasks, setAllTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSheetOpen, setSheetOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    };
    setLoading(true);
    const unsubscribe = onTasksSnapshot(user.uid, view,
      (newTasks) => {
        const tasksWithDates = newTasks.map(t => ({
          ...t,
          dueDateTime: t.dueDateTime instanceof Timestamp ? t.dueDateTime : new Timestamp((t.dueDateTime as any).seconds, (t.dueDateTime as any).nanoseconds)
        }))
        setAllTasks(tasksWithDates);
        setLoading(false);
      }, 
      (error) => {
        toast({
          variant: 'destructive',
          title: 'Error fetching tasks',
          description: error.message
        });
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, [user, view, toast]);

  const filteredTasks = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);

    switch(view) {
      case 'today':
        return allTasks.filter(task => {
          if (!task.dueDateTime) return false;
          const dueDate = task.dueDateTime.toDate();
          return dueDate >= startOfToday && dueDate <= endOfToday && task.status === 'Pending';
        });
      case 'overdue':
        return allTasks.filter(task => {
          if (!task.dueDateTime) return false;
          return task.dueDateTime.toDate() < now && task.status === 'Pending';
        });
      case 'all':
        return allTasks.filter(task => task.status === 'Pending');
      case 'completed':
         return allTasks.filter(task => task.status === 'Completed');
      default:
        return allTasks;
    }
  }, [allTasks, view]);

  useEffect(() => {
    const handleOpenSheet = (event: Event) => {
      const detail = (event as CustomEvent).detail;
      if (detail?.task) {
        setEditingTask(detail.task);
      } else {
        setEditingTask(null);
      }
      setSheetOpen(true);
    };

    document.addEventListener('open-task-sheet', handleOpenSheet);
    return () => {
      document.removeEventListener('open-task-sheet', handleOpenSheet);
    };
  }, []);

  const handleEditTask = (task: Task) => {
    const event = new CustomEvent('open-task-sheet', { detail: { task } });
    document.dispatchEvent(event);
  };
  
  const handleToggleStatus = async (task: Task) => {
    if (!user) return;
    const newStatus = task.status === 'Completed' ? 'Pending' : 'Completed';
    try {
      await updateTask(user.uid, task.id, { status: newStatus });
      toast({
        title: `Task "${task.title}" marked as ${newStatus.toLowerCase()}.`,
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error updating task',
        description: error instanceof Error ? error.message : 'Could not update task status.',
      });
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!user) return;
    try {
      await deleteTask(user.uid, taskId);
      toast({
        title: 'Task deleted successfully.',
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error deleting task',
        description: error instanceof Error ? error.message : 'Could not delete the task.',
      });
    }
  };

  const handleDeleteCompleted = async () => {
    if (!user) return;
    try {
      await deleteCompletedTasks(user.uid);
      toast({
        title: 'Completed tasks cleared.',
      });
    } catch (error) {
       toast({
        variant: 'destructive',
        title: 'Error clearing tasks',
        description: error instanceof Error ? error.message : 'Could not clear completed tasks.',
      });
    }
  };


  const pageTitle = useMemo(() => {
    switch (view) {
      case 'all': return 'All Tasks';
      case 'today': return "Today's Tasks";
      case 'overdue': return 'Overdue Tasks';
      case 'completed': return 'Completed Tasks';
      default: return 'Tasks';
    }
  }, [view]);
  
  const completedTasksCount = useMemo(() => allTasks.filter(t => t.status === 'Completed').length, [allTasks]);

  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">{pageTitle}</h1>
        {view === 'completed' && completedTasksCount > 0 && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm">
                <Trash2 className="mr-2 h-4 w-4" />
                Clear Completed
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete all {completedTasksCount} completed tasks. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteCompleted}>
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <TaskList
          tasks={filteredTasks}
          onEdit={handleEditTask}
          onDelete={handleDeleteTask}
          onToggleStatus={handleToggleStatus}
        />
      )}

      <TaskFormSheet
        isOpen={isSheetOpen}
        setIsOpen={setSheetOpen}
        task={editingTask}
      />
    </div>
  );
}
