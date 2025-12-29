'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating AI-driven productivity reports based on user task data.
 *
 * - generateProductivityReport - A function that triggers the report generation flow.
 * - GenerateProductivityReportInput - The input type for the generateProductivityReport function, including the time range and tasks.
 * - ProductivityReportOutput - The return type for the generateProductivityReport function, containing the AI-generated report and structured chart data.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

// Zod schema for a single task, to be used in the input array
const TaskSchemaForAI = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  // Timestamps will be passed as ISO strings from the client
  dueDateTime: z.string(),
  priority: z.enum(['Low', 'Medium', 'High']),
  status: z.enum(['Pending', 'Completed']),
  category: z.enum(['Work', 'Personal']),
  createdAt: z.string(),
  updatedAt: z.string(),
});


const GenerateProductivityReportInputSchema = z.object({
  timeRange: z.enum(['daily', 'weekly', 'monthly', 'custom']).describe('The time range for the report.'),
  tasks: z.array(TaskSchemaForAI).describe('An array of task objects to be analyzed.'),
  userId: z.string().describe('The ID of the user generating the report.'),
});

export type GenerateProductivityReportInput = z.infer<typeof GenerateProductivityReportInputSchema>;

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

export type ProductivityReportOutput = z.infer<typeof ProductivityReportOutputSchema>;

const generateReportPrompt = ai.definePrompt({
  name: 'generateReportPrompt',
  input: {schema: z.object({
    timeRange: z.string(),
    tasksJSON: z.string(),
    userId: z.string(),
  })},
  output: {schema: ProductivityReportOutputSchema},
  prompt: `You are an AI productivity assistant that generates human-readable reports and structured chart data based on user task data.

  You are given a list of tasks and a time range.
  Analyze the provided task data to:
  1. Generate a comprehensive narrative report in markdown. The report should include:
    - Tasks created vs completed
    - Overdue task trends
    - Work vs Personal task distribution
    - Priority-wise task analysis
    - Completion rate over time
    - Peak productivity days
    - Recurrent overdue patterns
  2. Generate structured data for the following charts:
    - Status Pie Chart: A count of 'Pending' and 'Completed' tasks. Use 'var(--color-pending)' for pending and 'var(--color-completed)' for completed for the 'fill' property.
    - Category Pie Chart: A count of 'Work' and 'Personal' tasks. Use 'var(--color-work)' for work and 'var(--color-personal)' for personal for the 'fill' property.
    - Completion Bar Chart: A count of tasks completed per day over the given time range. The 'date' property should be the day name (e.g., 'Mon', 'Tue').

  Time Range: {{{timeRange}}}
  Tasks:
  {{{tasksJSON}}}

  If no tasks are provided, return an empty report and empty arrays for all chart data.
  `,
});


const generateProductivityReportFlow = ai.defineFlow(
  {
    name: 'generateProductivityReportFlow',
    inputSchema: GenerateProductivityReportInputSchema,
    outputSchema: ProductivityReportOutputSchema,
  },
  async input => {
    const {output} = await generateReportPrompt({
      ...input,
      tasksJSON: JSON.stringify(input.tasks, null, 2),
    });
    return output!;
  }
);

export async function generateProductivityReport(input: GenerateProductivityReportInput): Promise<ProductivityReportOutput> {
  return generateProductivityReportFlow(input);
}
