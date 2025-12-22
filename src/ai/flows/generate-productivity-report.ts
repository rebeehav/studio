'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating AI-driven productivity reports based on user task data.
 *
 * - generateProductivityReport - A function that triggers the report generation flow.
 * - GenerateProductivityReportInput - The input type for the generateProductivityReport function, including the time range.
 * - ProductivityReportOutput - The return type for the generateProductivityReport function, containing the AI-generated report.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateProductivityReportInputSchema = z.object({
  timeRange: z.enum(['daily', 'weekly', 'monthly', 'custom']).describe('The time range for the report.'),
  userId: z.string().describe('The ID of the user generating the report.'),
});

export type GenerateProductivityReportInput = z.infer<typeof GenerateProductivityReportInputSchema>;

const ProductivityReportOutputSchema = z.object({
  report: z.string().describe('The AI-generated productivity report.'),
});

export type ProductivityReportOutput = z.infer<typeof ProductivityReportOutputSchema>;

const aggregateTaskData = ai.defineTool(
  {
    name: 'aggregateTaskData',
    description: 'Aggregates task data for a given user and time range.',
    inputSchema: z.object({
      userId: z.string().describe('The ID of the user.'),
      timeRange: z.string().describe('The time range for the report (daily, weekly, monthly, custom).'),
    }),
    outputSchema: z.object({
      tasksCreated: z.number().describe('Number of tasks created in the time range.'),
      tasksCompleted: z.number().describe('Number of tasks completed in the time range.'),
      overdueTasks: z.number().describe('Number of overdue tasks in the time range.'),
      workTasks: z.number().describe('Number of work tasks in the time range.'),
      personalTasks: z.number().describe('Number of personal tasks in the time range.'),
      highPriorityTasks: z.number().describe('Number of high priority tasks in the time range.'),
      mediumPriorityTasks: z.number().describe('Number of medium priority tasks in the time range.'),
      lowPriorityTasks: z.number().describe('Number of low priority tasks in the time range.'),
      peakProductivityDays: z.string().describe('Days with the highest task completion rate.'),
      completionRate: z.number().describe('The percentage of tasks completed during the time range.'),
      overduePatterns: z.string().describe('Any recurrent overdue patterns.'),
    }),
  },
  async input => {
    // Placeholder implementation: Replace with actual data aggregation logic
    console.log("aggregateTaskData tool called with input: ", input);
    return {
      tasksCreated: 10,
      tasksCompleted: 5,
      overdueTasks: 2,
      workTasks: 7,
      personalTasks: 3,
      highPriorityTasks: 2,
      mediumPriorityTasks: 5,
      lowPriorityTasks: 3,
      peakProductivityDays: 'Monday, Wednesday',
      completionRate: 0.5,
      overduePatterns: 'Tasks due on weekends are often overdue.',
    };
  }
);

const generateReportPrompt = ai.definePrompt({
  name: 'generateReportPrompt',
  tools: [aggregateTaskData],
  input: {schema: GenerateProductivityReportInputSchema},
  output: {schema: ProductivityReportOutputSchema},
  prompt: `You are an AI productivity assistant that generates human-readable reports based on user task data.

  First, determine whether the task data is pertinent to the user's request. If it isn't return "No pertinent information found", and don't call the data aggregation tool.
  If it is, use the aggregateTaskData tool to get the task data for the specified time range.
  Then, analyze the data and generate a comprehensive report including:

  - Tasks created vs completed
  - Overdue task trends
  - Work vs Personal task distribution
  - Priority-wise task analysis
  - Completion rate over time
  - Peak productivity days
  - Recurrent overdue patterns

  Time Range: {{{timeRange}}}
  User ID: {{{userId}}}

  Make sure the report contains actionable insights for the user to improve their productivity.
  `,
});


const generateProductivityReportFlow = ai.defineFlow(
  {
    name: 'generateProductivityReportFlow',
    inputSchema: GenerateProductivityReportInputSchema,
    outputSchema: ProductivityReportOutputSchema,
  },
  async input => {
    const {output} = await generateReportPrompt(input);
    return output!;
  }
);

export async function generateProductivityReport(input: GenerateProductivityReportInput): Promise<ProductivityReportOutput> {
  return generateProductivityReportFlow(input);
}
