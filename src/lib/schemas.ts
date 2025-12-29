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

// Schemas for chart data
const StatusChartDataSchema = z.array(z.object({
  status: z.string().describe("The status of the task (e.g., 'Completed', 'Pending')."),
  count: z.number().describe('The number of tasks with this status.'),
  fill: z.string().describe('A hex color code for the chart slice (e.g., `var(--color-completed)`)')
})).describe('Data for the task status pie chart.');

const CategoryChartDataSchema = z.array(z.object({
  category: z.string().describe("The category of the task (e.g., 'Work', 'Personal')."),
  count: z.number().describe('The number of tasks in this category.'),
  fill: z.string().describe('A hex color code for the chart slice (e.g., `var(--color-work)`)')
})).describe('Data for the task category pie chart.');

const CompletionChartDataSchema = z.array(z.object({
  date: z.string().describe('The date or day of the week.'),
  completed: z.number().describe('Number of tasks completed on that date/day.'),
})).describe('Data for the task completion bar chart over the time range.');

export const ProductivityReportOutputSchema = z.object({
  report: z.string().describe('The AI-generated productivity report in markdown format.'),
  statusChartData: StatusChartDataSchema,
  categoryChartData: CategoryChartDataSchema,
  completionChartData: CompletionChartDataSchema,
});
