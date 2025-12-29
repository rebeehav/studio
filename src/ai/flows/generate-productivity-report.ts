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
import { getFirestore, collection, getDocs, Timestamp, where, query } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';
import { Task } from '@/types/task';

// Initialize Firebase client SDK
const { firestore: db } = initializeFirebase();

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
      overdueTasks: z.number().describe('Number of overdue tasks that were not completed on time.'),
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
  async ({ userId, timeRange }) => {
    const now = new Date();
    let startDate: Date;

    if (timeRange === 'daily') {
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    } else if (timeRange === 'weekly') {
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (timeRange === 'monthly') {
      startDate = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
    } else {
      // For 'custom' or any other value, default to fetching all tasks.
      // A more robust implementation might require specific start/end dates for 'custom'.
      startDate = new Date(0); 
    }

    const tasksRef = collection(db, `users/${userId}/tasks`);
    const q = query(tasksRef, where('createdAt', '>=', Timestamp.fromDate(startDate)));
    const snapshot = await getDocs(q);
    
    if (snapshot.empty) {
      // Return a default object if no tasks are found in the time range
      return {
        tasksCreated: 0,
        tasksCompleted: 0,
        overdueTasks: 0,
        workTasks: 0,
        personalTasks: 0,
        highPriorityTasks: 0,
        mediumPriorityTasks: 0,
        lowPriorityTasks: 0,
        peakProductivityDays: 'N/A',
        completionRate: 0,
        overduePatterns: 'No tasks found in the selected time range.',
      };
    }
    
    const tasks = snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        dueDateTime: (data.dueDateTime as Timestamp),
        createdAt: (data.createdAt as Timestamp),
        updatedAt: (data.updatedAt as Timestamp),
      }
    }) as Task[];

    const tasksCreated = tasks.length;
    const tasksCompleted = tasks.filter(t => t.status === 'Completed').length;
    const overdueTasks = tasks.filter(t => t.status === 'Pending' && t.dueDateTime.toDate() < now).length;
    
    const workTasks = tasks.filter(t => t.category === 'Work').length;
    const personalTasks = tasks.filter(t => t.category === 'Personal').length;

    const highPriorityTasks = tasks.filter(t => t.priority === 'High').length;
    const mediumPriorityTasks = tasks.filter(t => t.priority === 'Medium').length;
    const lowPriorityTasks = tasks.filter(t => t.priority === 'Low').length;

    const completionRate = tasksCreated > 0 ? (tasksCompleted / tasksCreated) : 0;
    
    const completionsByDay: { [key: string]: number } = {};
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    tasks.filter(t => t.status === 'Completed' && t.updatedAt).forEach(t => {
      const day = dayNames[t.updatedAt.toDate().getDay()];
      completionsByDay[day] = (completionsByDay[day] || 0) + 1;
    });

    const peakProductivityDays = Object.entries(completionsByDay)
      .sort((a, b) => b[1] - a[1])
      .map(entry => entry[0])
      .join(', ') || 'N/A';
      
    // Basic overdue pattern analysis
    let overduePatterns = 'No clear patterns detected.';
    const overdueWeekend = tasks.filter(t => 
        t.status === 'Pending' && 
        t.dueDateTime.toDate() < now &&
        (t.dueDateTime.toDate().getDay() === 6 || t.dueDateTime.toDate().getDay() === 0) // Sat or Sun
    ).length;

    if (overdueWeekend > tasks.length / 4) { // If >25% of tasks are overdue on weekends
        overduePatterns = 'A significant number of tasks due on weekends are overdue.';
    }

    return {
      tasksCreated,
      tasksCompleted,
      overdueTasks,
      workTasks,
      personalTasks,
      highPriorityTasks,
      mediumPriorityTasks,
      lowPriorityTasks,
      peakProductivityDays,
      completionRate,
      overduePatterns,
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

  Make sure the report contains actionable insights for the user to improve their productivity. The report should be formatted in markdown for readability.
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
