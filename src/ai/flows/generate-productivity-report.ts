'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating AI-driven productivity reports based on user task data.
 *
 * - generateProductivityReport - A function that triggers the report generation flow.
 * - GenerateProductivityReportInput - The input type for the generateProductivityReport function, including the time range and tasks.
 * - ProductivityReportOutput - The return type for the generateProductivityReport function, containing the AI-generated report.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';
import { Task } from '@/types/task';
import { Timestamp } from 'firebase/firestore';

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

const ProductivityReportOutputSchema = z.object({
  report: z.string().describe('The AI-generated productivity report.'),
});

export type ProductivityReportOutput = z.infer<typeof ProductivityReportOutputSchema>;

const generateReportPrompt = ai.definePrompt({
  name: 'generateReportPrompt',
  input: {schema: GenerateProductivityReportInputSchema},
  output: {schema: ProductivityReportOutputSchema},
  prompt: `You are an AI productivity assistant that generates human-readable reports based on user task data.

  You are given a list of tasks and a time range.
  Analyze the provided task data and generate a comprehensive report including:

  - Tasks created vs completed
  - Overdue task trends
  - Work vs Personal task distribution
  - Priority-wise task analysis
  - Completion rate over time
  - Peak productivity days
  - Recurrent overdue patterns

  Time Range: {{{timeRange}}}
  Tasks:
  {{{JSONstringify tasks}}}

  Make sure the report contains actionable insights for the user to improve their productivity. The report should be formatted in markdown for readability.
  If no tasks are provided, return a message indicating that there is no data to analyze.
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
