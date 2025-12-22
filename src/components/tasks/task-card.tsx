'use client';

import { format, formatDistanceToNow } from 'date-fns';
import { Task, TaskPriority } from '@/types/task';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { MoreVertical, Edit, Trash2 } from 'lucide-react';

interface TaskCardProps {
  task: Task;
  onEdit: () => void;
  onDelete: () => void;
  onToggleStatus: () => void;
}

const priorityStyles: Record<TaskPriority, string> = {
  Low: 'border-blue-500/80 bg-blue-500/10 text-blue-700 dark:text-blue-400',
  Medium: 'border-yellow-500/80 bg-yellow-500/10 text-yellow-700 dark:text-yellow-400',
  High: 'border-red-500/80 bg-red-500/10 text-red-700 dark:text-red-400',
};

const getDueDateColor = (dueDate: Date, status: 'Pending' | 'Completed') => {
  if (status === 'Completed') return 'text-green-600';
  const now = new Date();
  if (dueDate < now) return 'text-red-600';
  return 'text-muted-foreground';
};

export function TaskCard({ task, onEdit, onDelete, onToggleStatus }: TaskCardProps) {
  const dueDate = task.dueDateTime.toDate();
  return (
    <Card className={cn(task.status === 'Completed' && 'bg-secondary/50')}>
      <CardContent className="p-4 flex items-start gap-4">
        <Checkbox
          id={`task-${task.id}`}
          checked={task.status === 'Completed'}
          onCheckedChange={onToggleStatus}
          className="mt-1"
          aria-label={`Mark task "${task.title}" as ${task.status === 'Completed' ? 'pending' : 'completed'}`}
        />
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <p
              className={cn(
                "font-semibold",
                task.status === 'Completed' && 'line-through text-muted-foreground'
              )}
            >
              {task.title}
            </p>
          </div>
          <p className="text-sm text-muted-foreground mt-1">{task.description}</p>
          <div className="mt-3 flex items-center gap-4 text-xs">
            <Badge
              variant="outline"
              className={cn(priorityStyles[task.priority])}
            >
              {task.priority}
            </Badge>
            <Badge variant="secondary">{task.category}</Badge>
            <span className={cn('text-xs', getDueDateColor(dueDate, task.status))}>
              {format(dueDate, 'MMM d, yyyy, h:mm a')}
            </span>
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
              <MoreVertical className="h-4 w-4" />
              <span className="sr-only">More options</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onEdit}>
              <Edit className="mr-2" /> Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onDelete} className="text-destructive focus:text-destructive">
              <Trash2 className="mr-2" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardContent>
    </Card>
  );
}
