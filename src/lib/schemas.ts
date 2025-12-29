import { z } from 'zod';

export const TaskSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1, 'Title is required.'),
  description: z.string().min(1, 'Description is required.'),
  dueDateTime: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format.'),
  dueTime: z.string().regex(/^\d{2}:\d{2}$/, 'Time must be in HH:MM format.'),
  priority: z.enum(['Low', 'Medium', 'High']),
  status: z.enum(['Pending', 'Completed']),
  category: z.enum(['Work', 'Personal']),
});

export type TaskFormData = z.infer<typeof TaskSchema>;
