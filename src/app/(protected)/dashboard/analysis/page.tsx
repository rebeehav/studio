'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@/firebase';
import { onTasksSnapshot } from '@/lib/firebase/firestore';
import { Task } from '@/types/task';
import { ReportGenerator } from "@/components/analysis/report-generator";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Timestamp } from 'firebase/firestore';

export default function AnalysisPage() {
  const { user } = useUser();
  const { toast } = useToast();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsubscribe = onTasksSnapshot(user.uid,
      (newTasks) => {
        const tasksWithDates = newTasks.map(t => ({
          ...t,
          dueDateTime: t.dueDateTime instanceof Timestamp ? t.dueDateTime : new Timestamp((t.dueDateTime as any).seconds, (t.dueDateTime as any).nanoseconds),
          createdAt: t.createdAt instanceof Timestamp ? t.createdAt : new Timestamp((t.createdAt as any).seconds, (t.createdAt as any).nanoseconds),
          updatedAt: t.updatedAt instanceof Timestamp ? t.updatedAt : new Timestamp((t.updatedAt as any).seconds, (t.updatedAt as any).nanoseconds),
        }))
        setTasks(tasksWithDates);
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
  }, [user, toast]);

  return (
    <div className="container mx-auto max-w-4xl p-4 sm:p-6 lg:p-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold tracking-tight">AI Productivity Analysis</CardTitle>
          <CardDescription>
            Generate AI-driven insights from your task data to understand and improve your productivity.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
             <div className="flex h-64 items-center justify-center">
               <Loader2 className="h-8 w-8 animate-spin text-primary" />
             </div>
          ) : (
            <ReportGenerator tasks={tasks} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
